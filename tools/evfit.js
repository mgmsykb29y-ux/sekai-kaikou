// 週替わりイベントの強さの補正表を作る： node tools/evfit.js  →  js/balance.js に D.EV_SCALE を足す
// 各ステージの自動プレイの仲間に対し、「破」の勝率が約6割になる補正を探す
const fs = require('fs');
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/balance.js');
const P = require('./player.js');
const CHECK = [8, 18, 28, 38, 48, 58, 68, 78, 88, 98, 108, 118, 128, 138, 148], RUNS = 4;
const players = Array.from({ length: RUNS }, (_, i) => P.create(777 + i * 913));
const out = {};
const rate = (p, n, f) => {
  D.EV_SCALE = { [n]: f }; let w = 0, c = 0;
  for (let e = 0; e < 6; e++) for (let k = 0; k < 2; k++) {
    const now = Date.UTC(2026, 11, 7) + e * 7 * 86400000 + 3600000; p.s.rewrites = D.EVENTS[e].traits.slice();
    const b = K.newEvent(p.s, 2, now, p.rnd); let i = 0;
    while (!b.over && i < 3000) { K.step(b, 0.1); if (++i % 12 === 0) K.tapBattle(b); }
    c++; if (b.over === 1) w++;
  }
  return w / c;
};
const snap = {}; const keep = [];
for (let n = 1; n <= 150; n++) {
  players.forEach(p => { P.prepare(p, n <= 3 ? 0 : n % 5 === 0 ? 3 : 1, n <= 3 ? 0 : 2); P.clear(p, n); });
  if (!CHECK.includes(n)) continue;
  const fs_ = players.map(p => { let lo = 0.05, hi = 20;
    for (let i = 0; i < 9; i++) { const m = Math.sqrt(lo * hi); if (rate(p, n, m) >= 0.6) lo = m; else hi = m; } return lo; });
  fs_.sort((a, b) => a - b); out[n] = Math.round(fs_[fs_.length >> 1] * 1000) / 1000;
  console.log(n, fs_.map(x => x.toFixed(2)).join(' '), '->', out[n]);
}
const f = path => path;
let b = fs.readFileSync(__dirname + '/../js/balance.js', 'utf8').replace(/\nD\.EV_SCALE = .*;\n?/g, '\n');
b = b.replace(/\n\}\)\(typeof window/, '\nD.EV_SCALE = ' + JSON.stringify(out) + ';\n})(typeof window');
fs.writeFileSync(__dirname + '/../js/balance.js', b);
