// 降臨の難度（通常・激・極・絶）の勝率： node tools/dtsim.js [runs]
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
const P = require('./player.js');
const RUNS = +process.argv[2] || 3, out = {};
for (let r = 0; r < RUNS; r++) {
  const p = P.create(901 + r * 733);
  for (let n = 1; n <= 150; n++) {
    P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2); P.clear(p, n);
    if (n !== 60 && n !== 100 && n !== 150) continue;
    K.DS.forEach((T, i) => { if (n < T.unlock) return; for (let t = 0; t < 4; t++) for (let k = 0; k < 4; k++) {
      p.s.rewrites = D.DESCENTS[i].traits.slice(); const b = K.newDescent(p.s, i, p.rnd, t); let j = 0;
      while (!b.over && j < 3000) { K.step(b, 0.1); if (++j % 12 === 0) K.tapBattle(b); }
      const key = n + ':' + D.DESCENTS[i].id + ':' + K.DT[t].name; out[key] = out[key] || [0, 0]; out[key][1]++; if (b.over === 1) out[key][0]++; } });
  }
}
Object.keys(out).forEach(k => console.log(k, Math.round(out[k][0] / out[k][1] * 100) + '%'));
