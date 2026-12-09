# 敵の絵から「闇の姿」の味方を作る: python3 -I tools/dark.py 元(mob?_?) 出力(id_2b) [色相のずらし]
# 血の赤を藍紫に寄せ、金の栞リボンと小さな光の輪を足す
import sys
import numpy as np
from PIL import Image, ImageDraw
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(f'img/c/{src}.webp').convert('RGBA')
a = im.getchannel('A')
hsv = np.array(im.convert('RGB').convert('HSV')).astype(float)
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
red = ((h < 14) | (h > 236)) & (s > 70)
h[red] = 188 + (np.where(h[red] > 128, h[red] - 256, h[red])) * 0.3
s[red] = np.minimum(255, s[red] * 0.9)
v[red] = np.minimum(255, v[red] * 1.15 + 12)
rgb = Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB'); rgb.putalpha(a)
# 縮めて上に光の輪の余白をつくる
S = 512
k = 0.84
rgb = rgb.resize((int(rgb.width * k), int(rgb.height * k)), Image.LANCZOS)
canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
ox, oy = (S - rgb.width) // 2, S - rgb.height - 4
canvas.alpha_composite(rgb, (ox, oy))
al = np.array(canvas.getchannel('A')) > 40
ys, xs = np.where(al)
top = ys.min(); band = al[top:top + 60]
bx = int(np.where(band)[1].mean()); by = int(ys.mean() + (ys.max() - ys.mean()) * 0.2)
d = ImageDraw.Draw(canvas)
# 光の輪（頭の後ろ）
r = 44
cy = max(r + 6, top + 8)
halo = Image.new('RGBA', (S, S), (0, 0, 0, 0)); hd = ImageDraw.Draw(halo)
hd.ellipse((bx - r, cy - r * 0.55 - 14, bx + r, cy + r * 0.55 - 14), outline=(58, 36, 8, 255), width=11)
hd.ellipse((bx - r + 2, cy - r * 0.55 - 12, bx + r - 2, cy + r * 0.55 - 16), outline=(255, 214, 80, 255), width=6)
back = Image.new('RGBA', (S, S), (0, 0, 0, 0)); back.alpha_composite(halo); back.alpha_composite(canvas); canvas = back
d = ImageDraw.Draw(canvas)
# 金の栞リボン（体の中ほどから垂らす）
w, hh = 30, 78
x0, y0 = bx - w // 2 + 8, min(by, S - hh - 20)
pts = [(x0, y0), (x0 + w, y0), (x0 + w, y0 + hh), (x0 + w // 2, y0 + hh - 16), (x0, y0 + hh)]
d.polygon([(px + 2, py + 2) for px, py in pts], fill=(58, 36, 8, 255))
d.polygon(pts, fill=(255, 205, 64, 255), outline=(90, 56, 8, 255))
d.line([(x0 + 6, y0 + 6), (x0 + 6, y0 + hh - 22)], fill=(255, 245, 190, 255), width=3)
canvas.save(f'img/c/{dst}.webp', quality=92, method=6)
print(dst, 'ok')
