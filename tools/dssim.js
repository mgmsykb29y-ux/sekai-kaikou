// 降臨クエストの勝率： node tools/dssim.js
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
const P = require('./player.js');
const RUNS = +process.argv[2] || 3, out = {};
for (let r = 0; r < RUNS; r++) {
  const p = P.create(777 + r * 913);
  for (let n = 1; n <= 150; n++) {
    P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2); P.clear(p, n);
    K.DS.forEach((T, i) => { if (n !== T.unlock && n !== T.unlock + 10) return; if (!out[n]) out[n] = [0, 0];
      for (let k = 0; k < 6; k++) { p.s.rewrites = D.DESCENTS[i].traits.slice(); const b = K.newDescent(p.s, i, p.rnd); let j = 0;
        while (!b.over && j < 3000) { K.step(b, 0.1); if (++j % 12 === 0) K.tapBattle(b); } out[n][1]++; if (b.over === 1) out[n][0]++; } });
  }
}
Object.keys(out).forEach(n => console.log('stage', n, Math.round(out[n][0] / out[n][1] * 100) + '%'));
