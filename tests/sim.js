// 自動プレイで進み方と歯応えを確かめる： node tests/sim.js
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
const P = require('../tools/player.js');
const RUNS = 12;
const stat = Array.from({ length: K.MAX_STAGE + 1 }, () => ({ first: 0, tries: 0, t: 0, hp: 0, margin: [] }));
const hours = [], part1 = [], pulls = [];
for (let run = 0; run < RUNS; run++) {
  const p = P.create(31337 + run * 1009);
  for (let n = 1; n <= K.MAX_STAGE; n++) {
    P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2);
    stat[n].margin.push(K.power(p.s) / K.recommend(n));
    const r = P.fight(p, n); if (r.win) { stat[n].first++; stat[n].t += r.b.t; stat[n].hp += r.b.units.filter(u => u.hp > 0).length / r.b.units.length; }
    stat[n].tries += P.clear(p, n);
    if (p.s.cleared < n) { console.log('stuck at', n); process.exit(1); }
    if (n === 50) part1.push(p.sec / 3600);
  }
  hours.push(p.sec / 3600); pulls.push(p.s.pulls);
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
console.log('段　初回勝率　勝つまでの負け　戦闘秒　生存　戦力/推奨');
for (let n = 1; n <= K.MAX_STAGE; n++) { const s = stat[n]; console.log(n, (s.first / RUNS).toFixed(2), (s.tries / RUNS).toFixed(1), s.first ? (s.t / s.first).toFixed(0) : '-', s.first ? (s.hp / s.first).toFixed(2) : '-', med(s.margin).toFixed(2)); }
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
console.log('初回勝率の平均', avg(stat.slice(4).map(s => s.first / RUNS)).toFixed(2), '全ステージの時間', avg(hours).toFixed(1), '第1部', avg(part1).toFixed(1), '召喚回数', avg(pulls).toFixed(0));
