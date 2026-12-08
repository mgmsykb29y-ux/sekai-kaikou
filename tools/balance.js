// 敵の強さと推奨戦力の表を作る： node tools/balance.js  →  js/balance.js
// 自動プレイの仲間たちが「ぎりぎり勝てる強さ」を測り、少しだけ下げた値を敵の強さにする。
// 数値（報酬・育成・召喚）やステージを変えたら作り直して、node tests/sim.js で確かめる。
const fs = require('fs'), path = require('path');
const D = require('../js/data.js'), K = require('../js/core.js'), P = require('./player.js');
const PLAYERS = 9;
// 各ステージの前にする下準備（周回の回数と放置の分）。ボスと章の終わりは多め
const PREP = n => n <= 3 ? [0, 0] : n % 10 === 0 ? [5, 8] : n % 5 === 0 ? [3, 5] : [2, 2];
// ぎりぎり勝てる強さに対する割合
// 20（第2章の終わり）は負けが続きやすいので少し下げる
const EDGE = n => n === 20 ? 0.74 : n % 10 === 0 ? 0.80 : n % 5 === 0 ? 0.83 : 0.80;
const MIN_GROW = 1.07;
D.SCALE = {}; D.REC = {};
const players = Array.from({ length: PLAYERS }, (_, i) => P.create(1000 + i * 77));
const median = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const winRate = (p, n, scale, trials = 7) => {
  D.SCALE[n] = scale; let w = 0;
  for (let i = 0; i < trials; i++) w += P.fight(p, n).win ? 1 : 0;
  return w / trials;
};
const threshold = (p, n, guess) => {
  let lo = guess / 4, hi = guess * 4;
  for (let i = 0; i < 12 && winRate(p, n, lo) < 0.5; i++) { hi = lo; lo /= 4; }
  for (let i = 0; i < 12 && winRate(p, n, hi) >= 0.5; i++) { lo = hi; hi *= 4; }
  for (let i = 0; i < 9; i++) { const m = Math.sqrt(lo * hi); if (winRate(p, n, m) >= 0.5) lo = m; else hi = m; }
  return lo;
};
// ボスは1体で手ごわいので、強さの下限はボス同士・ほかのステージ同士で比べる
const last = [0, 0];
let prev = 0;
for (let n = 1; n <= K.MAX_STAGE; n++) {
  const [grind, idle] = PREP(n);
  players.forEach(p => P.prepare(p, grind, idle));
  const th = players.map(p => threshold(p, n, Math.max(prev, K.baseScale(Math.min(n, 5)))));
  const boss = n % 5 === 0 ? 1 : 0;
  let scale = n <= 3 ? K.baseScale(n) : median(th) * EDGE(n);
  const floor = last[boss] || (boss ? 0 : prev);
  if (floor) scale = Math.max(scale, floor * (n <= 3 ? 1 : MIN_GROW));
  D.SCALE[n] = scale; prev = scale; last[boss] = scale;
  // 推奨戦力：各自の戦力を、敵の強さに対する余裕で割り戻した中央値
  D.REC[n] = median(players.map((p, i) => K.power(p.s) * scale / th[i] * 1.05));
  if (n > 1) D.REC[n] = Math.max(D.REC[n], D.REC[n - 1] * 1.03);
  players.forEach(p => P.clear(p, n));
  if (n % 5 === 0) console.log(n, 'scale', K.fmt(scale), 'rec', K.fmt(D.REC[n]), 'power', K.fmt(median(players.map(p => K.power(p.s)))), 'hours', (median(players.map(p => p.sec)) / 3600).toFixed(1), 'stuck', players.filter(p => p.s.cleared < n).length);
}
// 裏ボス：解放した直後の戦力で五分より少し厳しいくらいに
const hidden = {}, recHidden = {};
for (const h of D.HIDDEN) {
  const ps = Array.from({ length: 5 }, (_, i) => P.create(5000 + i * 91));
  ps.forEach(p => { while (p.s.cleared < h.clear) { const n = p.s.cleared + 1; P.prepare(p, ...PREP(n)); P.clear(p, n); } P.prepare(p, 3, 5); });
  const rate = (p, mult) => { h.mult = mult; let w = 0; for (let i = 0; i < 7; i++) { K.autoParty(p.s); w += K.simulate(K.newHidden(p.s, h.id, p.rnd)) ? 1 : 0; } return w / 7; };
  const th = ps.map(p => { let lo = 0.001, hi = 1000; for (let i = 0; i < 24; i++) { const m = Math.sqrt(lo * hi); if (rate(p, m) >= 0.5) lo = m; else hi = m; } return lo; });
  hidden[h.id] = +(median(th) * 1.1).toPrecision(3);
  recHidden[h.id] = median(ps.map((p, i) => K.power(p.s) * hidden[h.id] / th[i] * 1.05));
  console.log(h.name, 'mult', hidden[h.id], 'rec', K.fmt(recHidden[h.id]));
}
const sig = o => '{' + Object.entries(o).map(([k, v]) => `${k}:${+v.toPrecision(3)}`).join(',') + '}';
fs.writeFileSync(path.join(__dirname, '../js/balance.js'), `// tools/balance.js が作る表。手で直さない
(function (g) {
const D = g.D || require('./data.js');
D.SCALE = ${sig(D.SCALE)};
D.REC = ${sig(D.REC)};
D.REC_HIDDEN = ${sig(recHidden)};
const mult = ${sig(hidden)};
D.HIDDEN.forEach(h => { if (mult[h.id]) h.mult = mult[h.id]; });
})(typeof window !== 'undefined' ? window : globalThis);
`);
