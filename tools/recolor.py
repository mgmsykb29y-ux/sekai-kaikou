# 紫に寄った色を青に寄せる（アイギスは蒼属性）。使い方: python3 -I tools/recolor.py img/c/xxx.webp
import sys
import numpy as np
from PIL import Image
p = sys.argv[1]
im = Image.open(p).convert('RGBA')
a = im.getchannel('A')
hsv = np.array(im.convert('RGB').convert('HSV')).astype(float)
h, s = hsv[..., 0], hsv[..., 1]
m = (h > 160) & (h < 232) & (s > 8)  # 青紫〜紫
h[m] = 150 + (h[m] - 160) * 0.1      # 青
s[m] = np.minimum(255, s[m] * 1.45)
out = Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB')
out.putalpha(a)
out.save(p, quality=92, method=6)
