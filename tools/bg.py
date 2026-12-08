# 3分割の背景画像を切り分ける。使い方: python3 -I tools/bg.py 画像 名前1 名前2 名前3
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
a = np.array(im).astype(int)
white = (a.min(axis=2) > 235).mean(axis=0) > 0.98
white[:20] = white[-20:] = False
cols = np.flatnonzero(white)
cuts = [g for g in np.split(cols, np.flatnonzero(np.diff(cols) > 1) + 1) if len(g)]
assert len(cuts) == 2, [list(g) for g in cuts]
edges = [0, cuts[0][0] - 1, cuts[0][-1] + 2, cuts[1][0] - 1, cuts[1][-1] + 2, im.width]
for i, name in enumerate(sys.argv[2:5]):
    part = im.crop((edges[i * 2], 0, edges[i * 2 + 1], im.height))
    part.save(f'img/bg/{name}.webp', quality=82, method=6)
    print(name, part.size)
