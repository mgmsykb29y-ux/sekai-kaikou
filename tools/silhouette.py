# 図鑑の「まだ会っていない仲間」用の影絵を作る。使い方: python3 -I tools/silhouette.py
# （絵に黒塗りの効果を重ねると iPhone で消えたりずれたりしたため、画像として用意する）
import glob, os
from PIL import Image
os.makedirs('img/s', exist_ok=True)
for p in sorted(glob.glob('img/c/*_0.webp')):
    name = os.path.basename(p)[:-7]
    if name.startswith(('mob', 'boss', 'hero')):
        continue
    a = Image.open(p).convert('RGBA').getchannel('A').resize((256, 256))
    im = Image.new('RGBA', (256, 256), (38, 33, 66, 0))
    im.putalpha(a)
    im.save(f'img/s/{name}.webp', lossless=True)
