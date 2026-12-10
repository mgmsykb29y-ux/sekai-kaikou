// 降臨・絶だけを多く回す： node tools/dtsim3.js [players] [tries]  （階層150の想定）
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
const P = require('./player.js');
const RUNS = +process.argv[2] || 6, TR = +process.argv[3] || 10, T = +process.argv[4] || 3, out = {};
for (let r = 0; r < RUNS; r++) {
  const p = P.create(901 + r * 733);
  for (let n = 1; n <= 150; n++) { P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2); P.clear(p, n); }
  K.DS.forEach((_, i) => { for (let k = 0; k < TR; k++) {
    p.s.rewrites = D.DESCENTS[i].traits.slice(); const b = K.newDescent(p.s, i, p.rnd, T); let j = 0;
    while (!b.over && j < 3000) { K.step(b, 0.1); if (++j % 12 === 0) K.tapBattle(b); }
    const key = D.DESCENTS[i].id; out[key] = out[key] || [0, 0]; out[key][1]++; if (b.over === 1) out[key][0]++; } });
}
let w = 0, a = 0; Object.keys(out).forEach(k => { w += out[k][0]; a += out[k][1]; console.log(k, out[k][0] + '/' + out[k][1]); }); console.log('total', (w / a * 100).toFixed(1) + '%');
