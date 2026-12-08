# シート画像を切り抜く: python3 -I tools/slice.py 画像 列 行 名前1 名前2 ...（左上から右へ。- は捨てる）
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
src, cols, rows, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
rgb = np.array(Image.open(src).convert('RGB')).astype(int)
H, W, _ = rgb.shape
white = (rgb.min(axis=2) >= 238) & (rgb.max(axis=2) - rgb.min(axis=2) <= 14)
lab, n = ndimage.label(white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
# 腕や武器に囲まれた背景（真っ白で広い所）も抜く
idx = np.arange(1, n + 1)
area = ndimage.sum(white, lab, idx); mean = ndimage.mean(rgb.min(axis=2), lab, idx)
holes = idx[(area > 250) & (mean > 251)]
bg |= np.isin(lab, holes)
fg = ~bg
parts, m = ndimage.label(fg, structure=np.ones((3, 3)))
ids = np.arange(1, m + 1)
com = ndimage.center_of_mass(fg, parts, ids); size = ndimage.sum(fg, parts, ids)
cells = {}
for i, (y, x), a in zip(ids, com, size):
    if a < 12: continue
    cells.setdefault(min(rows - 1, int(y / H * rows)) * cols + min(cols - 1, int(x / W * cols)), []).append(i)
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
