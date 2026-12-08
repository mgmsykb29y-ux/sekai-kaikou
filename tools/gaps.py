# 囲まれた白い場所に色と番号を付けて確認する: python3 -I tools/gaps.py 画像 出力.png
import sys
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
rgb = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
white = (rgb.min(axis=2) >= 238) & (rgb.max(axis=2) - rgb.min(axis=2) <= 14)
lab, n = ndimage.label(white)
out = rgb.copy(); marks = []
for i, o in enumerate(ndimage.find_objects(lab), 1):
    m = lab[o] == i
    if i == lab[0, 0] or m.sum() < 300: continue
    out[o][m] = (255, 0, 255) if len(marks) % 2 == 0 else (0, 220, 0)
    ys, xs = np.where(m); k = len(ys) // 2
    marks.append((len(marks), int(xs[k] + o[1].start), int(ys[k] + o[0].start)))
im = Image.fromarray(out.astype('uint8')); d = ImageDraw.Draw(im)
for i, x, y in marks:
    d.rectangle([x - 11, y - 8, x + 11, y + 8], fill='black'); d.text((x - 8, y - 6), str(i), fill='white')
im.save(sys.argv[2])
print(' '.join(f'{i}:{x},{y}' for i, x, y in marks))
