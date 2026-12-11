// 次のアップデートの下準備（js/next.js）を当てて、降臨4の勝率と仲間データを調べる： node tools/nextsim.js [runs]
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
require('../js/lore.js'); require('../js/lore2.js'); require('../js/inter.js');
const NEXT = require('../js/next.js'), P = require('./player.js'), assert = require('assert');
assert.ok(NEXT.apply(D, K)); assert.ok(!NEXT.apply(D, K));
const c = D.charById('nenoko'); assert.ok(c && D.STYLE.nenoko && D.CTRAIT.nenoko && D.SKILL.nenoko && D.LORE.nenoko.length === 7 && D.GROWN.nenoko.length === 4 && D.INTER.nenoko.length === 4);
assert.ok(K.charm('c_gtree') && D.EMBLEMS[3] && D.DS_TITLES[3] && D.SIGS.ds_tree);
const RUNS = +process.argv[2] || 3, out = {};
for (let r = 0; r < RUNS; r++) {
  const p = P.create(901 + r * 733);
  for (let n = 1; n <= 150; n++) {
    P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2); P.clear(p, n);
    if (n !== 150) continue;
    for (let t = 0; t < 4; t++) for (let k = 0; k < 4; k++) {
      p.s.rewrites = D.DESCENTS[3].traits.slice(); const b = K.newDescent(p.s, 3, p.rnd, t); let j = 0;
      while (!b.over && j < 3000) { K.step(b, 0.1); if (++j % 12 === 0) K.tapBattle(b); }
      const key = D.DESCENTS[3].id + ':' + K.DT[t].name; out[key] = out[key] || [0, 0]; out[key][1]++; if (b.over === 1) out[key][0]++; }
  }
}
Object.keys(out).forEach(k => console.log(k, Math.round(out[k][0] / out[k][1] * 100) + '%'));
console.log('ok-next');
