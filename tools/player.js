// 自動プレイの遊び手（balance.js と tests/sim.js が使う）
const D = require('../js/data.js'), K = require('../js/core.js');
const P = {};
P.create = seed => { let x = seed; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); return { s: K.newState(0), sec: 0, fails: 0, rnd }; };
const banner = { id: 'normal' };
// 召喚、編成、進化、覚醒、育成をまとめて行う
P.upgrade = p => {
  const s = p.s;
  while (s.shiori >= 1000) K.pull(s, banner, 10, p.rnd);
  K.autoParty(s);
  s.party.forEach(id => id && K.canEvolve(s, id) && K.evolve(s, id, 0));
  s.party.forEach(id => id && K.awaken(s, id));
  s.party.forEach(id => id && K.shu(s, id));
  K.autoParty(s); K.trainAll(s);
  // 育てて上限に届いたら、その場で進化してまた育てる
  s.party.forEach(id => id && K.canEvolve(s, id) && K.evolve(s, id, 0));
  K.autoParty(s); K.trainAll(s);
  // 余白堂：頼まれごとを受け取り、紙に余裕があれば改装
  D.QUESTS.forEach(q => { while (K.claimQuest(s, q.id)); });
  const keep = s.party.reduce((t, id) => t + (id && s.chars[id].stage < 2 ? K.evoCost(s, id) : 0), 0);
  D.SHOP.filter(x => x.per).forEach(x => { if (s.paper - keep > K.shopCost(K.shopLv(s, x.id)) * 2) K.shopUp(s, x.id); });
  s.party.forEach(id => { if (id && s.chars[id].ult < K.ultCap(s, id) && s.paper > K.ultCost(s.chars[id].ult) * 4) K.ultUp(s, id); });
};
// 実際の遊びに近づける：改稿は敵に合わせ、タップはときどき
P.fight = (p, n) => {
  const s = p.s, info = K.infoFor(s, n);
  // 改訂版の性質は後ろに付くので、そちらから合わせる
  s.rewrites = info.traits.length ? info.traits.slice().reverse().slice(0, 2) : ['fast'];
  const b = K.newBattle(s, n, p.rnd);
  let i = 0; while (!b.over && i < 3000) { K.step(b, 0.1); if (++i % 12 === 0) K.tapBattle(b); }
  return { win: b.over === 1, b };
};
// 戦闘の実時間（等倍と倍速が半々くらい）
const spent = b => b.t / 1.3 + 8;
// 遊んだ1時間を1日と数える（再勝利のしおりの1日の上限のため）
const day = p => Math.floor(p.sec / 3600) * 86400000;
P.grind = (p, times) => {
  for (let i = 0; i < times && p.s.cleared; i++) { const r = P.fight(p, p.s.cleared); if (r.win) K.finish(p.s, r.b, day(p)); p.sec += spent(r.b); }
};
P.idle = (p, min) => { p.s.bank = Math.min(K.IDLE_CAP, p.s.bank + min * 60); K.claim(p.s); p.sec += min * 60; };
P.prepare = (p, grind, min) => { P.upgrade(p); if (grind) P.grind(p, grind); if (min) P.idle(p, min); P.upgrade(p); };
// ステージ n を勝つまで挑む。負けたら周回と放置
P.clear = (p, n) => {
  for (let t = 0; t < 60 && p.s.cleared < n; t++) {
    const r = P.fight(p, n); p.sec += spent(r.b);
    if (r.win) { K.finish(p.s, r.b, day(p)); return t; }
    p.fails++; P.grind(p, 3); P.idle(p, 4 + t); P.upgrade(p);
  }
  return 60;
};
module.exports = P;
