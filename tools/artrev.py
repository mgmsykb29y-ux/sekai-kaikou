#!/usr/bin/env python3
# 絵ごとの中身の印を js/artrev.js に書き出す。絵を足したり差し替えたら必ず実行する
#（端末に保存した絵のうち、変わったものだけ取り直すために使う）
import glob, hashlib, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
rev = {p.replace(os.sep, '/'): hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10] for p in sorted(glob.glob('img/**/*.webp', recursive=True))}
open('js/artrev.js', 'w').write('// tools/artrev.py が作る。手で直さない\nself.ART_REV = ' + json.dumps(rev, separators=(',', ':')) + ';\n')
print(len(rev), '枚')
