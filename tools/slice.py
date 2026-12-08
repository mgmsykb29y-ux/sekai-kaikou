# シート画像を切り抜く: python3 -I tools/slice.py 画像 列 行 名前1 名前2 ...（左上から右へ。- は捨てる）
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
# 光輪の内側など自動で抜けない所は --hole=中心x,中心y,半径（元画像の座標）で指定する
boxes = [tuple(map(int, a[7:].split(','))) for a in sys.argv if a.startswith('--hole=')]
gaps = [tuple(map(int, a[6:].split(','))) for a in sys.argv if a.startswith('--gap=')]
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src, cols, rows, names = args[0], int(args[1]), int(args[2]), args[3:]
rgb = np.array(Image.open(src).convert('RGB')).astype(int)
H, W, _ = rgb.shape
# 描かない決まりの小物（提灯など）は --erase=x0,y0,x1,y1 で白く消してから切り抜く
for a in sys.argv:
    if a.startswith('--erase='):
        x0, y0, x1, y1 = map(int, a[8:].split(','))
        rgb[y0:y1, x0:x1] = 255
white = (rgb.min(axis=2) >= 238) & (rgb.max(axis=2) - rgb.min(axis=2) <= 14)
lab, n = ndimage.label(white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
# 輪郭線の切れ目から白い体の中まで抜けるときは --seal=太さ で切れ目をふさぐ
for a in sys.argv:
    if a.startswith('--seal='):
        n = int(a[7:])
        core = ndimage.binary_erosion(white, iterations=n, border_value=1)
        cl, _ = ndimage.label(core)
        out = set(np.unique(np.concatenate([cl[0], cl[-1], cl[:, 0], cl[:, -1]]))) - {0}
        bg = ndimage.binary_dilation(np.isin(cl, list(out)), iterations=n + 1) & white
# 囲まれた白は白い服と区別できないので、背景だけを --gap=x,y で指定して抜く
for gx, gy in gaps:
    assert lab[gy, gx], f'{gx},{gy} は白ではありません'
    bg |= lab == lab[gy, gx]
# --auto：囲まれた白のうち、色みのない真っ白（背景と同じ色）をまとめて抜く。
# 白い服まで抜けたら --keep=x,y で残す。切り抜き後は濃い色の上で必ず目で確かめる
if '--auto' in sys.argv:
    keep = {lab[y, x] for x, y in (tuple(map(int, a[7:].split(','))) for a in sys.argv if a.startswith('--keep='))}
    lum = rgb.mean(axis=2)
    for i, o in enumerate(ndimage.find_objects(lab), 1):
        sl = tuple(slice(max(0, k.start - 5), k.stop + 5) for k in o)
        m = lab[sl] == i
        if i in keep or i in edge or m.sum() < 60: continue
        inner = ndimage.binary_erosion(m, iterations=2)
        q = rgb[sl][inner if inner.sum() > 20 else m]
        ring = ndimage.binary_dilation(m, iterations=4) & ~ndimage.binary_dilation(m, iterations=1)
        # 背景の穴の見分け：色みがなく、背景と同じ明るさの点が多く、濃い輪郭線に囲まれている
        if np.ptp(q.mean(axis=0)) <= 0.8 and (np.abs(q - 254).max(axis=1) <= 1).mean() >= 0.25 and (lum[sl][ring] < 150).mean() >= 0.5:
            bg[sl][m] = True
yy, xx = np.mgrid[0:H, 0:W]
for cx, cy, r in boxes:
    near = white & (rgb.min(axis=2) >= 244) & ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r)
    bg |= near
fg = ~bg
parts, m = ndimage.label(fg, structure=np.ones((3, 3)))
ids = np.arange(1, m + 1)
com = ndimage.center_of_mass(fg, parts, ids); size = ndimage.sum(fg, parts, ids)
# 各マスでいちばん大きい塊を本体にし、浮いた盾や葉は一番近い本体にまとめる
main = {}
for i, (y, x), a in zip(ids, com, size):
    k = min(rows - 1, int(y / H * rows)) * cols + min(cols - 1, int(x / W * cols))
    if k not in main or a > size[main[k] - 1]: main[k] = i
seed = np.zeros((H, W), int)
for k, i in main.items(): seed[parts == i] = k + 1
_, near = ndimage.distance_transform_edt(seed == 0, return_indices=True)
owner = seed[near[0], near[1]] - 1
cells = {k: [i] for k, i in main.items()}
mins = ndimage.minimum_position(ndimage.distance_transform_edt(seed == 0), parts, ids)
for i, a, p in zip(ids, size, mins):
    p = tuple(int(v) for v in p)
    if a >= 12 and i not in main.values(): cells[owner[p]].append(i)
# まとめ先を誤る浮きパーツは --to=x0,y0,x1,y1,マス番号 で指定する
for a in sys.argv:
    if not a.startswith('--to='): continue
    x0, y0, x1, y1, to = map(int, a[5:].split(','))
    for i, (y, x) in zip(ids, com):
        if i in main.values() or not (x0 <= x <= x1 and y0 <= y <= y1): continue
        for l in cells.values():
            if i in l: l.remove(i)
        cells[to].append(i)
for k, name in enumerate(names):
    if name == '-': continue
    mask = np.isin(parts, cells[k])
    ys, xs = np.where(mask); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([rgb, np.where(mask, 255, 0)]).astype('uint8')[y0:y1, x0:x1]
    crop = Image.fromarray(rgba, 'RGBA')
    side = max(crop.size) + 8
    out = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    out.paste(crop, ((side - crop.width) // 2, side - crop.height - 4))
    if side > 512: out = out.resize((512, 512), Image.LANCZOS)
    out.save(f'img/c/{name}.webp', quality=92, method=6)
    print(name, crop.size, '->', out.size)
