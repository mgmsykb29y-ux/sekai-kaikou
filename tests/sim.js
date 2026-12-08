// 自動プレイで進み方を確かめる： node tests/sim.js
const D = require('../js/data.js'), K = require('../js/core.js');
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const run of [1, 2, 3]) {
  seed = run * 12345;
  const s = K.newState(0); let sec = 0, fails = 0, log = [];
  while (s.cleared < K.MAX_STAGE && sec < 3600 * 200) {
    while (s.shiori >= 1000) K.pull(s, K.banners(0)[0], 10, rnd);
    K.autoParty(s);
    s.party.forEach(id => id && K.canEvolve(s, id) && K.evolve(s, id, 0));
    K.autoParty(s); K.trainAll(s);
    const n = s.cleared + 1, info = K.stageInfo(n);
    s.rewrites = info.traits.length ? info.traits.slice(0, 2) : ['fast'];
    const b = K.newBattle(s, n, rnd); const win = K.simulate(b); sec += b.t / 2 + 3;
    if (win) { K.finish(s, b); if (n % 5 === 0) log.push(`${n}:${(sec / 60).toFixed(0)}分 戦力${K.fmt(K.power(s))} 戦闘${b.t.toFixed(0)}s`); }
    else {
      fails++; // 勝てないときは周回と放置10分
      for (let i = 0; i < 5 && s.cleared; i++) { const r = K.newBattle(s, s.cleared, rnd); if (K.simulate(r)) K.finish(s, r); sec += r.t / 2 + 3; }
      s.bank = 600; K.claim(s); sec += 600;
    }
  }
  console.log('run', run, 'cleared', s.cleared, 'fails', fails, 'hours', (sec / 3600).toFixed(1), 'chars', Object.keys(s.chars).length);
  console.log(log.join('\n'));
}
