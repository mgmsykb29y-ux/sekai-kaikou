# 元絵が四角く埋まっている大きな絵の下側の角を丸くぼかす: python3 -I tools/feather.py 画像 ぼかし幅の割合
import sys
from PIL import Image
import numpy as np
p, r = sys.argv[1], float(sys.argv[2])
a = np.array(Image.open(p).convert('RGBA')).astype(float)
ys, xs = np.nonzero(a[:, :, 3] > 8)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
X, Y = np.meshgrid(np.arange(a.shape[1]), np.arange(a.shape[0]))
u = (X - (x0 + x1) / 2) / ((x1 - x0) / 2)
v = (Y - (y0 + y1) / 2) / ((y1 - y0) / 2)
# 角の丸い楕円に近い形の外側を消す。上半分は左右だけ弱く丸める
d = (np.abs(u) ** 3 + np.abs(v) ** 3) ** (1 / 3)
a[:, :, 3] *= np.clip((1.04 - d) / r, 0, 1)
Image.fromarray(a.astype(np.uint8)).save(p, quality=90, method=6)
