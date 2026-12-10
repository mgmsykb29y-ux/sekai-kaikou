// 祭り・極の頁の勝率： node tools/fxsim.js [runs]
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
const P = require('./player.js');
const RUNS = +process.argv[2] || 3, out = {};
const run = (b, p) => { let j = 0; while (!b.over && j < 4000) { K.step(b, 0.1); if (++j % 12 === 0) K.tapBattle(b); } return b.over === 1; };
for (let r = 0; r < RUNS; r++) {
  const p = P.create(555 + r * 911);
  for (let n = 1; n <= 150; n++) {
    P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2); P.clear(p, n);
    if (n % 25 !== 0 || n < 25) continue;
    const add = (k, v) => { out[n] = out[n] || {}; out[n][k] = out[n][k] || [0, 0]; out[n][k][1]++; if (v) out[n][k][0]++; };
    for (let k = 0; k < 4; k++) {
      D.FESTS.forEach((F, fi) => { const now = new Date(2027, F.start[0] - 1, F.start[1], 12).getTime(); p.s.rewrites = F.boss.traits.slice(); [1, 2].forEach(t => add('祭' + t, run(K.newFest(p.s, t, now, p.rnd), p))); });
      K.DS.forEach((T, i) => { if (n < T.unlock) return; p.s.rewrites = D.DESCENTS[i].traits.slice(); add('降' + i, run(K.newDescent(p.s, i, p.rnd), p)); add('極' + i, run(K.newExtreme(p.s, i, p.rnd), p)); });
    }
  }
}
Object.keys(out).forEach(n => console.log('stage', n, Object.keys(out[n]).map(k => k + ':' + Math.round(out[n][k][0] / out[n][k][1] * 100) + '%').join(' ')));
