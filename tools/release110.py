# 1.1.0 を出す（下準備 js/next.js をゲームに組み込む）。使い方:
#   python3 -I tools/release110.py --dry   … 何を行うか確認だけ（変更なし）
#   python3 -I tools/release110.py         … 実行（このあとテスト→確認→コミット）
# 行うこと：①絵を img/_pending/cut → img/c・img/bg ②影絵 ③next.js を読み込み（index.html・sw.js）
#          ④限界突破の上限を10に ⑤試験の前置き ⑥お知らせと版 ⑦artrev・font
# 実行前に、週替わりが6→8種で周期がずれるため「月曜に出す」ことを確認する。
import os, re, shutil, subprocess, sys
dry = '--dry' in sys.argv
CUT = 'img/_pending/cut/'
CH = 'tamaken hareboh minomaru matori pape hakiko kamina yata yomo nenoko'.split()
SHU = 'mikazuki sazanami daiku minamo houtai berna'.split()
M = {}  # 元 → 先
for c in CH:
    for i in range(3): M[f'{CUT}{c}_{i}.webp'] = f'img/c/{c}_{i}.webp'
for i, n in enumerate('shelf balloon kite bee'.split()): M[f'{CUT}mob6_{n}.webp'] = f'img/c/mob16_{i}.webp'
M[CUT + 'boss_bell.webp'] = 'img/c/boss16_0.webp'; M[CUT + 'boss_tree.webp'] = 'img/c/ds_tree.webp'
M[CUT + 'ev_owl.webp'] = 'img/c/ev_owl.webp'; M[CUT + 'ev_knight.webp'] = 'img/c/ev_knight.webp'
for s in SHU: M[f'{CUT}shu_{s}.webp'] = f'img/c/{s}_3.webp'
M[CUT + 'bg_ch16.webp'] = 'img/bg/tenkai.webp'
miss = [a for a in M if not os.path.exists(a)]
if miss: sys.exit('足りない絵: ' + ', '.join(miss))
print(f'絵 {len(M)} 枚を移す（元は img/_pending に残す）')
def edit(path, fn):
    t = open(path, encoding='utf-8').read(); n = fn(t)
    assert n != t, path + ' が変わらない（実行済み？）'
    if not dry: open(path, 'w', encoding='utf-8').write(n)
    print('編集', path)
def need(t, a): assert a in t, '見つからない: ' + a[:40]; return t
if not dry:
    for a, b in M.items(): shutil.copyfile(a, b)
    subprocess.run([sys.executable, '-I', 'tools/silhouette.py'], check=True)
    print('影絵を作った')
edit('js/next.js', lambda t: need(t, "g.NEXT = NEXT;").replace("g.NEXT = NEXT;", "NEXT.ACTIVE = true;\ng.NEXT = NEXT;\nif (typeof window !== 'undefined') NEXT.apply(g.D, g.K); // ブラウザでは読み込み時に当てる（試験は tools/preapply.js が当てる）", 1))
edit('index.html', lambda t: need(t, '<script src="js/core.js"></script>').replace('<script src="js/core.js"></script>', '<script src="js/core.js"></script>\n<script src="js/next.js"></script>', 1))
edit('sw.js', lambda t: need(t, "'js/core.js',").replace("'js/core.js',", "'js/core.js', 'js/next.js',", 1))
edit('js/core.js', lambda t: need(t, 'K.LB_MAX = 5;').replace('K.LB_MAX = 5;', 'K.LB_MAX = 10;', 1))
edit('tests/core.test.js', lambda t: need(t, "const D = require('../js/data.js'), K = require('../js/core.js');").replace("const D = require('../js/data.js'), K = require('../js/core.js');", "const D = require('../js/data.js'), K = require('../js/core.js');\nif (require('../js/next.js').ACTIVE) require('../tools/preapply.js'); // 1.1.0 以降は下準備を当てた状態が本番", 1))
# 版とお知らせ
ver = re.search(r"D.BUILD = '([\d.]+)'", open('js/data.js', encoding='utf-8').read()).group(1)
note = "  ['1.1.0', '%s', ['新しい仲間10人（★2が6人、★3が4人）','第16章「栞の天空回廊」（150を読み終えたら）','降臨の4体目「索引の大樹」（絶の初回クリアで化身ネノコが仲間に）','週替わりイベントが8種に','限界突破が10段まで','朱入れできる仲間が6人増えた']],\n" % os.popen('date +%m/%d').read().strip()
edit('js/data.js', lambda t: need(t, "D.NOTES = [\n").replace("D.NOTES = [\n", "D.NOTES = [\n" + note, 1).replace("D.VERSION = '1.0.0';", "D.VERSION = '1.1.0';", 1).replace(f"D.BUILD = '{ver}';", "D.BUILD = '1.1.0';", 1))
edit('sw.js', lambda t: t.replace(f"'{ver}';", "'1.1.0';", 1))
if not dry:
    for cmd in (['tools/artrev.py'], ['tools/font.py']): subprocess.run([sys.executable, '-I'] + cmd, check=True)
    print('artrev・font 完了。次：node tests/core.test.js ／ node tools/nextsim.js ／ fuzz ／ 画面確認 → コミット')
else: print('（dry：何も変えていません）')
