# 画面で使う文字だけを抜き出したフォントを作る。文章を足したら実行する: python3 -I tools/font.py
# 元は Noto CJK（SIL Open Font License 1.1。fonts/LICENSE.txt）
import glob
from fontTools import subset
from fontTools.ttLib import TTCollection

text = ''.join(open(p, encoding='utf-8').read() for p in glob.glob('js/*.js') + ['index.html'])
chars = {c for c in text if ord(c) > 127}
chars |= {chr(i) for i in range(32, 127)}
chars |= {chr(i) for i in range(0x3000, 0x3100)} | {chr(i) for i in range(0xFF01, 0xFF5F)}
chars |= set('◀▶★☆→←↑↓×÷…‥・※◆◇●○■□▲▼✓✨万億兆京垓秭穣溝澗正載極')
open('fonts/chars.txt', 'w', encoding='utf-8').write(''.join(sorted(chars)))
for out, src in [('gothic', 'NotoSansCJK-Black'), ('mincho', 'NotoSerifCJK-Black')]:
    col = TTCollection(f'/usr/share/fonts/opentype/noto/{src}.ttc')
    font = next(f for f in col.fonts if f['name'].getDebugName(1).split(' Black')[0].endswith(' JP'))
    opt = subset.Options(); opt.flavor = 'woff'; opt.layout_features = ['palt', 'kern']; opt.name_IDs = ['*']
    s = subset.Subsetter(opt); s.populate(text=''.join(chars)); s.subset(font)
    subset.save_font(font, f'fonts/{out}.woff', opt)
    print(out, font['name'].getDebugName(1))
