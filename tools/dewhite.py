# 白い部分のない黒い絵から、囲まれた白の抜け残りを消す: python3 -I tools/dewhite.py 画像
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
p = sys.argv[1]
a = np.array(Image.open(p).convert('RGBA')).astype(int)
w = (a[:, :, :3].min(axis=2) >= 205) & (np.ptp(a[:, :, :3], axis=2) <= 30) & (a[:, :, 3] > 0)
lab, n = ndimage.label(w)
size = ndimage.sum(w, lab, range(1, n + 1))
big = np.isin(lab, [i + 1 for i, s in enumerate(size) if s >= 12])
big = ndimage.binary_dilation(big, iterations=1) & (a[:, :, :3].min(axis=2) >= 140) | big
a[big, 3] = 0
Image.fromarray(a.astype('uint8')).save(p, quality=92, method=6)
