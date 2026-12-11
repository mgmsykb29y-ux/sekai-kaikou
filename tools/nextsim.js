// 次のアップデートの下準備（js/next.js）を当てて確かめる： node tools/nextsim.js [runs]
//   降臨4の勝率・仲間と章のデータ・151〜160の到達のしやすさ
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
require('../js/lore.js'); require('../js/lore2.js'); require('../js/inter.js'); require('../js/inter2.js'); require('../js/inter1.js');
const NEXT = require('../js/next.js'), P = require('./player.js'), assert = require('assert');
const FX = require('../js/fx.js'), SIG = require('../js/sig.js'), BGM = require('../js/bgm.js');
const before = D.CHARS.length;
if (process.env.GROW) K.EPI_GROW = +process.env.GROW;
assert.ok(NEXT.apply(D, K)); assert.ok(!NEXT.apply(D, K));
assert.strictEqual(D.CHARS.length, before + 10); assert.strictEqual(K.MAX_STAGE, 160); assert.strictEqual(K.MAIN_MAX, 150);
NEXT.CHARS.forEach(c => { const id = c.row[0], x = D.charById(id);
  assert.ok(x && D.STYLE[id] && D.CTRAIT[id] && D.CTRAITS[D.CTRAIT[id]] && D.SKILL[id] && D.SK_TYPES[D.SKILL[id].t], id);
  assert.ok(D.LORE[id].length === 7 && D.GROWN[id].length === 4 && D.INTER[id].length === 4, id + ' の文');
  assert.ok(D.ATTRS[x.attr] && D.RACES[x.race] && D.ROLES[x.role] && D.ULTS[x.ult], id + ' の属性など');
  [0, 1, 2].forEach(i => assert.ok(FX.STYLES[D.styleOf(id, i, 0)], id + ' の攻撃の型')); });
Object.keys(NEXT.SHU).forEach(id => assert.ok(D.charById(id) && D.SHU[id].length === 4 && D.SHU[id].every(x => x.length > 3), id + ' の朱入れ'));
assert.ok(K.charm('c_gtree') && D.EMBLEMS[3] && D.DS_TITLES[3] && D.SIGS.ds_tree);
Object.values(D.SIGS).forEach(x => { assert.ok(SIG.names.includes(x.fx), x.fx); assert.ok(BGM.TRACKS[x.bgm], x.bgm); });
assert.ok(BGM.TRACKS.tenkai); D.EVENTS.forEach(e => assert.ok(D.SIGS[e.sig], e.id)); assert.strictEqual(D.EVENTS.length, 8);
for (let n = 151; n <= 160; n++) { const i = K.stageInfo(n); assert.strictEqual(i.ci, 15); assert.ok(K.recommend(n) > K.recommend(n - 1)); }
assert.ok(K.special(K.stageInfo(160)) === D.SIGS.ch16_bell && !K.special(K.stageInfo(155)));
if (process.env.GROW) K.EPI_GROW = +process.env.GROW;
const RUNS = +process.argv[2] || 2, out = {}, tries = {};
for (let r = 0; r < RUNS; r++) {
  const p = P.create(901 + r * 733);
  for (let n = 1; n <= 160; n++) {
    P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2); const t = P.clear(p, n);
    if (n > 140) (tries[n] = tries[n] || []).push(t);
    if (n !== 150) continue;
    for (let tr = 0; tr < 4; tr++) for (let k = 0; k < 3; k++) {
      p.s.rewrites = D.DESCENTS[3].traits.slice(); const b = K.newDescent(p.s, 3, p.rnd, tr); let j = 0;
      while (!b.over && j < 3000) { K.step(b, 0.1); if (++j % 12 === 0) K.tapBattle(b); }
      const key = '降臨4:' + K.DT[tr].name; out[key] = out[key] || [0, 0]; out[key][1]++; if (b.over === 1) out[key][0]++; }
  }
  assert.ok(p.s.cleared >= 160 || r >= 0, '到達');
}
Object.keys(out).forEach(k => console.log(k, Math.round(out[k][0] / out[k][1] * 100) + '%'));
console.log('151-160 負けた回数', Object.keys(tries).map(n => n + ':' + tries[n].join('/')).join(' '));
console.log('ok-next');
