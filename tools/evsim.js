// 週替わりイベントの歯応えを確かめる： node tools/evsim.js  （段ごとの勝率。序は高め、急は低めが目安）
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
const P = require('./player.js');
const CHECK = [10, 30, 60, 100, 148], RUNS = +process.argv[2] || 3, T = 6;
const res = {}; CHECK.forEach(n => res[n] = [[0, 0], [0, 0], [0, 0]]);
for (let run = 0; run < RUNS; run++) {
  const p = P.create(777 + run * 913);
  for (let n = 1; n <= 150; n++) {
    P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2);
    P.clear(p, n);
    if (CHECK.includes(n)) {
      // 週ごとのボスで試す（6体ぶん）
      for (let w = 0; w < 6; w++) {
        const now = Date.UTC(2026, 11, 7) + w * 7 * 86400000 + 3600000;
        p.s.rewrites = D.EVENTS[w].traits.slice();
        for (let t = 1; t <= 3; t++) for (let k = 0; k < 2; k++) {
          const b = K.newEvent(p.s, t, now, p.rnd); let i = 0;
          while (!b.over && i < 3000) { K.step(b, 0.1); if (++i % 12 === 0) K.tapBattle(b); }
          res[n][t - 1][1]++; if (b.over === 1) res[n][t - 1][0]++;
        }
      }
    }
  }
}
CHECK.forEach(n => console.log('stage', n, res[n].map((r, i) => K.EV_TIERS[i].name + ' ' + Math.round(r[0] / r[1] * 100) + '%').join('  ')));
