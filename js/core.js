// 画面を持たない計算部分（テストできるように分けている）
(function (g) {
const D = g.D || require('./data.js');
if (!D.SKILL) require('./skill.js');
const K = {};
const KEY = 'sekai-kaikou-save', BAK = KEY + '-bak';
const MAX = 1e300;
K.num = (v, d = 0) => (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.min(v, MAX) : d;

K.fmt = n => {
  n = K.num(n);
  if (n < 10000) return Math.floor(n).toLocaleString('en-US');
  const U = ['', '万', '億', '兆', '京', '垓', '秭', '穣', '溝', '澗', '正', '載', '極'];
  const i = Math.floor(Math.log10(n) / 4);
  if (i >= U.length) return n.toExponential(2);
  const v = n / Math.pow(10, i * 4);
  return (v >= 1000 ? Math.floor(v) : v >= 100 ? Math.floor(v * 10) / 10 : Math.floor(v * 100) / 100) + U[i];
};

K.newState = now => ({
  v: 1, hero: null, ink: 200, paper: 0, shiori: 1000,
  chars: { natsuki: c0(), poston: c0(), pukari: c0() },
  party: ['poston', null, 'natsuki', 'pukari', null], pre: [null, null, null],
  cleared: 0, pity: 0, rewrites: [], auto: true, speed: 1, rem: 0, wins: 0, shop: {}, claimed: {},
  last: now, bank: 0, seen: {}, beaten: {}, taps: 0, pulls: 0, fresh: {}, charms: {}, wear: {}, trial: {}, myline: '',
  mat: { n: 5, t: now }, gpw: { w: '', fr: 0, su: 0 }, bn: { day: '', n: 0, f: [0, 0, 0] }, mr: { day: '', n: 0, f: [0, 0, 0] }, sw: { day: '', n: 0 }, rep: { day: '', n: 0 }, login: { day: '', streak: 0, total: 0 }, free: '', rk: { xp: 0, v: 2 }, lim: {}, gp: 0, lc: { got: 0, free: '' }, wd: { day: '', n: 0 }, stat: { wd: 0, ev: 0, ds: 0, ss: 0 }, ss: { k: '', t: [0, 0, 0, 0], pt: 0, day: '', n: 0, sh: 0 }, sea: {}, fs: { k: '', t: [0, 0], pt: 0, day: '', n: 0 }, fsd: {}, xt: { f: [0, 0, 0], best: [0, 0, 0] }, intro: {}, born: now, redo: { snap: null, after: -1 }, helper: { day: '', id: '' }, ev: { w: -1, t: [0, 0, 0] }, ds: { tc: D.DESCENTS.map(() => 0), f: D.DESCENTS.map(() => 0), day: '', n: 0 }, ach: {}, dq: { d: '', w: '', b: {}, wb: {}, got: {} }, rev: 0, sumi: 0, tower: 0, expl: { t: 0, ids: [] }, dojoFrac: 0, vow: '', vowsDone: {}, swarm: {}, secrets: {}, hard: 0, vhard: 0, nm: 0,
});
function c0() { return { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; }

// ---- 改訂版（転生） ----
// 版を重ねるとステージは最初に戻るが、仲間・育成・解放したものは残る。解放の判定は K.reach を使う
K.reach = s => s.rev ? K.MAIN_MAX : s.cleared;
K.REV_BONUS = 0.25; K.REV_IDLE = 0.1; K.REV_GROW = 1.5; K.REV_GROW_MAX = 5;
K.REV_BASE = 1; // 改訂版の敵の強さの全体倍率（自動プレイの結果を見て調整）
K.revMult = rev => K.REV_BASE * Math.pow(K.REV_GROW, Math.max(0, Math.min(rev, K.REV_GROW_MAX) - 1));
K.canRevise = s => s.cleared >= K.MAIN_MAX;
K.revise = (s, vow = '') => {
  if (!K.canRevise(s)) return false;
  if (s.vow) s.vowsDone[s.vow] = (s.vowsDone[s.vow] || 0) + 1; // 前の版を誓約のまま読み切った
  s.rev++; s.cleared = 0; s.hard = 0; s.vhard = 0; s.nm = 0; s.rewrites = []; s.vow = D.VOWS.some(v => v.id === vow) ? vow : ''; return true;
};
K.vowOf = s => D.VOWS.find(v => v.id === s.vow) || null;
K.theme = s => s.rev ? D.THEMES[(s.rev - 1) % D.THEMES.length] : null;
K.vowTotal = s => Object.values(s.vowsDone || {}).reduce((a, n) => a + n, 0);
K.nmTitle = s => s.nm >= 150 ? '悪夢を読み切る者' : s.nm >= 100 ? '悪夢の読者' : s.nm >= 30 ? '悪夢の頁をめくる者' : '';
K.title = s => s.rev ? D.TITLES[Math.min(s.rev, D.TITLES.length) - 1] : '';
// 朱墨：改訂版のボスを初めて倒すと手に入る。朱入れ（その先の姿）に使う
K.sumiDrop = n => n % 10 === 0 ? 6 : n % 5 === 0 ? 2 : 0;
K.SHU_MULT = 3; K.SHU_LV = 50; K.SHU_AW = 10; K.SHU_COST = { 1: 12, 2: 16, 3: 24 };
K.shuCost = id => K.SHU_COST[D.charById(id).rarity];
K.canShu = (s, id) => { const o = s.chars[id]; return !!D.SHU[id] && s.rev > 0 && o.stage === 2 && !o.shu && o.aw >= K.SHU_AW && s.sumi >= K.shuCost(id); };
K.shu = (s, id) => { if (!K.canShu(s, id)) return false; s.sumi -= K.shuCost(id); s.chars[id].shu = 1; return true; };

// ---- 強さ ----
K.EVO_MULT = [1, 20, 600];
K.LV_CAP = [30, 80, 150];
// 覚醒：最終進化のあとの育成。1段階ごとに能力2倍、レベル上限+10。6段階目からは第1部（50ステージ）を読み終えると解放
K.AW_MAX = 20; K.AW_PART = 5; K.awMax = s => K.reach(s) >= 100 ? K.AW_MAX : K.reach(s) >= 50 ? 10 : K.AW_PART; K.LB_MAX = 10; // 限界突破の上限。次のアップデート（1.1.0）で10に上げる（6段目以降は1段あたり2割の伸び。準備済み：10にするだけ）
K.lbSteps = lb => Math.min(lb, 5) + 0.2 * Math.max(0, lb - 5);
K.AW_MULT = 2; K.AW_LV = 10;
K.cap = o => K.LV_CAP[o.stage] + K.AW_LV * (o.aw || 0) + (o.shu ? K.SHU_LV : 0);
K.heroRank = s => D.HERO_RANKS.reduce((r, h, i) => K.reach(s) >= h.at ? i : r, 0);
K.stats = (s, id) => {
  const c = D.charById(id), o = s.chars[id], role = D.ROLES[c.role];
  const lv = o.lv - 1;
  let m = D.RARITY[c.rarity].base * (1 + 0.15 * lv) * Math.pow(1.035, lv) * K.EVO_MULT[o.stage] * Math.pow(K.AW_MULT, o.aw || 0) * (1 + D.RARITY[c.rarity].lb * K.lbSteps(o.lb)) * (o.shu ? K.SHU_MULT : 1) * ((D.BOOST && D.BOOST[id]) || 1);
  let atk = m * role.atk, hp = m * role.hp * 9;
  if (o.br === 1) { atk *= 0.85; hp *= 1.5; }
  const w = K.worn(s, id);
  if (w && (w.eff === 'atk' || w.eff === 'both')) atk *= 1 + w.v;
  if (w && (w.eff === 'hp' || w.eff === 'both')) hp *= 1 + w.v;
  return { atk, hp };
};
// ---- しおり飾り ----
K.CHARM_MAX = 10;
K.charm = id => D.CHARMS.find(c => c.id === id);
K.charmNeed = lv => lv < 1 ? 1 : 1 + lv * (lv + 1) / 2; // 次の Lv に必要な枚数（累計）
K.charmLv = n => { let lv = 0; while (lv < K.CHARM_MAX && n >= K.charmNeed(lv)) lv++; return lv; };
K.charmVal = (c, lv) => c.base + c.step * (lv - 1);
K.charmText = (c, lv) => { const v = K.charmVal(c, Math.max(1, lv)); return c.text + '（' + (c.eff === 'start' ? Math.round(v) + '%' : c.eff === 'regen' ? (v * 100).toFixed(1) + '%' : '+' + Math.round(v * 100) + '%') + '）'; };
K.worn = (s, id) => {
  const c = s.wear && K.charm(s.wear[id]); if (!c) return null;
  const lv = K.charmLv((s.charms && s.charms[c.id]) || 0);
  return lv ? { id: c.id, eff: c.eff, lv, v: K.charmVal(c, lv) } : null;
};
K.wearer = (s, cid) => Object.keys(s.wear).find(id => s.wear[id] === cid) || null;
K.setCharm = (s, id, cid) => {
  if (!s.chars[id]) return false;
  if (!cid) { delete s.wear[id]; return true; }
  if (!K.charmLv(s.charms[cid] || 0)) return false;
  const other = K.wearer(s, cid); if (other) delete s.wear[other];
  s.wear[id] = cid; return true;
};
// 出撃する仲間に、役割に合う飾りを配る
const WISH = { atk: ['atk', 'crit', 'boss', 'weak', 'speed', 'both', 'ult', 'start', 'gauge', 'loot', 'hp', 'ward', 'regen'], def: ['ward', 'hp', 'regen', 'both', 'gauge', 'start', 'loot', 'atk', 'speed', 'crit', 'ult', 'boss', 'weak'], heal: ['gauge', 'start', 'hp', 'ult', 'regen', 'both', 'ward', 'loot', 'atk', 'speed', 'crit', 'boss', 'weak'], sup: ['gauge', 'start', 'ult', 'both', 'hp', 'atk', 'ward', 'loot', 'speed', 'crit', 'regen', 'boss', 'weak'] };
K.autoWear = s => {
  const ids = s.party.filter(Boolean);
  ids.forEach(id => delete s.wear[id]);
  const used = new Set(); let n = 0;
  ids.slice().sort((a, b) => K.charPower(s, b) - K.charPower(s, a)).forEach(id => {
    const wish = WISH[D.charById(id).role] || WISH.atk;
    const best = D.CHARMS.filter(c => !used.has(c.id) && K.charmLv(s.charms[c.id] || 0))
      .sort((a, b) => (K.charmLv(s.charms[b.id]) * 2 - wish.indexOf(b.eff)) - (K.charmLv(s.charms[a.id]) * 2 - wish.indexOf(a.eff)))[0];
    if (best) { used.add(best.id); K.setCharm(s, id, best.id); n++; }
  });
  return n;
};
// いま組んでいるひみつの組み合わせで、まだ見つけていないもの
K.newSecrets = s => K.bonds(s.party.filter(Boolean)).filter(b => b.secret && !s.secrets[b.name]);
K.bonds = ids => D.BONDS.filter(b => b.need.every(n => ids.includes(n)));
K.partyMods = s => {
  const ids = s.party.filter(Boolean);
  let atk = 0, hp = 0; const list = [];
  K.bonds(ids).forEach(b => { atk += b.atk; hp += b.hp; list.push(b.name); });
  const count = {};
  ids.forEach(i => { const a = D.charById(i).attr; count[a] = (count[a] || 0) + 1; });
  for (const a in count) if (count[a] >= 3) { atk += 0.25; list.push(D.ATTRS[a].name + 'ぞろい'); }
  if (Object.keys(count).length === 5) { atk += 0.2; hp += 0.2; list.push('五色そろい'); }
  D.EMBLEMS.forEach(em => { const r = (s.emb || {})[em.id]; if (r) { atk += em.atk[r - 1] || 0; hp += em.hp[r - 1] || 0; } });
  const hid = K.helperToday(s, Date.now());
  if (hid) { atk += 0.1; hp += 0.1; list.push('助っ人' + D.charById(hid).name); if ((count[D.charById(hid).attr] || 0) >= 2) atk += 0.1; }
  const hero = D.HERO_RANKS[K.heroRank(s)].mult * (1 + 0.03 * K.reach(s)) * (1 + K.REV_BONUS * s.rev);
  return { atk: (1 + atk) * hero * K.shopBonus(s, 'shelf'), hp: (1 + hp) * hero * K.shopBonus(s, 'tea'), list };
};
K.charPower = (s, id) => { const t = K.stats(s, id); return t.atk * 6 + t.hp; };
K.power = s => { const m = K.partyMods(s); return s.party.filter(Boolean).reduce((a, id) => { const t = K.stats(s, id); return a + t.atk * m.atk * 6 + t.hp * m.hp; }, 0); };
// 姿ごとの名前：魔物は名前そのものが変わり、ほかは「異名＋名前」になる
K.nameAt = (id, stage, br, shu) => {
  const c = D.charById(id), m = D.EVO_NAMES[id];
  if (m) return stage === 0 ? c.name : stage === 2 && br === 1 && D.EVO_B[id] ? D.EVO_B[id] : m[Math.min(stage, 2) - 1];
  const epithet = shu ? D.SHU[id][0] : stage === 2 && br === 1 && D.BRANCH[id] ? D.BRANCH[id][0] : stage ? c.forms[stage] : '';
  return epithet + c.name;
};
K.dispName = (s, id) => { const o = s.chars[id]; return K.nameAt(id, o.stage, o.br, o.shu); };
K.formName = (s, id) => { const c = D.charById(id), o = s.chars[id]; return o.shu ? D.SHU[id][0] : o.stage === 2 && o.br === 1 ? D.BRANCH[id][0] : c.forms[o.stage]; };
K.ultName = (s, id) => { const c = D.charById(id), o = s.chars[id]; return o.shu ? D.SHU[id][1] : o.stage === 2 && o.br === 1 ? D.BRANCH[id][1] : c.ultNames[o.stage]; };

// ---- 育成 ----
K.lvCost = (lv) => Math.floor(20 * Math.pow(1.075, lv - 1) * (1 + lv * 0.1));
K.levelUp = (s, id, times) => {
  const o = s.chars[id]; let n = 0;
  while (n < times && o.lv < K.cap(o)) {
    const c = K.lvCost(o.lv); if (s.ink < c) break;
    s.ink -= c; o.lv++; n++;
  }
  return n;
};
K.evoCost = (s, id) => { const o = s.chars[id], r = D.charById(id).rarity; return o.stage === 0 ? 60 * r : 600 * r; };
// 進化は読み進めた分だけ：第2形態はステージ10から、最終形態は40から（強さを物語の進みに合わせる）
K.EVO_GATE = [8, 30];
K.evoGateOk = (s, id) => K.reach(s) >= K.EVO_GATE[s.chars[id].stage];
K.canEvolve = (s, id) => { const o = s.chars[id]; return o.stage < 2 && K.evoGateOk(s, id) && o.lv >= K.cap(o) && s.paper >= K.evoCost(s, id); };
K.awCost = (s, id) => { const a = s.chars[id].aw || 0, r = D.charById(id).rarity; return a < K.AW_PART ? 1500 * r * Math.pow(a + 1, 2) : 8000 * r * (a - K.AW_PART + 1); };
K.canAwaken = (s, id) => { const o = s.chars[id]; return o.stage === 2 && o.aw < K.awMax(s) && o.lv >= K.cap(o) && s.paper >= K.awCost(s, id); };
K.awaken = (s, id) => { if (!K.canAwaken(s, id)) return false; s.paper -= K.awCost(s, id); s.chars[id].aw++; return true; };
K.evolve = (s, id, br) => {
  if (!K.canEvolve(s, id)) return false;
  s.paper -= K.evoCost(s, id); const o = s.chars[id]; o.stage++;
  if (o.stage === 2) o.br = (br === 1 && D.BRANCH[id]) ? 1 : 0;
  s.seen[id + '_' + o.stage + (o.br ? 'b' : '')] = 1;
  return true;
};
// ---- 姿の切り替え（1.1.3）：★3の最終進化で選んだ姿Aと姿Bは、あとからいつでも入れ替えられる。1日1回は無料、それ以上は紙を払う ----
K.BR_LABEL = ['攻撃型', '体力型・単体必殺']; K.BR_MULT = [{ atk: 1, hp: 1 }, { atk: 0.85, hp: 1.5 }];
K.canSwitch = (s, id) => { const o = s.chars[id]; return !!(o && o.stage === 2 && D.BRANCH[id] && !D.NO_BRANCH.includes(id)); };
K.swState = (s, now) => { const w = s.sw = s.sw || { day: '', n: 0 }; if (w.day !== K.day(now)) { w.day = K.day(now); w.n = 0; } return w; };
K.swFree = (s, now) => K.swState(s, now).n < 1;
K.swCost = (s, id) => Math.max(2000, Math.floor(K.awCost(s, id) * 0.2));
K.switchForm = (s, id, now = Date.now()) => {
  if (!K.canSwitch(s, id)) return false;
  const free = K.swFree(s, now), cost = free ? 0 : K.swCost(s, id); if (s.paper < cost) return false;
  const o = s.chars[id]; s.paper -= cost; if (free) K.swState(s, now).n++; o.br = o.br === 1 ? 0 : 1;
  s.seen[id + '_2' + (o.br ? 'b' : '')] = 1;
  return { free, cost, br: o.br };
};
K.ultCost = lv => Math.floor(30 * lv * lv);
// 必殺Lvの上限：進化前10／1段目15／最終20、覚醒2段ごとに+1、朱入れで+5（最大35）
K.ULT_BASE = [10, 15, 20]; K.FRONT_SPD = 0.88; K.FRONT_ATK = 1.1; // 前衛の攻撃役の補正（攻撃間隔×0.88＝約14%速い／攻撃×1.1）
K.ultCap = (s, id) => { const o = s.chars[id]; if (!o) return 10; return K.ULT_BASE[Math.min(2, o.stage || 0)] + Math.floor((o.aw || 0) / 2) + (o.shu ? 5 : 0); };
K.ultUp = (s, id) => { const o = s.chars[id]; if (o.ult >= K.ultCap(s, id) || s.paper < K.ultCost(o.ult)) return false; s.paper -= K.ultCost(o.ult); o.ult++; return true; };
// 育成をまとめて：編成中の中でいちばん安いレベルから順に上げる
K.trainAll = s => {
  let n = 0;
  for (let guard = 0; guard < 2000; guard++) {
    const list = s.party.filter(id => id && s.chars[id].lv < K.cap(s.chars[id])).sort((a, b) => s.chars[a].lv - s.chars[b].lv);
    if (!list.length || !K.levelUp(s, list[0], 1)) break;
    n++;
  }
  return n;
};
// 編成の保存（3組）
K.presetSave = (s, i) => { if (i < 0 || i > 2) return false; s.pre[i] = s.party.slice(); return true; };
K.presetLoad = (s, i) => { const a = s.pre && s.pre[i]; if (!a) return 0; const used = new Set(); const l = [0, 1, 2, 3, 4].map(j => { const id = a[j]; if (!id || !s.chars[id] || used.has(id)) return null; used.add(id); return id; }); if (!l.some(Boolean)) return 0; s.party = l; return l.filter(Boolean).length; };
K.autoParty = (s, weight = () => 1) => {
  const score = id => K.charPower(s, id) * weight(D.charById(id));
  const own = Object.keys(s.chars).sort((a, b) => score(b) - score(a));
  const pick = [];
  const take = f => { const x = own.find(i => !pick.includes(i) && f(D.charById(i))); if (x) pick.push(x); return x; };
  take(c => c.role === 'def'); take(c => c.role === 'heal');
  while (pick.length < 5 && take(() => true));
  const front = pick.filter(i => D.charById(i).role === 'def');
  const rest = pick.filter(i => !front.includes(i));
  while (front.length < 2 && rest.length) front.push(rest.shift());
  const all = front.concat(rest);
  s.party = [0, 1, 2, 3, 4].map(i => all[i] || null);
};

// まとめて強化：編成の全員を、インクでレベル上限まで → 紙で進化・覚醒・必殺の順に、安いものから上げていく
// 分かれ道のある進化（最終進化）は選ぶ楽しみを残して、自動では行わない
K.boostAll = s => {
  const r = { lv: 0, evo: 0, aw: 0, ult: 0 };
  for (let guard = 0; guard < 400; guard++) {
    r.lv += K.trainAll(s);
    const opts = [];
    s.party.filter(Boolean).forEach(id => {
      const o = s.chars[id];
      if (K.canEvolve(s, id) && !(o.stage === 1 && D.BRANCH[id])) opts.push({ id, k: 'evo', cost: K.evoCost(s, id) });
      if (K.canAwaken(s, id)) opts.push({ id, k: 'aw', cost: K.awCost(s, id) });
      if (o.ult < K.ultCap(s, id) && s.paper >= K.ultCost(o.ult)) opts.push({ id, k: 'ult', cost: K.ultCost(o.ult) });
    });
    if (!opts.length) break;
    opts.sort((a, b) => a.cost - b.cost);
    const x = opts[0];
    if (x.k === 'evo') K.evolve(s, x.id, 0); else if (x.k === 'aw') K.awaken(s, x.id); else K.ultUp(s, x.id);
    r[x.k]++;
  }
  return r;
};
// 紙のおすすめ：編成の中で、いま上げると戦力がいちばん伸びる割に安いもの
K.advice = s => {
  let best = null;
  s.party.filter(Boolean).forEach(id => {
    const o = s.chars[id], c = D.charById(id);
    const push = (k, text, cost, gain) => { if (s.paper >= cost && (!best || gain / cost > best.rate)) best = { id, k, text: `${c.name}の${text}`, cost, rate: gain / cost }; };
    if (K.canEvolve(s, id)) push('evo', '進化', K.evoCost(s, id), K.EVO_MULT[o.stage + 1] / K.EVO_MULT[o.stage]);
    if (K.canAwaken(s, id)) push('aw', '覚醒', K.awCost(s, id), K.AW_MULT);
    if (o.ult < K.ultCap(s, id)) push('ult', '必殺強化', K.ultCost(o.ult), 1.12);
  });
  return best;
};
// 敵に合わせた編成と改稿を一度に決める
K.autoFor = (s, info) => {
  const foes = info.ch.enemies.concat(info.boss ? [info.ch.boss] : []);
  K.autoParty(s, c => foes.reduce((a, e) => a + K.affinity(c, { attr: e[1], race: e[2] }), 0) / foes.length);
  const can = D.REWRITES.filter(r => info.traits.includes(r.id) && K.rwOpen(s, r) && (s.rev || !r.rev)).map(r => r.id);
  s.rewrites = can.slice(0, K.maxRewrites(s));
  return can.length;
};
K.claimAllQuests = s => K.quests(s).reduce((a, q) => a + K.claimQuest(s, q.id), 0) + (() => { const l = K.dqList(s, Date.now()); let t = 0; l.day.concat(l.week).forEach(x => t += K.dqClaim(s, x.id, Date.now())); return t + K.dqClaim(s, 'all', Date.now()); })();
// ---- 召喚 ----
K.PULL_COST = 100; K.PITY = 60;
// 召喚の枠。属性の召喚は曜日ごとに開く（月紫・火紅・水蒼・木翠・金金、土は全部、日は特別な召喚）。改訂版（第2版〜）だけ「誤植の版」も加わる
K.SUN_R3 = 0.045;
K.gachaPool = c => !D.QUEST_ONLY.includes(c.id) && !D.SUN_ONLY.includes(c.id) && !D.SEASON_ONLY.includes(c.id) && !D.FEST_ONLY.includes(c.id) && !(D.MO_ONLY || []).includes(c.id) && !D.GACHAS.some(g => g.chars.includes(c.id));
// 配信記念（配信日から14日）と周年（翌年から）
K.launchStart = () => new Date(D.LAUNCH.date[0], D.LAUNCH.date[1] - 1, D.LAUNCH.date[2]).getTime();
K.launchDay = now => { const n = new Date(now); n.setHours(0, 0, 0, 0); const i = Math.round((n.getTime() - K.launchStart()) / 86400000); return i >= 0 && i < D.LAUNCH.days ? i : -1; };
K.annivOn = now => now >= K.launchStart() + 300 * 86400000;
K.launchGot = (s, i) => ((s.lc.got >> i) & 1) === 1;
K.launchClaim = (s, now) => { const i = K.launchDay(now); if (i < 0 || K.launchGot(s, i)) return 0; s.lc.got |= 1 << i; const v = D.LAUNCH_LOGIN[i]; s.shiori += v; return v; };
K.launchFreeReady = (s, now) => K.launchDay(now) >= 0 && s.lc.free !== K.day(now);
K.launchFree = (s, now, rnd) => { if (!K.launchFreeReady(s, now)) return null; const r = K.pull(s, { id: 'launch', r3: 0.06, launch: true }, 10, rnd, true); if (r) s.lc.free = K.day(now); return r; };
K.launchReady = (s, now) => { const i = K.launchDay(now); return i >= 0 && (!K.launchGot(s, i) || K.launchFreeReady(s, now)); };
K.gachaNow = (now, s) => D.GACHAS.filter(g => (g.id !== 'anniv' || K.annivOn(now)) && g.chars.some(id => D.charById(id))).map(g => { const r = K.seasonAt(now, g); if (!r) return null;
  let left = 0; for (let i = 0; i < 20; i++) { if (!K.seasonAt(now + i * 86400000, g)) break; left++; }
  return { id: 'lim_' + g.id, key: r.key, name: g.name, lim: true, tier: g.tier, r3: g.r3, pickRate: g.pick, ceil: g.ceil, picks: g.chars.filter(id => D.charById(id)), subs3: g.subs3, subs2: g.subs2, monthly: !!g.monthly, left }; }).filter(Boolean);
K.banners = (now, s) => {
  const day = new Date(now).getDay();
  const stars = D.CHARS.filter(c => c.rarity === 3 && K.gachaPool(c));
  const pick = stars[Math.floor(now / 6048e5) % stars.length];
  const attrs = Object.keys(D.ATTRS).filter(a => day === 6 || D.WEEK[day] === a);
  return K.gachaNow(now, s).concat([{ id: 'normal', name: '通常召喚' }, { id: 'pickup', name: '今週の注目：' + pick.name, pick: pick.id }])
    .concat(s && s.rev > 0 ? [{ id: 'typo', name: '誤植の版', typo: true }] : [])
    .concat(day === 0 ? [{ id: 'sun', name: '日曜の特別召喚', sun: true, r3: K.SUN_R3 }] : [])
    .concat(attrs.map(a => ({ id: a, name: D.ATTRS[a].name + 'の召喚', attr: a, day: day === 6 ? '土' : D.DAYS[day] })));
};
K.today = (s, now) => { // 「予定」の画面のための情報
  const d = new Date(now), dow = d.getDay(), ban = K.banners(now, s);
  const next = []; for (let i = 1; i <= 7; i++) { const w = (dow + i) % 7; next.push({ dow: w, text: w === 0 ? '日曜の特別召喚' : w === 6 ? '土曜は全属性の召喚' : D.ATTRS[D.WEEK[w]].name + 'の召喚' }); }
  return { date: `${d.getMonth() + 1}月${d.getDate()}日`, dow, name: D.DAYS[dow], banners: ban, next, ready: K.questReady(s), left: K.repeatLeft(s, now) };
};
// ホームの「カレンダー」：今日から7日分
K.calendar = (s, now) => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(now); d.setDate(d.getDate() + i); d.setHours(12, 0, 0, 0); const t = d.getTime(), dow = d.getDay();
  const items = [];
  items.push({ k: 'sum', t: dow === 0 ? '日曜の特別召喚' : dow === 6 ? '全属性の召喚' : D.ATTRS[D.WEEK[dow]].name + 'の召喚' });
  K.gachaNow(t, s).forEach(g => items.push({ k: 'lim', t: g.name }));
  const ev = K.evNow(t); items.push({ k: 'ev', t: ev.week + '：' + ev.name, mon: dow === 1 });
  const sea = K.seasonNow(t); if (sea) items.push({ k: 'sea', t: sea.sea.name });
  const fes = K.fesNow(t); if (fes) items.push({ k: 'fes', t: fes.sea.name });
  if (K.moFest(t)) items.push({ k: 'fes', t: '月例ミニ祭（インクと紙×1.5）' });
  return { i, date: `${d.getMonth() + 1}/${d.getDate()}`, dow, name: D.DAYS[dow], items };
});
K.rates = b => { const r3 = b && b.r3 || D.RARITY[3].rate; return { 3: r3, 2: D.RARITY[2].rate, 1: 1 - r3 - D.RARITY[2].rate }; };
// 提供割合：召喚1回で、その仲間が出る確率（pull と同じ規則。天井・★3確定・未所持の偏りは含まない）
K.charRates = b => { const rt = K.rates(b), out = {}, add = (id, p) => { out[id] = (out[id] || 0) + p; };
  [3, 2, 1].forEach(r => {
    let pool = D.CHARS.filter(c => c.rarity === r && K.gachaPool(c) && (!b.attr || c.attr === b.attr));
    if (!pool.length) pool = D.CHARS.filter(c => c.rarity === r && K.gachaPool(c));
    if (b.sun) pool = D.CHARS.filter(c => c.rarity === r && (K.gachaPool(c) || D.SUN_ONLY.includes(c.id)));
    const boost = b.typo ? D.TYPO : b.sun ? D.SUN_ONLY : null;
    let dist = pool.map(c => [c.id, 1 / pool.length]);
    if (boost) { const t = pool.filter(c => boost.includes(c.id)); if (t.length) dist = pool.map(c => [c.id, 0.5 / pool.length + (t.includes(c) ? 0.5 / t.length : 0)]); }
    const p = rt[r];
    if (r === 3 && b.pick && D.charById(b.pick)) { dist = dist.map(([id, q]) => [id, q * 0.5]); dist.push([b.pick, 0.5]); }
    if (r === 3 && b.lim && b.picks && b.picks.length) { dist = dist.map(([id, q]) => [id, q * (1 - b.pickRate)]); b.picks.forEach(id => dist.push([id, b.pickRate / b.picks.length])); }
    if (r === 2 && b.subs2) { dist = dist.map(([id, q]) => [id, q * 0.67]); b.subs2.forEach(id => dist.push([id, 0.33 / b.subs2.length])); }
    if (r === 3 && b.lim && b.subs3) { dist = dist.map(([id, q]) => [id, b.picks.includes(id) ? q : q * 0.75]); b.subs3.forEach(id => dist.push([id, (1 - b.pickRate) * 0.25 / b.subs3.length])); }
    dist.forEach(([id, q]) => add(id, p * q)); });
  return out; };
// ---- ログインボーナス・毎日の無料召喚 ----
K.LOGIN = [200, 200, 300, 300, 400, 500, 1500]; // 連続1〜7日目（7日目のあとは1日目に戻る）
K.LOGIN_30 = 3000; // 通算30日ごとの特別
K.yesterday = now => K.day(new Date(now).setDate(new Date(now).getDate() - 1));
K.loginReady = (s, now) => s.login.day !== K.day(now);
K.claimLogin = (s, now) => {
  if (!K.loginReady(s, now)) return null;
  s.login.streak = s.login.day === K.yesterday(now) ? s.login.streak + 1 : 1; s.login.total++; s.login.day = K.day(now);
  const slot = (s.login.streak - 1) % 7, base = K.LOGIN[slot], extra = s.login.total % 30 === 0 ? K.LOGIN_30 : 0;
  s.shiori += base + extra; return { slot, base, extra, streak: s.login.streak, total: s.login.total };
};
K.freeReady = (s, now) => s.free !== K.day(now);
K.freePull = (s, banner, now, rnd) => { if (!K.freeReady(s, now)) return null; const r = K.pull(s, banner, 1, rnd, true); if (r) s.free = K.day(now); return r; };
K.pull = (s, banner, n, rnd = Math.random, free = false) => {
  const cost = free ? 0 : K.PULL_COST * n; if (s.shiori < cost) return null;
  if (s.pulls === 0) s.redo = { snap: JSON.stringify({ gp: s.gp, shiori: s.shiori, pity: s.pity, paper: s.paper, free: s.free, chars: s.chars, party: s.party, fresh: s.fresh }), after: -1 }; // 最初の召喚のやり直し用
  s.shiori -= cost; const out = [], firstTen = s.pulls === 0 && n >= 10; // 最初の10連（チュートリアル）は、10体目が★3確定
  for (let i = 0; i < n; i++) {
    s.pity++; s.pulls++;
    const x = rnd(), rt = K.rates(banner);
    let r = x < rt[3] ? 3 : x < rt[3] + rt[2] ? 2 : 1;
    if (s.pity >= K.PITY) r = 3;
    if (firstTen && i === n - 1) r = 3;
    let forced = false; if (banner.lim) { s.lim[banner.key] = (s.lim[banner.key] || 0) + 1; if (s.lim[banner.key] >= banner.ceil) { r = 3; forced = true; } }
    if (n >= 10 && i === n - 1 && r === 1 && out.every(o => o.rarity === 1)) r = 2;
    let pool = D.CHARS.filter(c => c.rarity === r && K.gachaPool(c) && (!banner.attr || c.attr === banner.attr));
    if (!pool.length) pool = D.CHARS.filter(c => c.rarity === r && K.gachaPool(c));
    if (banner.sun) pool = D.CHARS.filter(c => c.rarity === r && (K.gachaPool(c) || D.SUN_ONLY.includes(c.id)));
    const boost = banner.typo ? D.TYPO : banner.sun ? D.SUN_ONLY : null;
    if (boost && rnd() < 0.5) { const t = pool.filter(c => boost.includes(c.id)); if (t.length) pool = t; }
    if (r === 2 && banner.subs2 && rnd() < 0.33) pool = banner.subs2.map(id => D.charById(id)).filter(Boolean);
    let c = pool[Math.floor(rnd() * pool.length)];
    if (r === 3) { s.pity = 0; if (banner.pick && rnd() < 0.5) c = D.charById(banner.pick);
      if (banner.lim && banner.picks.length && (forced || rnd() < banner.pickRate)) { const un = banner.picks.filter(id => !s.chars[id]), arr = un.length ? un : banner.picks; c = D.charById(arr[Math.floor(rnd() * arr.length)]); s.lim[banner.key] = 0; }
      else if (banner.lim && banner.subs3 && rnd() < 0.25) c = D.charById(banner.subs3[Math.floor(rnd() * banner.subs3.length)]); }
    const isNew = !s.chars[c.id]; let bonus = 0;
    if (isNew) { s.chars[c.id] = c0(); s.fresh[c.id] = 1; } // fresh：まだ開いて見ていない仲間（NEWの印）
    else if (s.chars[c.id].lb < K.LB_MAX) s.chars[c.id].lb++;
    else { bonus = [0, 50, 200, 1000][r]; s.paper += bonus; }
    out.push({ id: c.id, rarity: r, isNew, bonus, lb: s.chars[c.id].lb });
  }
  let gain = 0; if (!free) out.forEach(o => { gain += K.GP_GAIN[o.rarity]; }); s.gp = K.num((s.gp || 0) + gain); out.gp = gain; // 無料召喚では貯まらない
  if (s.redo && s.redo.snap && s.redo.after < 0) s.redo.after = s.pulls;
  return out;
};
// 最初の召喚だけ、最初の戦いの前なら何度でもやり直せる
K.redoOpen = s => !!(s.redo && s.redo.snap && s.pulls > 0 && s.pulls === s.redo.after && s.cleared === 0);
K.redoFirst = s => { if (!K.redoOpen(s)) return false; const o = JSON.parse(s.redo.snap); Object.assign(s, o, { pulls: 0 }); s.redo = { snap: null, after: -1 }; return true; };
// ---- 助っ人（日替わり。今日だけ、編成全体が強くなる） ----
K.helperList = now => {
  const day = K.day(now); let x = 7; for (let i = 0; i < day.length; i++) x = (x * 131 + day.charCodeAt(i)) % 2147483647;
  const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647, attrs = Object.keys(D.ATTRS).sort(() => rnd() - 0.5).slice(0, 3);
  return attrs.map(a => { const pool = D.CHARS.filter(c => c.attr === a && c.rarity >= 2); return pool[Math.floor(rnd() * pool.length)]; });
};
K.helperToday = (s, now) => s.helper && s.helper.day === K.day(now) ? s.helper.id : '';
K.helperPick = (s, id, now) => { if (!K.helperList(now).some(c => c.id === id)) return false; s.helper = { day: K.day(now), id }; return true; };

// ---- ステージ ----
K.MAX_STAGE = D.CHAPTERS.length * D.STAGES_PER_CHAPTER;
K.MAIN_MAX = K.MAX_STAGE; // 本編の最後（物語の終わり・改訂版・果てなき書庫の基準）。後日譚の章を足しても動かさない
K.stageInfo = n => {
  const ci = Math.min(D.CHAPTERS.length - 1, Math.floor((n - 1) / D.STAGES_PER_CHAPTER));
  const ch = D.CHAPTERS[ci], no = (n - 1) % D.STAGES_PER_CHAPTER + 1;
  const boss = no % 5 === 0;
  const traits = [];
  const open = D.REWRITES.filter(r => !r.rev && !r.secret && r.unlock <= n - 1).map(r => r.id);
  if (n >= 2) traits.push(open[(n * 7) % open.length]);
  // 第1部の並びは変えない。それより先は解放済みの性質から選ぶ
  const pool = n > 55 ? open : Object.keys(D.TRAITS).slice(0, 4);
  if (boss && n >= 10) traits.push(pool[(pool.indexOf(traits[0]) + 1 + n % 3) % pool.length]);
  return { n, ci, ch, no, boss, traits: [...new Set(traits)], label: ch.name + ' ' + no };
};
// 改訂版の敵は性質が増える（ボスと3の倍数の話）
K.infoFor = (s, n) => {
  const info = K.stageInfo(n);
  if (!s.rev) return info;
  if (info.boss || info.no % 3 === 0) info.traits = info.traits.concat(n % 2 ? 'veil' : 'rage');
  info.vowOk = true;
  const th = K.theme(s); if (th && !info.boss && info.no % 2 === 0 && !info.traits.includes(th.trait)) info.traits = info.traits.concat(th.trait);
  info.label = '改・' + info.label;
  return info;
};
K.enemyScaleFor = (s, n) => !s.rev ? K.enemyScale(n) : (D.SCALE_REV && D.SCALE_REV[n] || K.enemyScale(Math.min(K.MAIN_MAX, 100 + Math.round(n / 3)))) * K.revMult(s.rev);
K.recommendFor = (s, n, diff = 0) => (!s.rev ? K.recommend(n) : (D.REC_REV && D.REC_REV[n] || K.recommend(n)) * K.revMult(s.rev)) * D.DIFFS[diff].mult;
// 51ステージからは伸びをゆるめる（育成の中心が覚醒になるため）
K.PART2_GROW = 1.15;
// 敵の強さは tools/balance.js が自動プレイから決めた表（js/balance.js）を使う。表が無い所は下の式
K.EPI_GROW = 1.22; // 本編のあとの後日譚（151〜）は1ステージごとにこれだけ伸びる
K.enemyScale = n => D.SCALE && D.SCALE[n] ? D.SCALE[n] : n > K.MAIN_MAX && D.SCALE && D.SCALE[K.MAIN_MAX] ? D.SCALE[K.MAIN_MAX] * Math.pow(K.EPI_GROW, n - K.MAIN_MAX) : K.baseScale(n);
K.baseScale = n => n > 50 ? K.enemyScale(50) * Math.pow(K.PART2_GROW, n - 50) : 9 * Math.pow(1.34, n - 1) * (1 + n * 0.12) * (n > 10 ? 1.6 : 1) * (n > 20 ? 1.8 : 1) * (n > 30 ? 2 : 1) * (n > 40 ? 2 : 1);
K.reward = n => ({ ink: Math.floor(60 * Math.pow(1.17, n - 1) * (1 + n * 0.15)), paper: Math.floor(8 + n * n * 0.9) });
K.idleRate = s => { // 1秒あたり
  const n = Math.max(1, K.reach(s)); const r = K.reward(n);
  const k = K.shopBonus(s, 'desk') * (1 + K.REV_IDLE * s.rev);
  return { ink: r.ink / 45 * k, paper: r.paper / 150 * k };
};
K.IDLE_CAP = 8 * 3600;
K.SHIORI_FIRST = 120; K.SHIORI_BOSS = 800; K.SHIORI_REPEAT = 10; K.SHIORI_HOUR = 60;
K.accrue = (s, now) => {
  const dt = Math.max(0, Math.min(K.IDLE_CAP, (now - s.last) / 1000));
  s.bank = Math.min(K.IDLE_CAP, s.bank + dt); s.last = now;
};
K.idleLoot = s => { const r = K.idleRate(s); return { ink: Math.floor(r.ink * s.bank), paper: Math.floor(r.paper * s.bank), shiori: Math.floor((s.bank + s.rem) / (3600 / K.SHIORI_HOUR) * K.shopBonus(s, 'box')) }; };
K.claim = s => { const l = K.idleLoot(s); s.ink = K.num(s.ink + l.ink); s.paper = K.num(s.paper + l.paper); s.shiori += l.shiori; s.rem = (s.bank + s.rem) % (3600 / K.SHIORI_HOUR); l.dojo = K.dojo(s, s.bank); s.bank = 0; return l; };
K.tap = s => { s.taps++; const v = Math.max(1, Math.floor(K.idleRate(s).ink * 1.5)); s.ink = K.num(s.ink + v); return v; };

// 訓練場：控え（編成にいない仲間）が、巡回の時間ぶんだけ育つ
K.dojo = (s, sec) => {
  const lv = K.shopLv(s, 'dojo'); if (!lv) return 0;
  s.dojoFrac = (s.dojoFrac || 0) + sec / 3600 * lv * 0.6; const n = Math.floor(s.dojoFrac); s.dojoFrac -= n; let total = 0;
  if (!n) return 0;
  Object.keys(s.chars).filter(id => !s.party.includes(id)).forEach(id => { const o = s.chars[id], to = Math.min(K.cap(o), o.lv + n); total += to - o.lv; o.lv = to; });
  return total;
};
// 探索所：控えの仲間を送り出し、4時間後に素材としおり飾りを持ち帰る
K.EXPL_SEC = 4 * 3600;
K.explSlots = s => K.shopLv(s, 'expl') ? 1 + Math.floor(K.shopLv(s, 'expl') / 3) : 0;
K.explStart = (s, ids, now) => {
  const ok = ids.filter(id => s.chars[id] && !s.party.includes(id)).slice(0, K.explSlots(s));
  if (!ok.length || s.expl.ids.length) return false; s.expl = { t: now, ids: ok }; return true;
};
K.explLeft = (s, now) => s.expl.ids.length ? Math.max(0, K.EXPL_SEC - (now - s.expl.t) / 1000) : 0;
K.explReady = (s, now) => s.expl.ids.length > 0 && K.explLeft(s, now) <= 0;
K.explClaim = (s, now, rnd = Math.random) => {
  if (!K.explReady(s, now)) return null;
  const r = K.idleRate(s), got = { ink: 0, paper: 0, shiori: 0, charm: null, n: s.expl.ids.length };
  s.expl.ids.forEach(id => { const c = D.charById(id), k = 0.6 + c.rarity * 0.3 + K.shopLv(s, 'expl') * 0.05; got.ink += Math.floor(r.ink * K.EXPL_SEC * k); got.paper += Math.floor(r.paper * K.EXPL_SEC * k); got.shiori += 15 * c.rarity;
    if (rnd() < 0.12 + 0.06 * c.rarity) { const open = D.CHARMS.filter(x => K.trialOpen(s, x)); if (open.length) { const x = open[Math.floor(rnd() * open.length)]; s.charms[x.id] = (s.charms[x.id] || 0) + 1; got.charm = x.id; } } });
  s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori; s.expl = { t: 0, ids: [] };
  return got;
};
// ---- 余白堂 ----
K.SHOP_MAX = 10;
K.shopOpen = s => K.reach(s) >= D.SHOP_OPEN;
K.shopLv = (s, id) => (s.shop && s.shop[id]) || 0;
K.shopUnlocked = (s, x) => K.shopOpen(s) && K.reach(s) >= (x.open || 0);
K.shopBonus = (s, id) => 1 + D.SHOP.find(x => x.id === id).per * K.shopLv(s, id);
K.shopCap = s => Math.min(K.SHOP_MAX, 1 + Math.floor(K.reach(s) / 7));
K.shopCost = lv => Math.round(200 * Math.pow(1.9, lv));
K.shopUp = (s, id) => {
  const lv = K.shopLv(s, id);
  if (!K.shopUnlocked(s, D.SHOP.find(x => x.id === id)) || lv >= K.shopCap(s) || s.paper < K.shopCost(lv)) return false;
  s.paper -= K.shopCost(lv); s.shop[id] = lv + 1; return true;
};
const ownN = (s, f) => Object.values(s.chars).reduce((a, o) => a + f(o), 0);
const QHAVE = {
  evos: s => ownN(s, o => o.stage), cleared: s => K.reach(s), own: s => Object.keys(s.chars).length,
  lv: s => ownN(s, o => 0) + Math.max(0, ...Object.values(s.chars).map(o => o.lv)), st3: s => ownN(s, o => o.stage === 2 ? 1 : 0),
  lb: s => ownN(s, o => o.lb), aw: s => ownN(s, o => o.aw || 0), shopl: s => Object.values(s.shop || {}).reduce((a, v) => a + v, 0),
  charm: s => Object.keys(s.charms || {}).filter(k => s.charms[k] > 0).length, trial: s => Object.keys(s.trial || {}).filter(k => s.trial[k] > 0).length,
  boss: s => Object.keys(s.beaten || {}).length, secret: s => Object.keys(s.secrets || {}).length, shu: s => ownN(s, o => o.shu ? 1 : 0),
};
const questHave = (s, id) => QHAVE[id] ? QHAVE[id](s) : s[id] || 0;
K.questGoal = (q, tier) => tier < q.steps.length ? q.steps[tier] : q.steps[q.steps.length - 1] + q.every * (tier - q.steps.length + 1);
K.questGot = []; // 受け取りで新しく加わった仲間（画面が知らせる）
K.quests = s => D.QUESTS.filter(q => !q.at || K.reach(s) >= q.at).map(q => {
  const tier = (s.claimed && s.claimed[q.id]) || 0, goal = K.questGoal(q, tier), have = questHave(s, q.id);
  const max = q.id === 'cleared' ? K.MAX_STAGE : q.max || Infinity, c = (q.chr || []).find(x => x[0] === tier);
  return { id: q.id, name: q.name, unit: q.unit, have: Math.min(have, goal), goal, shiori: q.shiori, done: have >= goal && goal <= max, end: goal > max, chr: c ? c[1] : null };
});
K.claimQuest = (s, id) => {
  const q = K.quests(s).find(x => x.id === id);
  if (!K.shopOpen(s) || !q || !q.done || q.end) return 0;
  s.claimed[id] = (s.claimed[id] || 0) + 1; s.shiori += q.shiori;
  if (q.chr && !s.chars[q.chr]) { s.chars[q.chr] = c0(); s.fresh[q.chr] = 1; K.questGot.push(q.chr); }
  else if (q.chr) s.paper += 1000;
  return q.shiori;
};
K.questReady = s => K.shopOpen(s) && (K.quests(s).some(q => q.done && !q.end) || K.dqReady(s, Date.now()));

// ---- 物語 ----
// ステージ n に挑む前に読む場面（初めて挑むときだけ。読んだ印は s.seen）
K.scenesBefore = (s, n) => {
  if (s.rev) return [];
  const info = K.stageInfo(n), ch = info.ch, out = [];
  const add = (key, title, lines) => { if (lines && !s.seen[key]) out.push({ key, title, lines }); };
  add('ch' + info.ci, ch.name, ch.intro);
  if (n > s.cleared) {
    if (info.no === 5) add('mid' + info.ci, ch.name + '　中ほど', ch.mid);
    if (info.no === D.STAGES_PER_CHAPTER) add('pre' + info.ci, ch.name + '　大詰め', ch.pre);
  }
  return out;
};
// 読み返し：進み具合に応じて読める場面
// 幕間：入手で一、最初の進化で二、最終の姿で三が読める。初めて読むたびにしおり100
K.INTER_REWARD = 100;
K.interOpen = (s, id) => { if (id.startsWith('ss_')) { const m = K.seaRec(s, id.slice(3)).m; return (m & 7 ? 1 : 0) + ((m & 7) === 7 ? 1 : 0) + (m & 8 ? 1 : 0); } const o = s.chars[id]; return !o || !D.INTER[id] ? 0 : 1 + (o.stage >= 1 ? 1 : 0) + (o.stage >= 2 ? 1 : 0); };
K.interRead = (s, id) => (s.inter && s.inter[id]) || 0;
K.interUnread = s => Object.keys(D.INTER).concat(D.SEASONS.map(x => 'ss_' + x.id)).reduce((n, id) => n + Math.max(0, K.interOpen(s, id) - K.interRead(s, id)), 0);
K.interMark = (s, id, part) => { s.inter = s.inter || {}; if ((s.inter[id] || 0) > part) return 0; s.inter[id] = part + 1; s.shiori += K.INTER_REWARD; return K.INTER_REWARD; };
K.library = (st, s = Object.assign({}, st, { cleared: K.reach(st) })) => D.CHAPTERS.map((ch, i) => {
  const base = i * D.STAGES_PER_CHAPTER, end = base + D.STAGES_PER_CHAPTER, list = [];
  const add = (ok, title, lines) => { if (ok && lines) list.push({ title, lines: [].concat(lines) }); };
  add(s.cleared > base || s.seen['ch' + i], 'はじまり', ch.intro);
  add(s.cleared >= base + 4, '中ほど', ch.mid);
  add(s.cleared >= end - 1, '大詰め', ch.pre);
  add(s.cleared >= end, '幕引き', ch.outro);
  D.PART_END.filter(p => p.at === end && s.cleared >= end).forEach(p => add(true, p.title, p.lines));
  return { name: ch.name, list };
}).filter(c => c.list.length);

// ---- 戦闘 ----
K.rwOpen = (s, r) => r.secret ? !!s.beaten[r.secret] : r.unlock <= K.reach(s);
K.maxRewrites = s => K.heroRank(s) >= 5 ? 3 : K.heroRank(s) >= 2 ? 2 : 1;
// 特別なボス：部の区切りの章の10話目と、裏の頁。数回に一度、全体への大技を出す
K.SIG_EVERY = 4; K.SIG_POWER = 0.45;
K.special = info => info.boss && info.no === D.STAGES_PER_CHAPTER && info.ch.sig ? D.SIGS[info.ch.sig] : info.boss && info.no === D.STAGES_PER_CHAPTER && info.ci % 5 === 4 ? D.SIGS[['part1', 'part2', 'final'][Math.floor(info.ci / 5)]] : null;
K.diffOpen = (s, n, d) => d === 0 || (d === 1 ? n <= s.cleared : d === 2 ? n <= s.hard : n <= s.vhard);
K.newBattle = (s, n, rnd = Math.random, diff = 0) => {
  const info = K.infoFor(s, n), m = D.DIFFS[diff].mult;
  if (diff) info.label = D.DIFFS[diff].name + '　' + info.label;
  const b = make(s, n, rnd, info, s.rev || diff ? K.enemyScaleFor(s, n) * m : 0); b.diff = diff; return b;
};
// 版に関係ない戦い（特別な頁・裏の頁・素材の頁）
// ---- 月例ミニ祭：毎月13〜15日、戦闘のインクと紙が1.5倍（D.MONTHLY は js/mo01.js） ----
K.MO_ON = true;
K.moFest = now => { const m = D.MONTHLY; if (!K.MO_ON || !m) return false; const d = new Date(now).getDate(); return d >= m.FEST.from && d <= m.FEST.to; };
K.plainBattle = (s, n, rnd = Math.random) => make(s, n, rnd, K.stageInfo(n), 0);
function make(s, n, rnd, info, scale) {
  const mods = K.partyMods(s);
  const vow = info.vowOk ? K.vowOf(s) : null, rw = vow && vow.id === 'norw' ? [] : s.rewrites.filter(id => { const r = D.REWRITES.find(x => x.id === id); return r && (!r.secret || K.rwOpen(s, r)); }).slice(0, K.maxRewrites(s));
  const units = [];
  const mo0 = K.moFest(Date.now()) ? D.MONTHLY.FEST.mult : 1;
  s.party.forEach((id, slot) => {
    if (!id) return;
    const c = D.charById(id), o = s.chars[id], t = K.stats(s, id);
    const w = K.worn(s, id), has = k => w && w.eff === k ? w.v : 0;
    units.push({ side: 0, slot, id, name: K.nameAt(id, o.stage, o.br, o.shu), attr: c.attr, race: c.race, role: c.role, ult: o.stage === 2 && o.br === 1 ? 'burst' : c.ult,
      ultName: K.ultName(s, id), ultLv: o.ult, stage: o.stage, br: o.br, aw: o.aw || 0, shu: o.shu || 0, lb: o.lb || 0, atk: t.atk * mods.atk, hp: t.hp * mods.hp, max: t.hp * mods.hp,
      cd: 0.4 + rnd() * 0.8, spd: (c.role === 'atk' ? 1.1 : 1.35) * (1 - has('speed')), gauge: Math.min(95, has('start')),
      regen: has('regen'), crit: has('crit'), ward: has('ward'), ultUp: has('ult'), bossUp: has('boss'), weakUp: has('weak'), gaugeUp: has('gauge'), loot: has('loot'), hold: false, charge: 0 });
  });
  // 仲間の特性：数値で済むものはここで反映し、戦いの中で働くものは step と hit が見る
  const T = new Set(units.map(u => D.CTRAIT[u.id])), all = f => units.forEach(f);
  units.forEach(u => { u.tr = D.CTRAIT[u.id]; u.dodge = 0; const k = D.SKILL[u.id]; if (k) { u.sk = k.t; u.skName = k.name; u.skp = K.skillPow(u.stage, u.shu, u.lb); u.skT = 0; u.skTick = 0; } });
  units.forEach(u => {
    if (u.tr === 'keen') u.crit += 0.15; if (u.tr === 'deduce') { u.crit += 0.25; u.weakUp += 0.2; } if (u.tr === 'weak') u.weakUp += 0.25;
    if (u.tr === 'boss') u.bossUp += 0.35; if (u.tr === 'big') u.bossUp += 0.5;
    if (u.tr === 'opener') u.gauge = Math.min(95, u.gauge + 40); if (u.tr === 'boot') u.gauge = 100;
    if (u.tr === 'rich') u.loot += 0.1; if (u.tr === 'mirage') u.dodge = 0.25;
    if (u.tr === 'might') u.atk *= 1.15; if (u.tr === 'tough') { u.hp *= 1.15; u.max = u.hp; } if (u.tr === 'swift') u.spd *= 0.88; if (u.tr === 'lucky') u.crit += 0.2;
    if (u.tr === 'inkw') u.ultUp += 0.45; if (u.tr === 'bind') { u.atk *= 1.08; u.ward = 1 - (1 - (u.ward || 0)) * 0.92; }
    if (u.tr === 'anchor') { u.hp *= 1.25; u.max = u.hp; } if (u.tr === 'draftx') { u.crit += 0.12; u.gauge = Math.min(95, u.gauge + 25); }
    if (u.tr === 'patch') { u.atk *= 1.06; u.crit += 0.1; u.dodge = 1 - (1 - u.dodge) * 0.92; } if (u.tr === 'typeset') { u.hp *= 1.05; u.max = u.hp; u.ward = 1 - (1 - (u.ward || 0)) * 0.88; }
    if (u.tr === 'spring') u.gaugeUp += 0.15; if (u.tr === 'bite') { u.weakUp += 0.2; u.loot += 0.1; }
    if (u.tr === 'charger') u.gaugeUp += 0.3; if (u.tr === 'echo') u.ultUp += 0.2; if (u.tr === 'taunt') u.ward = 1 - (1 - (u.ward || 0)) * 0.8;
  });
  // 前衛の攻撃役：攻撃が速く強くなる代わりに、敵の攻撃が集まる（前の2枠は敵が狙う確率80%）
  units.forEach(u => { if (u.role === 'atk' && u.slot < 2) { u.spd *= K.FRONT_SPD; u.atk *= K.FRONT_ATK; u.front = true; } });
  if (T.has('rain')) all(u => { u.regen += 0.01; }); if (T.has('fortune')) all(u => { u.crit += 0.1; u.loot += 0.2; });
  if (T.has('depart')) all(u => { u.spd *= 0.9; }); if (T.has('jest')) all(u => { u.dodge = 1 - (1 - u.dodge) * 0.85; });
  if (T.has('conduct')) all(u => { u.gaugeUp += 0.2; }); if (T.has('tune')) all(u => { u.gaugeUp += 0.1; });
  if (T.has('holy')) all(u => { u.atk *= 1.1; });
  // 祭り・月例の★3の特性（戦いの中で働くものは step と hit が見る）
  if (T.has('tanzaku')) all(u => { u.gauge = Math.min(95, u.gauge + 20); });
  if (T.has('bubble')) all(u => { u.bubble = 1; });
  if (T.has('dew')) all(u => { u.regen += 0.004; }); if (T.has('cheer')) all(u => { u.atk *= 1.06; });
  if (T.has('page')) all(u => { u.ward = 1 - (1 - (u.ward || 0)) * 0.92; });
  if (T.has('anchor')) all(u => { u.ward = 1 - (1 - (u.ward || 0)) * 0.96; }); if (T.has('route')) all(u => { u.spd *= 0.97; }); if (T.has('spring')) all(u => { u.regen += 0.003; });
  if (vow && vow.id === 'few') units.splice(3);
  if (vow && vow.id === 'brittle') units.forEach(u => { u.hp *= 0.6; u.max = u.hp; });
  if (rw.includes('rush')) units.forEach(u => { u.gauge = Math.max(u.gauge, 30); });
  const lab = K.shopLv(s, 'lab'), hr = K.heroRank(s), heroUse = hr >= 7 ? 2 : hr >= 6 ? 1 : 0;
  const b = { n, info, rw, units, mo: mo0 > 1 ? mo0 : undefined, enemies: [], wave: 0, heroUse, heroMax: heroUse, lab, noheal: !!(vow && vow.id === 'noheal') || undefined, slow: T.has('cloud') ? 0.85 : 1, calm: T.has('calm'), waves: info.boss ? 3 : 3, t: 0, over: 0, guard: 0, rally: 0, rallyPow: 0, curse: 0, haste: 0, rnd, special: K.special(info), scale };
  b.noLink = K.reach(s) < K.LINK_OPEN || undefined; b.noDoodle = K.reach(s) < K.DOODLE_OPEN || undefined;
  spawn(b);
  return b;
}
// ---- 特別な頁（属性・種族）。合う仲間が大幅に強くなる。報酬はしおり飾り ----
K.TIERS = [12, 20, 30, 40, 50, 60, 70, 80, 90, 100]; // 難しさ1〜10の目安になるステージ
K.TRIAL_BOOST = 3; K.TRIAL_MULT = 1; K.TRIAL_OPEN = { attr: 15, race: 25 };
K.trialOpen = (s, t) => K.reach(s) >= K.TRIAL_OPEN[t.kind];
K.trialMax = (s, id) => { const reach = K.TIERS.filter((n, i) => !i || K.reach(s) >= n).length; return Math.min(reach, (s.trial[id] || 0) + 1); };
K.trialName = t => t.kind === 'attr' ? D.ATTRS[t.key].name + 'の頁' : D.RACES[t.key].name + 'の頁';
K.boosted = (t, c) => (t.kind === 'attr' ? c.attr : c.race) === t.key;
K.trialPower = (s, t) => { const m = K.partyMods(s); return s.party.filter(Boolean).reduce((a, id) => { const x = K.stats(s, id); return a + (x.atk * m.atk * 6 + x.hp * m.hp) * (K.boosted(t, D.charById(id)) ? K.TRIAL_BOOST : 1); }, 0); };
K.trialRecommend = tier => K.recommend(K.TIERS[tier - 1]) * K.TRIAL_MULT;
K.trialCopies = tier => Math.ceil(tier / 2);
K.trialTraits = (s, t) => { const r = D.REWRITES.find(x => x.id === t.trait); return [r && r.unlock <= K.reach(s) ? t.trait : 'fast']; };
K.trialChapter = t => {
  const all = D.CHAPTERS.flatMap(c => c.enemies), base = D.CHAPTERS.find(c => c.id === t.bg);
  const pool = all.filter(e => t.kind === 'attr' ? e[1] === t.key : e[2] === D.RACES[t.key].strong);
  return { id: t.bg, name: K.trialName(t), enemies: pool.length >= 4 ? pool : base.enemies, boss: base.boss };
};
K.newTrial = (s, id, tier, rnd = Math.random) => {
  const t = K.charm(id), b = K.plainBattle(s, K.TIERS[tier - 1], rnd);
  b.info = { n: b.n, boss: true, traits: K.trialTraits(s, t), label: K.trialName(t) + ' ' + tier, no: 0, ch: K.trialChapter(t) };
  b.trial = { id, tier }; b.mult = K.TRIAL_MULT; b.wave = 0;
  b.units.forEach(u => { if (K.boosted(t, D.charById(u.id))) { u.atk *= K.TRIAL_BOOST; u.hp *= K.TRIAL_BOOST; u.max = u.hp; u.boost = true; } });
  b.special = null; spawn(b);
  return b;
};
// ---- 裏ボス ----
K.HID_FRAG = 2;
K.hidden = id => D.HIDDEN.find(h => h.id === id);
K.hiddenOpen = (s, h) => K.reach(s) >= h.clear && Object.keys(s.chars).length >= h.chars;
K.newHidden = (s, id, rnd = Math.random) => {
  const h = K.hidden(id), b = K.plainBattle(s, h.stage, rnd);
  b.info = { n: h.stage, boss: true, traits: h.traits, label: h.name, no: 0, ch: { id: h.bg, name: h.name, enemies: [], boss: [h.name, h.attr, h.race, 'human', h.img] } };
  b.hidden = id; b.waves = 1; b.wave = 0; b.special = D.SIGS[id];
  spawn(b);
  b.enemies.forEach(e => { e.hp *= h.mult; e.max *= h.mult; });
  return b;
};
function spawn(b) {
  b.wave++;
  const n = b.n, sc = b.scale || K.enemyScale(n), info = b.info;
  const isBoss = info.boss && b.wave === b.waves;
  const count = isBoss ? 1 : b.swarm ? 6 : Math.min(6, 2 + b.wave + (n > 5 ? 1 : 0));
  b.enemies = [];
  for (let i = 0; i < count; i++) {
    const e = isBoss ? info.ch.boss : info.ch.enemies[(n + i + b.wave) % info.ch.enemies.length];
    let hp = sc * (isBoss ? 50 : 14 / Math.sqrt(count / 3)), atk = sc * (isBoss ? 3 : 1.05 * 3 / count), cd = isBoss ? 1.6 : 2.2, taken = 1;
    const tr = info.traits, has = k => tr.includes(k), edit = k => b.rw.includes(k), P = x => Math.pow(x, 1 + (b.lab || 0) * 0.06);
    if (has('hard')) taken *= 0.5; if (edit('hard')) taken *= has('hard') ? P(2.4) : 1.15;
    if (has('fast')) cd *= 0.55; if (edit('fast')) cd *= has('fast') ? P(2.1) : 1.15;
    if (has('big')) hp *= 2; if (edit('big')) hp *= has('big') ? P(0.45) : 0.9;
    if (has('sharp')) atk *= 1.9; if (edit('sharp')) atk *= has('sharp') ? P(0.45) : 0.9;
    // 治る・群れる・痛い：改稿すると打ち消せる。合わない敵に使うと少しだけ弱らせる
    const regen = has('regen') && !edit('regen') ? 0.03 : 0, pack = has('pack') && !edit('pack') ? 0.15 : 0, thorn = has('thorn') && !edit('thorn') ? 0.04 : 0;
    if (edit('regen')) hp *= has('regen') ? P(0.85) : 0.95;
    if (edit('pack')) atk *= has('pack') ? P(0.85) : 0.95;
    if (edit('thorn')) taken *= has('thorn') ? P(1.2) : 1.05;
    // 改訂版の性質。覆われる：必殺以外の傷が半分。怒る：体力が半分を切ると強く速くなる
    const veil = has('veil') && !edit('veil') ? 0.5 : 0, rage = has('rage') && !edit('rage') ? 0.5 : 0;
    if (edit('veil')) taken *= has('veil') ? P(1.15) : 1.05;
    if (edit('rage')) atk *= has('rage') ? P(0.85) : 0.95;
    if (edit('blank')) hp *= 0.85;
    if (b.hpMul) hp *= b.hpMul;
    if (b.mult) { hp *= b.mult; atk *= b.mult; }
    if (b.fsx) { const m = isBoss ? b.fsx.boss : b.fsx.mook; hp *= m.hp; atk *= m.atk; }
    b.enemies.push({ side: 1, slot: i, name: e[0], attr: e[1], race: e[2], shape: e[3], img: e[4], boss: isBoss, hp, max: hp, atk, cd: 1 + b.rnd() * cd, spd: cd, taken, regen, pack, thorn, veil, rage, sig: isBoss && !!b.special, sigN: 0 });
  }
}
// 改稿の具体的な効き目（長押しで見せる）。m：性質が合うとき、x：合わないとき。道場の段階が高いほど合うときの効きがよくなる（enemy 生成の P と同じ式）
K.RW_FX = {
  fast: ['敵の行動の間隔', 2.1, 1.15, '（大きいほど遅い）'], hard: ['敵が受ける傷', 2.4, 1.15, ''], big: ['敵の体力', 0.45, 0.9, ''], sharp: ['敵の攻撃力', 0.45, 0.9, ''],
  regen: ['敵の体力', 0.85, 0.95, '／毎秒3%の回復も止まる'], pack: ['敵の攻撃力', 0.85, 0.95, '／仲間が多いほど強くなる効果も消える'], thorn: ['敵が受ける傷', 1.2, 1.05, '／反撃（攻撃の4%）も消える'],
  veil: ['敵が受ける傷', 1.15, 1.05, '／覆い（必殺以外の傷が半分）も消える'], rage: ['敵の攻撃力', 0.85, 0.95, '／追いつめられたときの強化も消える'],
};
K.rwEffect = (s, id, traits) => {
  const fx = K.RW_FX[id], lab = K.shopLv(s, 'lab'), P = x => Math.pow(x, 1 + lab * 0.06), r = n => (Math.round(n * 100) / 100).toString();
  if (id === 'hush') return { text: '特別な敵の大技の威力 ×0.5（どの敵にも効く）' };
  if (id === 'blank') return { text: '敵の体力 ×0.85（どの敵にも効く）' };
  if (id === 'rush') return { text: '開始時、味方の必殺が3割たまっている（どの敵にも効く）' };
  if (!fx) return { text: '' };
  const hit = `${fx[0]} ×${r(P(fx[1]))}${fx[3]}`, miss = `${fx[0]} ×${fx[2]}`;
  return { match: hit, miss, now: traits ? (traits.includes(id) ? 'match' : 'miss') : '' };
};
K.affinity = (a, d, reverse) => {
  let up = D.ATTRS[a.attr].strong.includes(d.attr), down = D.ATTRS[d.attr].strong.includes(a.attr);
  // 金と紫のように互いに強い組は、逆さでは互いに弱くなる
  if (reverse) [up, down] = up && down ? [false, true] : [down, up];
  return (up ? 1.5 : down ? 0.75 : 1) * (D.RACES[a.race].strong === d.race ? 1.3 : 1);
};
// タップの後押しは、連打しても1秒に効く回数まで
K.TAP_GAUGE = 2; K.TAP_PER_SEC = 1.5; K.TAP_STOCK = 5;
K.tapBattle = b => {
  const stock = Math.min(K.TAP_STOCK, (b.tapStock === undefined ? K.TAP_STOCK : b.tapStock) + (b.t - (b.tapT || 0)) * K.TAP_PER_SEC);
  b.tapT = b.t;
  if (stock < 1) { b.tapStock = stock; return false; }
  b.tapStock = stock - 1; b.units.forEach(u => { if (u.hp > 0) u.gauge = Math.min(100, u.gauge + K.TAP_GAUGE); });
  return true;
};
// 推奨戦力：この戦力を目安に挑むと勝ち目がある（表は tools/balance.js が作る）
K.recommend = n => D.REC && D.REC[n] || (n > K.MAIN_MAX && D.REC && D.REC[K.MAIN_MAX] ? D.REC[K.MAIN_MAX] * Math.pow(K.EPI_GROW, n - K.MAIN_MAX) : 0);
K.hiddenRecommend = id => D.REC_HIDDEN && D.REC_HIDDEN[id] || 0;
// 安全圏：適正（推奨の90%）・余裕（115%）まで、あと戦力いくつか
K.safeGap = (power, rec) => !rec ? null : { ok: Math.max(0, Math.ceil(rec * 0.9 - power)), easy: Math.max(0, Math.ceil(rec * 1.15 - power)), ratio: power / rec };
// 入手の経路（図鑑・人物帳に出す）
K.origin = id => { const c = D.charById(id); if (!c) return null;
  if (D.DESCENTS.some(e => e.avatar === id)) return { k: 'rew', t: '報酬専用', d: '降臨の報酬' };
  if (D.HIDDEN.some(h => h.ally === id)) return { k: 'rew', t: '報酬専用', d: '裏の頁の撃破' };
  if (D.FESTS.some(e => e.ally === id)) return { k: 'rew', t: '報酬専用', d: 'おまつりの報酬' };
  if (D.QUEST_ONLY.includes(id)) return { k: 'rew', t: '報酬専用', d: '頼まれごとの報酬' };
  if (D.SUN_ONLY.includes(id)) return { k: 'day', t: '曜日召喚', d: '曜日の召喚で出る' };
  if (D.SEASON_ONLY.includes(id)) return { k: 'lim', t: '季節限定', d: '季節の頁の報酬' };
  if (D.FEST_ONLY.includes(id)) return { k: 'lim', t: 'おまつり限定', d: 'おまつりの報酬' };
  if ((D.MO_ONLY || []).includes(id)) return { k: 'lim', t: '月例限定', d: '毎月13〜19日の月例召喚だけで出る' };
  const g = D.GACHAS.find(x => x.chars.includes(id)); if (g) return { k: 'lim', t: '限定', d: g.name + 'の召喚（交換所でも）' };
  return { k: 'nor', t: '通常', d: '召喚で出る' }; };
// 次の催しの予告（ホーム）
K.nextPreview = now => { const a = K.fesNext(now), b = K.seasonNext(now), c = [];
  if (a) c.push({ days: a.days, t: a.fes.name }); if (b) c.push({ days: b.days, t: b.sea.name });
  c.sort((x, y) => x.days - y.days); const x = c[0]; return x ? { days: x.days, t: x.t } : null; };
// ---- 交換ポイント：召喚するたびに貯まり、そのとき開いている召喚に含まれる仲間と交換できる ----
// 1回の平均は約10pt（10回で約100pt）。出た仲間の★が高いほど多い。たくさん引いても出なかった人のための救済
K.GP_GAIN = { 1: 8, 2: 15, 3: 40 };
K.GP_COST = { 1: 150, 2: 800, 3: 4000 }; K.GP_LIM = { 2: 9000, 3: 11000 }; // ★3より出にくい限定は高い
K.GP_RES = 100, K.GP_RES_HOURS = 4; // 100ptで、巡回4時間ぶんのインクか紙
K.gpList = (s, b) => { const ids = Object.keys(K.charRates(b)).filter(id => D.charById(id)), pk = b.lim ? b.picks : [];
  return ids.map(id => { const c = D.charById(id), lim = pk.includes(id), o = s.chars[id];
    return { id, rarity: c.rarity, lim, price: lim ? K.GP_LIM[b.tier] || K.GP_LIM[2] : K.GP_COST[c.rarity], owned: !!o, full: !!o && o.lb >= K.LB_MAX }; })
    .sort((a, c) => (c.lim - a.lim) || (c.rarity - a.rarity)); };
K.gpBuy = (s, b, id) => { const it = K.gpList(s, b).find(x => x.id === id); if (!it || it.full || (s.gp || 0) < it.price) return null;
  s.gp -= it.price; const r = K.giveChar(s, id); return [{ id, rarity: it.rarity, isNew: r.isNew, bonus: r.bonus, lb: r.lb }]; };
K.gpRes = (s, kind) => { if ((s.gp || 0) < K.GP_RES || !['ink', 'paper'].includes(kind)) return null;
  const r = K.idleRate(s), n = Math.floor(r[kind] * K.GP_RES_HOURS * 3600); s.gp -= K.GP_RES; s[kind] = K.num(s[kind] + n); return { kind, n }; };
// 1.1.2：育成の品。選んだ仲間のかけら、朱入れ墨。どちらも週ごとの回数つき（月曜はじまり）
K.GP_FRAG = 300; K.GP_FRAG_WEEK = 6; K.GP_SUMI = 500; K.GP_SUMI_N = 2; K.GP_SUMI_WEEK = 3;
K.gpWeek = (s, now) => { const w = K.weekKey(now); if (!s.gpw || s.gpw.w !== w) s.gpw = { w, fr: 0, su: 0 }; return s.gpw; };
K.gpFrag = (s, id, now) => { const w = K.gpWeek(s, now), o = s.chars[id]; if (!o || o.lb >= K.LB_MAX || w.fr >= K.GP_FRAG_WEEK || (s.gp || 0) < K.GP_FRAG) return null;
  s.gp -= K.GP_FRAG; w.fr++; return K.fragAdd(s, id, 1); };
K.gpSumi = (s, now) => { const w = K.gpWeek(s, now); if (w.su >= K.GP_SUMI_WEEK || (s.gp || 0) < K.GP_SUMI) return null; s.gp -= K.GP_SUMI; w.su++; s.sumi += K.GP_SUMI_N; return K.GP_SUMI_N; };
// ---- 交換所：ポイントで限定の仲間を指名して交換（まだ持っていない仲間だけ。期間内は約1万pt、期間外は3倍） ----
K.XCHG_OFF = 3; // 開催期間外は割増（ポイントで払う）
K.xchgList = (s, now) => { const out = [];
  D.GACHAS.forEach(g => { if (g.id === 'anniv' && !K.annivOn(now)) return; const on = !!K.seasonAt(now, g);
    g.chars.forEach(id => { if (!D.charById(id)) return; out.push({ id, g: g.id, gname: g.name, on, price: Math.round((K.GP_LIM[g.tier] || K.GP_LIM[2]) * (on ? 1 : K.XCHG_OFF)), owned: !!s.chars[id] }); }); });
  return out; };
K.xchg = (s, id, now) => { const it = K.xchgList(s, now).find(x => x.id === id); if (!it || it.owned || (s.gp || 0) < it.price) return null;
  s.gp -= it.price; const r = K.giveChar(s, id); return [{ id, rarity: D.charById(id).rarity, isNew: r.isNew, bonus: r.bonus, lb: r.lb }]; };
K.danger = (power, rec) => !rec ? 'ok' : power >= rec * 1.15 ? 'easy' : power >= rec * 0.9 ? 'ok' : 'hard';
const alive = l => l.filter(x => x.hp > 0);
K.DIGNITY_BOSS = 0.04; K.DIGNITY_MOB = 0.25;
function hit(b, a, d, mult, ev, ult) {
  const aff = K.affinity(a, d, b.reverse);
  // かわす（味方側）
  if (a.side === 1 && d.dodge && b.rnd() < d.dodge) { ev.push({ type: 'trait', unit: d, text: 'かわした！', id: d.tr }); return; }
  if (a.side === 1 && d.bubble) { d.bubble = 0; ev.push({ type: 'trait', unit: d, text: '虹の泡が弾けた', id: 'bubble' }); return; }
  const crit = b.rnd() < (a.side === 0 ? 0.15 + (a.crit || 0) : 0.05);
  let v = a.atk * mult * aff * (crit ? (a.tr === 'critx' ? 3.2 : 2.5) : 1) * (0.9 + b.rnd() * 0.2);
  if (a.side === 0) v *= d.taken * (b.rally > 0 ? 1 + b.rallyPow : 1) * (d.boss ? 1 + (a.bossUp || 0) : 1) * (aff > 1.2 ? 1 + (a.weakUp || 0) : 1);
  else v *= (b.guard > 0 ? 0.45 : 1) * (b.curse > 0 ? 0.65 : 1) * (1 - (d.ward || 0));
  if (a.side === 0) {
    const tr = a.tr;
    if (tr === 'swarm' && alive(b.enemies).length >= 3) v *= 1.3;
    if (tr === 'first' && d.hp >= d.max * 0.999) v *= 1.35;
    if (tr === 'last' && a.hp < a.max / 2) v *= 1.4;
    if (tr === 'spurt' && b.t > 30) v *= 1.3; if (tr === 'rush' && b.t < 10) v *= 1.25; if (tr === 'vigor' && a.hp >= a.max * 0.8) v *= 1.2;
    if (tr === 'solo' && alive(b.units).length <= 2) v *= 1.3; if (tr === 'tide') v *= 1 + Math.min(0.3, b.t * 0.01);
    if (tr === 'brave') v *= 1 + 0.25 * b.units.filter(x => x.hp <= 0).length;
    if (tr === 'climb') v *= 1 + 0.08 * (a.climb || 0);
    if (tr === 'chief') v *= 1 + 0.06 * (alive(b.units).length - 1);
    if (tr === 'shells') v *= 1 + Math.min(0.3, 0.1 * alive(b.units).filter(x => x !== a && x.attr === a.attr).length);
    if (tr === 'brocade') v *= 1 + Math.min(0.2, 0.04 * new Set(alive(b.units).map(x => x.attr)).size);
    if (b.t >= 45 && alive(b.units).some(x => x.tr === 'deadline')) v *= 1.35;
    if (alive(b.units).some(x => x.tr === 'seal')) { if (d.hp >= d.max * 0.999) d.mark = 1; if (d.mark) v *= 1.15; }
    if (tr === 'lone') { const n = alive(b.enemies).length; v *= n <= 1 ? 1.5 : n === 2 ? 1.2 : 1; }
  } else {
    if (d.tr === 'guard' && d.slot < 2) v *= 0.85;
    if (b.t < 15 && alive(b.units).some(u => u.tr === 'alt')) v *= 0.8;
    if (d.tr === 'unfall' && d.hp <= d.max * 0.3) v *= 0.65;
    if (alive(b.enemies).length === 1 && alive(b.units).some(u => u.tr === 'newyear')) v *= 0.85;
    if (alive(b.units).some(u => u.tr === 'prop') && alive(b.units).sort((x, y) => x.hp - y.hp)[0] === d) v *= 0.75;
  }
  if (a.side === 0 && d.veil && !ult && a.tr !== 'pierce') v *= 1 - d.veil;
  if (a.side === 1 && a.rage && a.hp < a.max / 2) v *= 1 + a.rage * (b.calm ? 0.5 : 1);
  if (a.side === 1 && a.pack) v *= 1 + a.pack * (alive(b.enemies).length - 1);
  // 威厳：敵は一撃で倒れすぎない。ボスは最大体力の4%、ふつうの敵は25%まで
  let capped = false;
  if (a.side === 0) { const lim = d.max * (d.boss ? K.DIGNITY_BOSS : K.DIGNITY_MOB); if (v > lim) { v = lim; capped = true; } }
  d.hp -= v;
  ev.push({ type: 'hit', from: a, to: d, v, crit, aff, ult, hp: d.hp, capped }); // hp はこの一撃の直後の体力（画面の反映に使う）
  // 痛い敵：反撃（味方の最大体力の一定割合まで。反撃では倒れない）
  if (a.side === 0 && a.tr === 'drain' && !b.noheal && a.hp > 0) a.hp = Math.min(a.max, a.hp + v * 0.05);
  if (a.side === 0 && a.tr === 'cut') d.regen = 0;
  if (a.side === 0 && crit && a.tr === 'karuta') { a.gauge = Math.min(100, a.gauge + 15); ev.push({ type: 'trait', unit: a, text: '取り札！', id: 'karuta' }); }
  if (a.side === 1 && d.tr === 'thunder' && d.hp > 0) { const r = v * 0.1; alive(b.enemies).forEach(e => { e.hp = Math.max(1, e.hp - r); }); ev.push({ type: 'trait', unit: d, text: '雷雲', id: 'thunder' }); }
  if (a.side === 0 && d.hp <= 0 && !b.noheal && alive(b.units).some(u => u.tr === 'bless')) alive(b.units).forEach(u => { u.hp = Math.min(u.max, u.hp + u.max * 0.02); });
  if (a.side === 0 && a.tr === 'climb' && d.hp <= 0 && (a.climb || 0) < 5) { a.climb = (a.climb || 0) + 1; ev.push({ type: 'trait', unit: a, text: '滝のぼり+' + a.climb, id: 'climb' }); }
  if (a.side === 0 && a.tr === 'daze' && !ult && d.hp > 0 && b.rnd() < 0.15) d.cd += 0.8;
  if (a.side === 0 && a.tr === 'glutton' && d.hp <= 0 && !b.noheal && a.hp > 0) a.hp = Math.min(a.max, a.hp + a.max * 0.1);
  if (a.side === 1 && d.tr === 'thorny' && a.hp > 1) a.hp = Math.max(1, a.hp - Math.min(v * 0.3, a.max * 0.03));
  if (a.side === 0 && a.tr === 'frost' && !ult) d.cd += 0.35;
  if (d.side === 0 && d.hp <= 0 && d.tr !== 'revive' && alive(b.units).some(u => u.tr === 'sash') && !d.sashed) { d.sashed = 1; alive(b.units).forEach(u => { u.gauge = Math.min(100, u.gauge + 30); }); ev.push({ type: 'trait', unit: alive(b.units).find(u => u.tr === 'sash'), text: '襷を渡す', id: 'sash' }); }
  if (d.side === 0 && d.hp <= 0 && !d.revived && (d.tr === 'revive' || d.tr === 'name' || d.tr === 'grit')) { d.revived = true; d.hp = d.max * (d.tr === 'name' ? 0.5 : d.tr === 'grit' ? 0.2 : 0.3); ev.push({ type: 'trait', unit: d, text: d.tr === 'name' ? '名を呼ばれ、立ち上がる' : d.tr === 'grit' ? '不屈の意地！' : 'しぶとく立ち上がる', id: d.tr, big: true }); }
  if (d.thorn && a.side === 0 && a.tr !== 'nothorn') a.hp = Math.max(1, a.hp - Math.min(v * d.thorn, a.max * d.thorn));
}
K.__hit = hit; // 試験用
function target(b, side, who) {
  if (side === 0) { const l = alive(b.enemies); if (who && who.tr === 'hunt' && l.length) return l.slice().sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; return l[Math.floor(b.rnd() * l.length)]; }
  const l = alive(b.units), front = l.filter(u => u.slot < 2), tn = l.filter(u => u.tr === 'taunt');
  if (tn.length && b.rnd() < 0.5) return tn[Math.floor(b.rnd() * tn.length)];
  const pool = front.length && b.rnd() < 0.8 ? front : l;
  return pool[Math.floor(b.rnd() * pool.length)];
}
// ため撃ち：長押しの間は必殺を出さず、満タンから CHARGE_TIME でためきる（威力は最大 1+CHARGE_UP 倍）
K.CHARGE_TIME = 2.5; K.CHARGE_UP = 0.8;
K.hold = (b, slot, on) => { const u = b.units.find(x => x.slot === slot); if (u) u.hold = !!on && u.hp > 0; return u; };
// ★3の攻撃役は必殺を1.15倍（支援・蘇生役との差を縮める調整）
K.ultBoost = u => { const c = D.charById(u.id); return c && c.rarity === 3 && c.role === 'atk' ? 1.15 : 1; };
function useUlt(b, u, ev) {
  u.gauge = 0; const charge = u.charge || 0; u.charge = 0;
  const p = (1 + (Math.min(u.ultLv, 10) - 1) * 0.12 + Math.max(0, u.ultLv - 10) * 0.05 + u.stage * 0.25) * (1 + (u.ultUp || 0)) * (1 + K.CHARGE_UP * charge) * K.ultBoost(u);
  ev.push({ type: 'ult', from: u, name: u.ultName, charge });
  if (u.ult === 'burst') { const l = alive(b.enemies).sort((x, y) => y.hp - x.hp); if (l[0]) hit(b, u, l[0], 9 * p, ev, true); }
  if (u.ult === 'nova') alive(b.enemies).forEach(e => hit(b, u, e, 3.6 * p, ev, true));
  if (u.ult === 'heal' && !b.noheal) alive(b.units).forEach(a => { const v = Math.min(a.max - a.hp, u.atk * 7 * p); a.hp += v; ev.push({ type: 'heal', to: a, v }); });
  if (u.ult === 'guard') { b.guard = 4 + p; if (!b.noheal) alive(b.units).forEach(a => { a.hp = Math.min(a.max, a.hp + a.max * 0.08); }); alive(b.enemies).forEach(e => hit(b, u, e, 1.5 * p, ev, true)); }
  const foes = () => alive(b.enemies), team = () => alive(b.units);
  if (u.ult === 'multi') for (let i = 0; i < 5; i++) { const l = foes(); if (!l.length) break; hit(b, u, l[Math.floor(b.rnd() * l.length)], 2 * p, ev, true); }
  if (u.ult === 'execute') { const l = foes().sort((x, y) => x.hp / x.max - y.hp / y.max); if (l[0]) hit(b, u, l[0], 8 * p * (l[0].hp < l[0].max / 2 ? 1.8 : 1), ev, true); }
  if (u.ult === 'drain') { const l = foes().sort((x, y) => y.hp - x.hp); if (l[0]) { hit(b, u, l[0], 7 * p, ev, true); const got = ev[ev.length - 1].v || 0; if (!b.noheal) team().forEach(a => { const v = Math.min(a.max - a.hp, got * 0.35); if (v > 0) { a.hp += v; ev.push({ type: 'heal', to: a, v }); } }); } }
  if (u.ult === 'freeze') foes().forEach(e => { hit(b, u, e, 2.6 * p, ev, true); if (e.hp > 0) e.cd += 3.5; });
  if (u.ult === 'curse') { b.curse = 7 + p * 2; foes().forEach(e => hit(b, u, e, 2.4 * p, ev, true)); }
  if (u.ult === 'charge') { foes().forEach(e => hit(b, u, e, 2.2 * p, ev, true)); team().forEach(a => { if (a !== u) a.gauge = Math.min(100, a.gauge + 45); }); }
  if (u.ult === 'haste') { b.haste = 6; foes().forEach(e => hit(b, u, e, 2.2 * p, ev, true)); }
  if (u.ult === 'revive' && !b.noheal) {
    const dead = b.units.filter(a => a.hp <= 0);
    dead.forEach(a => { a.hp = a.max * 0.3; a.cd = 0.8; ev.push({ type: 'trait', unit: a, text: '復活！', id: 'revive', big: true }); });
    team().forEach(a => { const v = Math.min(a.max - a.hp, u.atk * 4 * p); if (v > 0) { a.hp += v; ev.push({ type: 'heal', to: a, v }); } });
  }
  if (u.ult === 'rally') { b.rally = 6; b.rallyPow = 0.4 * p; alive(b.enemies).forEach(e => hit(b, u, e, 1.5 * p, ev, true)); }
  link(b, u, ev, p);
}
// ---- 友情スキル：仲間ひとりひとりの小技（data は skill.js）。条件を満たすと自動で出る。強さは進化と朱入れで上がる ----
K.SK_TYPES = D.SK_TYPES;
K.skillLb = lb => Math.max(0, (lb || 0) - 5) * 0.04; // 限界突破の6段目から（上限が5のあいだは0）
K.skillPow = (stage, shu, lb) => 1 + 0.25 * (stage || 0) + (shu ? 0.5 : 0) + K.skillLb(lb);
K.skillOf = id => { const k = D.SKILL[id]; return k && { id: k.t, name: k.name, label: D.SK_TYPES[k.t].label, desc: D.SK_TYPES[k.t].desc }; };
// 発動：名前を出し、効果の出来事に印（sk）を付ける。印の付いた出来事は、さらなる発動のきっかけにならない
function skFire(b, u, ev, fn) {
  if (u.hp <= 0 || b.noSk) return false;
  ev.push({ type: 'skill', unit: u, name: u.skName });
  const at = ev.length; fn(); for (let i = at; i < ev.length; i++) ev[i].sk = true;
  b.skills = (b.skills || 0) + 1; return true;
}
const skReady = (b, u, t) => u.sk === t && u.hp > 0 && b.t >= u.skT;
const skCool = (b, u) => { u.skT = b.t + (D.SK_TYPES[u.sk].cd || 0); };
function skHeal(b, ev, a, ratio) { if (b.noheal || a.hp <= 0) return; const v = Math.min(a.max - a.hp, a.max * ratio); if (v > 1) { a.hp += v; ev.push({ type: 'heal', to: a, v }); } }
function skHit(b, u, ev, t, m) { if (t && t.hp > 0) hit(b, u, t, m, ev, false); }
function skillWave(b, ev) {
  for (const u of alive(b.units)) {
    if (!u.sk || D.SK_TYPES[u.sk].trig !== 'wave') continue;
    const p = u.skp;
    if (u.sk === 'sho') skFire(b, u, ev, () => skHit(b, u, ev, alive(b.enemies).sort((x, y) => y.hp - x.hp)[0], 1.2 * p));
    if (u.sk === 'tate') skFire(b, u, ev, () => { b.guard = Math.max(b.guard, 2.5 * p); });
    if (u.sk === 'ino' && !b.noheal) skFire(b, u, ev, () => alive(b.units).forEach(a => skHeal(b, ev, a, 0.05 * p)));
    if (u.sk === 'gou') skFire(b, u, ev, () => alive(b.units).forEach(a => { a.gauge = Math.min(100, a.gauge + 12 * p); }));
  }
}
function skillTick(b, u, ev) {
  if (u.hp <= 0 || !alive(b.enemies).length) return; const p = u.skp;
  if (u.sk === 'ame') skFire(b, u, ev, () => { const l = alive(b.enemies); skHit(b, u, ev, l[Math.floor(b.rnd() * l.length)], 0.5 * p); });
  if (u.sk === 'shi' && !b.noheal) { const low = alive(b.units).sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; if (low && low.hp < low.max * 0.95) skFire(b, u, ev, () => skHeal(b, ev, low, 0.07 * p)); }
  if (u.sk === 'kus') skFire(b, u, ev, () => { u.gauge = Math.min(100, u.gauge + 8 * p); });
}
// 出来事を見て、きっかけに合うスキルを出す（スキル自身の出来事は見ない）
function skillScan(b, ev, n) {
  if (b.noSk) return;
  for (const u of b.units) if (u.hp > 0) u.fell = false;
  for (let i = 0; i < n; i++) {
    const e = ev[i]; if (e.sk) continue;
    const team = alive(b.units);
    if (e.type === 'ult') {
      for (const u of team) {
        if (u === e.from) continue;
        if (skReady(b, u, 'goh') && alive(b.enemies).length) { skCool(b, u); skFire(b, u, ev, () => { const l = alive(b.enemies); skHit(b, u, ev, l[Math.floor(b.rnd() * l.length)], 0.7 * u.skp); }); }
        if (skReady(b, u, 'koe')) { skCool(b, u); skFire(b, u, ev, () => team.forEach(a => { if (a !== u) a.gauge = Math.min(100, a.gauge + 8 * u.skp); })); }
      }
    } else if (e.type === 'hit') {
      const f = e.from, d = e.to;
      if (f.side === 0 && d.side === 1) {
        if (e.hp <= 0 && skReady(b, f, 'kari')) skFire(b, f, ev, () => { f.gauge = Math.min(100, f.gauge + 15 * f.skp); });
        if (e.crit && skReady(b, f, 'saie')) { const o = alive(b.enemies).filter(x => x !== d); if (o.length) { skCool(b, f); skFire(b, f, ev, () => skHit(b, f, ev, o[Math.floor(b.rnd() * o.length)], 0.6 * f.skp)); } }
      }
      if (f.side === 1 && d.side === 0) {
        if (d.hp > 0 && skReady(b, d, 'han') && f.hp > 0) { skCool(b, d); skFire(b, d, ev, () => skHit(b, d, ev, f, 0.6 * d.skp)); }
        if (d.hp > 0 && e.hp < d.max * 0.35) {
          if (d.sk === 'fum' && !d.skUsed) { d.skUsed = 1; skFire(b, d, ev, () => skHeal(b, ev, d, 0.25 * d.skp)); }
          const g = team.find(u => u !== d && u.sk === 'kab' && !u.skUsed && !b.noheal);
          if (g) { g.skUsed = 1; skFire(b, g, ev, () => skHeal(b, ev, d, 0.18 * g.skp)); }
        }
        if (d.hp <= 0 && !d.fell) {
          d.fell = true;
          for (const u of team) {
            if (skReady(b, u, 'iji') && alive(b.enemies).length) { skCool(b, u); skFire(b, u, ev, () => alive(b.enemies).forEach(x => skHit(b, u, ev, x, 0.7 * u.skp))); }
            if (u.sk === 'mod' && !u.skUsed && !b.noheal) { u.skUsed = 1; skFire(b, u, ev, () => { d.hp = d.max * Math.min(0.35, 0.2 * u.skp); d.cd = 0.8; d.fell = false; ev.push({ type: 'trait', unit: d, text: '呼び戻し！', id: 'revive', big: true }); }); break; }
          }
        }
      }
    }
  }
}
// ---- 次の目標：いまの状態から、いちばん近い目標を1つだけ選ぶ（新しい仕組みではなく、既存の情報の見せ方） ----
K.nextGoal = (s, now = Date.now()) => {
  const g = (t, to) => ({ t, to }), r = K.reach(s), ids = Object.keys(s.chars);
  if (K.loginReady(s, now) && s.hero && s.hero.name) return g('ログインボーナスを受け取れます', 'login');
  if (!s.cleared && !s.rev) return g('最初の戦いに出てみましょう（出撃する）', 'battle');
  if (K.questReady(s)) return g('頼まれごとの報酬が受け取れます', 'quest');
  if (K.achReady(s)) return g('実績の報酬が受け取れます', 'ach');
  if (K.introReady(s, now)) return g('「はじめの七日」の報酬が受け取れます', 'login');
  if (K.launchReady(s, now)) return g('配信記念の報酬が受け取れます', 'login');
  if (K.freeReady(s, now) && r < 30) return g('今日の無料召喚が引けます', 'summon');
  const ev = ids.find(id => K.canEvolve(s, id));
  if (ev) return g('「' + K.dispName(s, ev) + '」を進化できます', 'team');
  const pw = K.power(s), rc = K.recommend(Math.min(K.MAX_STAGE, r + 1));
  if (r < 30 && pw < rc) return g('戦力をあと' + Math.ceil(rc - pw) + '上げると、次のステージが適正になります', 'team');
  const ul = [[D.SHOP_OPEN, '余白堂'], [K.MAT_OPEN, '曜日の頁'], [K.EV_OPEN, '週替わり'], [K.TRIAL_OPEN.attr, '特別な頁'], [K.SWARM_OPEN, '群れの頁'], [K.DS[0].unlock, '降臨']].filter(x => x[0] > r).sort((a, b) => a[0] - b[0]);
  if (ul.length && ul[0][0] - r <= 6) return g('あと' + (ul[0][0] - r) + 'ステージ読むと「' + ul[0][1] + '」が開きます', 'battle');
  if (s.pity >= K.PITY - 20 && s.shiori >= K.PULL_COST) return g('★3の確定まであと' + (K.PITY - s.pity) + '回です', 'summon');
  if (K.evReady(s, now)) return g('今週の週替わりに挑めます', 'event');
  if (K.fsReady(s, now)) return g('祭りが開かれています', 'fest');
  if (K.ssReady(s, now)) return g('季節の頁に挑めます', 'season');
  if (K.dsReady(s, now)) return g('降臨に挑めます', 'descent');
  const near = K.achList(s).filter(x => !x.got && !x.done && x.have / x.goal >= 0.5).sort((x, y) => y.have / y.goal - x.have / x.goal)[0];
  if (near && r >= 30) return g('実績「' + near.name + '」まで あと' + (near.goal - near.have), 'ach');
  const aw = ids.find(id => K.canAwaken(s, id));
  if (aw) return g('「' + K.dispName(s, aw) + '」を覚醒できます', 'team');
  const sh = ids.find(id => K.canShu(s, id));
  if (sh) return g('「' + K.dispName(s, sh) + '」に朱入れができます', 'team');
  if (K.canRevise(s) && !(s.rev >= 2)) return g('第' + (s.rev + 2) + '版を始められます', 'profile');
  if (ul.length) return g('あと' + (ul[0][0] - r) + 'ステージ読むと「' + ul[0][1] + '」が開きます', 'battle');
  if (r < K.MAX_STAGE) return g('次のステージへ：' + K.stageInfo(Math.min(K.MAX_STAGE, r + 1)).label, 'battle');
  if (K.towerOpen(s)) return g('果てなき書庫に挑もう（最高 ' + (s.tower || 0) + '階）', 'tower');
  return g('図鑑を埋めよう（' + ids.length + '/' + D.CHARS.length + '）', 'zukan');
};
// 出撃前の一言：いまの編成で、戦闘中に何が起きやすいかを1行で
K.partyHint = s => {
  const m = s.party.filter(Boolean).map(id => D.charById(id)); if (!m.length) return '';
  if (K.reach(s) < K.LINK_OPEN) return '紅→翠→蒼→紅の順に強い。敵に強い属性を前に出そう';
  const cnt = (k, v) => m.filter(c => c[k] === v).length, A = Object.keys(D.ATTRS), R = Object.keys(D.RACES);
  const ba = A.map(a => [cnt('attr', a), D.ATTRS[a].name]).sort((x, y) => y[0] - x[0])[0], br = R.map(r => [cnt('race', r), D.RACES[r].name]).sort((x, y) => y[0] - x[0])[0];
  const best = Math.max(ba[0], br[0]);
  if (best >= 3) return best === ba[0] ? `同じ${ba[1]}属性が${ba[0]}体。連筆がつながって、大団円まで狙える` : `同じ種族「${br[1]}」が${br[0]}体。連筆がつながって、大団円まで狙える`;
  if (best === 2) return '同じ属性か種族をあと1体そろえると、連筆が伸びます';
  return '縁（同属性・同種族）の仲間が少なく、連筆が出にくい編成です';
};
// ---- 合いの手（連筆）：必殺のあと、縁のある仲間が順に筆をつないで追撃する ----
// 縁＝同じ属性か、同じ種族（両方なら強い縁）。つながるほど威力が増し、3人以上つながると最後に全体へ「大団円」
K.LINK_MAX = 4; K.LINK_OPEN = 12; K.DOODLE_OPEN = 25; // 序盤は戦いを見やすく、段階的に解放する
K.linkW = (a, c) => (a.attr === c.attr ? 1 : 0) + (a.race === c.race ? 1 : 0);
function link(b, u, ev, p) {
  if (b.noLink || !alive(b.enemies).length) return;
  let cur = u, n = 0; const used = new Set([u]);
  while (n < K.LINK_MAX) {
    const nx = alive(b.units).filter(x => !used.has(x) && K.linkW(cur, x) > 0).sort((x, y) => K.linkW(cur, y) - K.linkW(cur, x) || x.slot - y.slot)[0];
    const foes = alive(b.enemies); if (!nx || !foes.length) break;
    n++; used.add(nx);
    const w = K.linkW(cur, nx), t = foes[Math.floor(b.rnd() * foes.length)], at = ev.length;
    hit(b, nx, t, (0.55 + 0.15 * n + (w > 1 ? 0.25 : 0)) * (1 + (u.ultUp || 0) * 0.5), ev, false);
    if (ev[at]) { ev[at].link = n; ev[at].prev = cur; ev[at].w = w; }
    nx.gauge = Math.min(100, nx.gauge + 5 * w); cur = nx;
  }
  b.links = (b.links || 0) + n; b.linkBest = Math.max(b.linkBest || 0, n);
  if (n >= 3) {
    const at = ev.length; ev.push({ type: 'linkEnd', n, from: cur });
    alive(b.enemies).forEach(e => { const k = ev.length; hit(b, cur, e, 0.9 + 0.35 * (n - 2), ev, true); if (ev[k]) ev[k].link = n + 1; });
    b.finale = (b.finale || 0) + 1;
  }
}
// ---- 余白の落書き：戦闘中に画面をなぞると、墨を使って小さな技が出る（墨は時間でたまる） ----
K.INK_MAX = 3; K.INK_TIME = 7;
K.DOODLES = { line: ['一文字', '横になぞる', '敵全体を斬る'], tate: ['縦書き', '縦になぞる', '一番大きな敵に重い一撃'], en: ['円相', '丸く囲む', '味方を回復し、必殺をためる'] };
// なぞった線の形：円（ほぼ閉じた輪）／横線／縦線。それ以外（短い・ぐにゃぐにゃ）は null
K.doodleKind = pts => {
  if (!pts || pts.length < 3) return null;
  let L = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (i) L += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); }
  const w = x1 - x0, h = y1 - y0, d = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  if (L < 90) return null;
  if (d < L * 0.3 && w > 45 && h > 45 && w / h > 0.4 && w / h < 2.5) return 'en';
  if (d / L < 0.6) return null;
  if (w >= h * 2.2 && w > 100) return 'line';
  if (h >= w * 2.2 && h > 80) return 'tate';
  return null;
};
K.inkOf = b => b.ink === undefined ? 2 : b.ink;
K.doodle = (b, kind) => {
  if (b.over || b.noDoodle || !K.DOODLES[kind] || K.inkOf(b) < 1) return null;
  const team = alive(b.units), foes = alive(b.enemies); if (!team.length || !foes.length) return null;
  b.ink = K.inkOf(b) - 1; b.doodles = (b.doodles || 0) + 1;
  const ev = [{ type: 'doodle', kind }], src = team.slice().sort((x, y) => y.atk - x.atk)[0];
  if (kind === 'line') foes.forEach(e => hit(b, src, e, 1.6, ev, true));
  if (kind === 'tate') hit(b, src, foes.slice().sort((x, y) => y.hp - x.hp)[0], 6, ev, true);
  if (kind === 'en') { b.guard = Math.max(b.guard || 0, 3); team.forEach(a => { a.gauge = Math.min(100, a.gauge + 15); if (!b.noheal) { const v = Math.min(a.max - a.hp, a.max * 0.1); if (v > 0) { a.hp += v; ev.push({ type: 'heal', to: a, v }); } } }); }
  ev.forEach(e => { if (e.type === 'hit') e.doodle = true; });
  return ev;
};
// 主人公の// 主人公の「書き換え」：敵の動きを4秒止め、味方を3割回復し、必殺をためる（戦闘中に1〜2回）
K.heroAct = b => {
  if (b.over || !(b.heroUse > 0)) return null;
  b.heroUse--; const ev = [{ type: 'hero', left: b.heroUse }];
  alive(b.enemies).forEach(e => { e.cd += 4; });
  alive(b.units).forEach(u => {
    u.gauge = Math.min(100, u.gauge + 30);
    if (!b.noheal) { const v = Math.min(u.max - u.hp, u.max * 0.3); if (v > 0) { u.hp += v; ev.push({ type: 'heal', to: u, v }); } }
  });
  return ev;
};
K.step = (b, dt) => {
  const ev = [];
  if (b.over) return ev;
  b.t += dt; b.guard -= dt; b.rally -= dt; b.curse -= dt; b.haste -= dt;
  b.ink = Math.min(K.INK_MAX, K.inkOf(b) + dt / K.INK_TIME);
  if (!b.skInit) { b.skInit = 1; skillWave(b, ev); }
  const L = alive(b.units);
  if (L.some(x => x.tr === 'flip') && (b.flipT = (b.flipT || 0) + dt) >= 30) { b.flipT = 0; L.forEach(u => { u.gauge = Math.min(100, u.gauge + 30); }); ev.push({ type: 'trait', unit: L.find(x => x.tr === 'flip'), text: 'めくり', id: 'flip' }); }
  for (const u of b.units) {
    if (u.hp <= 0) continue;
    u.gauge = Math.min(100, u.gauge + dt * 9 * (1 + (u.gaugeUp || 0)) * (b.gaugeRate || 1));
    if (u.regen && !b.noheal) u.hp = Math.min(u.max, u.hp + u.max * u.regen * dt);
    if (u.sk && K.SK_TYPES[u.sk].every && (u.skTick += dt) >= K.SK_TYPES[u.sk].every) { u.skTick = 0; skillTick(b, u, ev); }
    if (u.hold && u.gauge >= 100) u.charge = Math.min(1, (u.charge || 0) + dt / K.CHARGE_TIME);
    u.cd -= dt * (b.haste > 0 ? 1.5 : 1) * (1 + (b.t < 10 && L.some(x => x.tr === 'breeze') ? 0.1 : 0) + (alive(b.enemies).length >= 3 && L.some(x => x.tr === 'ford') ? 0.08 : 0));
    if (!alive(b.enemies).length) break;
    if (u.gauge >= 100 && !u.hold) useUlt(b, u, ev);
    else if (u.cd <= 0) {
      u.cd = u.spd; u.gauge = Math.min(100, u.gauge + 6 * (b.gaugeRate || 1));
      if (u.role === 'heal' && !b.noheal) {
        const low = alive(b.units).sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
        if (low && low.hp < low.max * 0.9) { const v = Math.min(low.max - low.hp, u.atk * 2.2 * (u.tr === 'healup' ? 1.3 : 1) * (u.tr === 'decoct' && low.hp < low.max * 0.5 ? 1.5 : 1)); low.hp += v; ev.push({ type: 'heal', from: u, to: low, v }); continue; }
      }
      const t = target(b, 0, u); if (t) { hit(b, u, t, 1, ev); if (u.tr === 'splash') { const o = alive(b.enemies).filter(x => x !== t); if (o.length) hit(b, u, o[Math.floor(b.rnd() * o.length)], 0.3, ev); } if ((u.tr === 'chain' && b.rnd() < 0.2 || u.tr === 'dance' && b.rnd() < 0.35) && t.hp > 0) { hit(b, u, t, 1, ev); ev.push({ type: 'trait', unit: u, text: '連撃！', id: u.tr }); } }
    }
  }
  for (const e of b.enemies) {
    if (e.hp <= 0) continue;
    if (e.regen) e.hp = Math.min(e.max, e.hp + e.max * e.regen * dt);
    e.cd -= dt * (e.rage && e.hp < e.max / 2 ? 1 + e.rage : 1) * (b.slow || 1);
    if (e.cd <= 0 && alive(b.units).length) {
      e.cd = e.spd;
      if (e.sig && ++e.sigN % K.SIG_EVERY === 0) {
        ev.push({ type: 'sig', from: e, name: b.special.name });
        alive(b.units).forEach(u => { hit(b, e, u, K.SIG_POWER * (b.rw.includes('hush') ? 0.5 : 1) * (alive(b.units).some(x => x.tr === 'exorc') ? 0.8 : 1), ev); ev[ev.length - 1].sig = true; });
      } else hit(b, e, target(b, 1), 1, ev);
    }
  }
  // 怒った瞬間を画面に知らせる
  for (const e of b.enemies) if (e.rage && !e.raged && e.hp > 0 && e.hp < e.max / 2) { e.raged = true; ev.push({ type: 'rage', from: e }); }
  skillScan(b, ev, ev.length);
  if (!alive(b.units).length) b.over = -1;
  else if (!alive(b.enemies).length) {
    if (b.wave >= b.waves) b.over = 1; else { spawn(b); ev.push({ type: 'wave' }); skillWave(b, ev); }
  } else if (b.t > (b.limit || 90)) b.over = -1;
  if (b.over) ev.push({ type: 'end', win: b.over === 1 });
  return ev;
};
// ---- 群れの頁：小さな敵を30体なぎ倒す。倒すほど速くなる記録つき ----
K.SWARM_OPEN = 20; K.SWARM_WAVES = 5;
K.swarmOpen = s => K.reach(s) >= K.SWARM_OPEN;
K.swarmMax = s => Math.min(K.TIERS.filter((n, i) => !i || K.reach(s) >= n).length, (s.swarm.cleared || 0) + 1);
K.swarmRecommend = tier => K.recommend(K.TIERS[tier - 1]) * 0.9;
K.newSwarm = (s, tier, rnd = Math.random) => {
  const b = K.plainBattle(s, K.TIERS[tier - 1], rnd), all = D.CHAPTERS.flatMap(c => c.enemies), ch = D.CHAPTERS[Math.min(D.CHAPTERS.length - 1, Math.floor((K.TIERS[tier - 1] - 1) / 10))];
  b.info = { n: b.n, boss: false, traits: [], label: '群れの頁 ' + tier, no: 0, ch: { id: ch.id, name: '群れの頁', enemies: ch.enemies.concat(all.filter((e, i) => i % 7 === tier % 7).slice(0, 2)), boss: ch.boss } };
  b.swarm = tier; b.waves = K.SWARM_WAVES; b.wave = 0; b.hpMul = 0.65 * (tier === 2 ? 1.3 : tier === 1 ? 0.8 : 1); b.special = null; b.kills = 0;
  spawn(b);
  return b;
};
// ---- 果てなき書庫：終わりのない階。敵は1階ごとに強くなり続ける ----
K.TOWER_GROW = 1.08; K.TOWER_BASE = 0.45;
K.towerOpen = s => K.reach(s) >= K.MAIN_MAX;
K.towerCond = n => {
  const x = D.TOWER_CONDS[Math.floor((n - 1) / 10) % D.TOWER_CONDS.length];
  if (x.id !== 'color') return x;
  const attr = Object.keys(D.ATTRS)[Math.floor((n - 1) / 80) % 5];
  return Object.assign({}, x, { attr, text: D.ATTRS[attr].name + x.text });
};
K.towerScale = n => K.enemyScale(K.MAIN_MAX - (n % 5 === 0 ? 0 : 1)) * K.TOWER_BASE * Math.pow(K.TOWER_GROW, n - 1) * K.towerCond(n).k * (n % 5 === 0 ? K.TOWER_BOSS : 1);
K.TOWER_BOSS = 0.6;
K.towerRecommend = n => (K.recommend(K.MAIN_MAX) || 0) * K.TOWER_BASE * Math.pow(K.TOWER_GROW, n - 1);
// 同じ階には、いつも同じ敵と性質が出る
K.towerInfo = n => {
  const mobs = D.CHAPTERS.flatMap(c => c.enemies), bosses = D.CHAPTERS.map(c => c.boss);
  const bg = D.CHAPTERS[Math.floor((n - 1) / 10) * 7 % D.CHAPTERS.length].id, boss = n % 5 === 0;
  const all = Object.keys(D.TRAITS).slice(0, n > 30 ? 9 : 7), count = Math.min(3, 1 + Math.floor((n - 1) / 25) + (boss ? 1 : 0));
  const traits = [];
  for (let i = 0; traits.length < count; i++) { const t = all[(n * 5 + i * 3 + Math.floor(i / all.length)) % all.length]; if (!traits.includes(t)) traits.push(t); }
  const enemies = [0, 1, 2, 3].map(i => mobs[(n * 11 + i * 23) % mobs.length]);
  return { n: K.MAIN_MAX, ci: 0, no: 0, boss, traits, label: `書庫 ${n}階`, ch: { id: bg, name: '果てなき書庫', enemies, boss: bosses[(n / 5 | 0) * 4 % bosses.length] } };
};
K.newTower = (s, n, rnd = Math.random) => {
  const cond = K.towerCond(n), b = make(s, K.MAIN_MAX, rnd, K.towerInfo(n), K.towerScale(n));
  b.tower = n; b.cond = cond; b.waves = 1; b.wave = 0; b.special = null;
  if (cond.id === 'norw') b.rw = [];
  if (cond.id === 'noheal') b.noheal = true;
  if (cond.id === 'three') b.units = b.units.slice(0, 3);
  if (cond.id === 'color') b.units.forEach(u => { const k = u.attr === cond.attr ? 2 : 0.6; u.atk *= k; u.hp *= k; u.max = u.hp; u.boost = k > 1; });
  if (cond.id === 'heavy') b.gaugeRate = 0.5;
  if (cond.id === 'sand') b.limit = 45;
  if (cond.id === 'reverse') b.reverse = true;
  spawn(b);
  return b;
};
K.towerTitle = n => D.TOWER_TITLES.reduce((r, t) => n >= t[0] ? t[1] : r, '');
// ---- 素材の頁：回数は時間で戻る。報酬は巡回の1時間分 ----
K.MAT = { ink: 'インクの頁', paper: '紙の頁' };
K.MAT_OPEN = 10; K.MAT_MAX = 5; K.MAT_REGEN = 4 * 3600 * 1000; K.MAT_SEC = 3600;
K.matRefresh = (s, now) => {
  const m = s.mat;
  if (m.n >= K.MAT_MAX || m.t > now) { m.t = now; return m; }
  const k = Math.floor((now - m.t) / K.MAT_REGEN);
  if (k > 0) { m.n = Math.min(K.MAT_MAX, m.n + k); m.t = m.n >= K.MAT_MAX ? now : m.t + k * K.MAT_REGEN; }
  return m;
};
K.matWait = (s, now) => { const m = K.matRefresh(s, now); return m.n >= K.MAT_MAX ? 0 : m.t + K.MAT_REGEN - now; };
K.matGain = (s, kind) => Math.floor(K.idleRate(s)[kind] * K.MAT_SEC);
K.newMaterial = (s, kind, rnd = Math.random) => Object.assign(K.plainBattle(s, K.reach(s), rnd), { material: kind, special: null });
// ---- 曜日の頁：その日の属性の頁だけ開く（土日は全属性）。1日の回数は平日3回・土日5回 ----
K.WD_HOURS = 2;
K.wdDaily = now => { const d = new Date(now).getDay(); return d === 0 || d === 6 ? 5 : 3; };
K.wdAttrs = now => { const d = new Date(now).getDay(); return d === 0 || d === 6 ? Object.keys(D.ATTRS) : [D.WEEK[d]]; };
K.wdLeft = (s, now) => s.wd.day === K.day(now) ? Math.max(0, K.wdDaily(now) - s.wd.n) : K.wdDaily(now);
K.wdBonus = (s, attr) => s.party.filter(id => id && D.charById(id) && D.charById(id).attr === attr).length >= 3 ? 1.5 : 1;
K.wdWeekend = now => { const d = new Date(now).getDay(); return d === 0 || d === 6; };
// 土日は属性ごと、その日の最初の1回が×1.5、2回目以降が×1.2（平日は×1）
K.wdMul = (s, attr, now = Date.now()) => !K.wdWeekend(now) ? 1 : (s.wd.day === K.day(now) && s.wd.a && s.wd.a[attr]) ? 1.2 : 1.5;
K.wdGain = (s, attr, now = Date.now()) => { const r = K.idleRate(s), h = K.WD_HOURS * 3600, b = K.wdBonus(s, attr) * K.wdMul(s, attr, now); return { ink: Math.floor(r.ink * h * b), paper: Math.floor(r.paper * h * b), shiori: Math.floor(h / (3600 / K.SHIORI_HOUR) * K.shopBonus(s, 'box') * b) }; };
K.newWd = (s, attr, rnd = Math.random) => Object.assign(K.plainBattle(s, K.reach(s), rnd), { material: 'wd:' + attr, special: null });
// ---- 控えの頁（1.1.2）：仲間のレベルなどが決まった上限までに揃えられる。育てきった5人だけが強い、をなくす頁 ----
// 序・破・急。上限のぶん、レベル・必殺Lv・覚醒が頭打ち。1日3回（共有）。初めての勝利はしおりと交換ポイント、あとは巡回の報酬
K.BN_OPEN = 20; K.BN_DAILY = 3;
K.BN = [
  { name: '序', lv: 100, ult: 5, aw: 0, n: 58, k: 1, shiori: 1500, gp: 300, mul: 1 },
  { name: '破', lv: 200, ult: 12, aw: 6, n: 90, k: 1, shiori: 3000, gp: 600, mul: 1.5 },
  { name: '急', lv: 300, ult: 22, aw: 12, n: 117, k: 1, shiori: 6000, gp: 1000, mul: 2.5 },
];
K.bnOpen = s => K.reach(s) >= K.BN_OPEN;
K.bnState = (s, now) => { const b = s.bn = s.bn || { day: '', n: 0, f: [0, 0, 0] }; if (b.day !== K.day(now)) { b.day = K.day(now); b.n = 0; } return b; };
K.bnLeft = (s, now) => Math.max(0, K.BN_DAILY - K.bnState(s, now).n);
K.bnCap = (s, tier) => { const T = K.BN[tier - 1], chars = Object.assign({}, s.chars);
  s.party.forEach(id => { const o = id && s.chars[id]; if (o) chars[id] = Object.assign({}, o, { lv: Math.min(o.lv, T.lv), ult: Math.min(o.ult, T.ult), aw: Math.min(o.aw || 0, T.aw) }); });
  return Object.assign({}, s, { chars }); };
K.bnRecommend = b => K.recommend(b.n) * K.BN[+b.material.slice(3) - 1].k;
K.newBench = (s, tier, rnd = Math.random) => { const T = K.BN[tier - 1], n = T.n, b = K.plainBattle(K.bnCap(s, tier), n, rnd);
  b.material = 'bn:' + tier; b.special = null; b.enemies.forEach(x => { x.hp *= T.k; x.max *= T.k; x.atk *= Math.sqrt(T.k); }); return b; };
// ---- 鏡写しの頁（1.1.3）：敵が、あなたの編成を鏡のように写した姿で出る。育てきった固定編成ほど手強い ----
// 同じ属性・種族・役割・見た目で、能力は k 倍。戦いの仕組みは増やさず、敵の作り方だけが違う。初めての勝利は栞と朱入れ墨と称号、あとは巡回の報酬（1日3回）
K.MR_OPEN = 100; K.MR_DAILY = 3;
K.MR = [
  { name: '序', k: 1.8, shiori: 3000, sumi: 2, mul: 1.5 },
  { name: '破', k: 2.4, shiori: 6000, sumi: 4, mul: 2.5 },
  { name: '急', k: 2.8, shiori: 12000, sumi: 8, mul: 4 },
];
K.mrOpen = s => K.reach(s) >= K.MR_OPEN;
K.mrState = (s, now) => { const m = s.mr = s.mr || { day: '', n: 0, f: [0, 0, 0] }; if (m.day !== K.day(now)) { m.day = K.day(now); m.n = 0; } return m; };
K.mrLeft = (s, now) => Math.max(0, K.MR_DAILY - K.mrState(s, now).n);
K.mrTitle = s => { const f = (s.mr && s.mr.f) || []; return f[2] ? '鏡を読み切る者' : f[1] ? '鏡写しを越えた者' : f[0] ? '鏡の頁をめくる者' : ''; };
K.mirrorKey = u => u.shu && D.IMAGES.includes(u.id + '_3') ? u.id + '_3' : u.id + '_' + u.stage + (u.br && u.stage === 2 ? 'b' : '');
K.newMirror = (s, tier, rnd = Math.random) => {
  const T = K.MR[tier - 1], b = K.plainBattle(s, K.reach(s), rnd), src = b.units.filter(u => !u.side).sort((x, y) => x.slot - y.slot);
  b.material = 'mr:' + tier; b.special = null; b.mirror = tier; b.waves = 1; b.wave = 1; b.limit = 120;
  b.info = Object.assign({}, b.info, { boss: false, label: '鏡写しの頁〈' + T.name + '〉' });
  b.enemies = src.map((u, i) => { const c = D.charById(u.id), e = { side: 1, slot: i, name: '写し・' + u.name, attr: u.attr, race: u.race, role: u.role, shape: c.shape, img: K.mirrorKey(u), boss: false, hp: u.max * T.k, max: u.max * T.k, atk: u.atk * T.k, cd: 1 + b.rnd() * u.spd, spd: u.spd, taken: 1, regen: 0, pack: 0, thorn: 0, veil: 0, rage: 0, sig: false, sigN: 0, mirror: 1 }; return e; });
  return b;
};
// ---- 日替わり・週替わりの頼まれごと ----

// ---- 週替わりイベント（月曜はじまり。6週で一巡。限定ボスに序・破・急の3段で挑む） ----
K.EV_OPEN = 10;
K.EV_TIERS = [
  { name: '序', hp: 0.9, atk: 1, rec: 1, shiori: 300, copies: 1, ink: 2 },
  { name: '破', hp: 1.5, atk: 1.15, rec: 1.5, shiori: 600, copies: 1, ink: 4 },
  { name: '急', hp: 2.4, atk: 1.35, rec: 2.3, shiori: 1200, copies: 2, ink: 8 },
];
K.evWeek = now => { const [y, m, d] = K.weekKey(now).split('-').map(Number); return Math.floor((Date.UTC(y, m - 1, d) / 86400000 - 4) / 7); };
K.evNow = now => D.EVENTS[((K.evWeek(now) % D.EVENTS.length) + D.EVENTS.length) % D.EVENTS.length];
K.evNext = now => D.EVENTS[(((K.evWeek(now) + 1) % D.EVENTS.length) + D.EVENTS.length) % D.EVENTS.length];
K.evById = id => D.EVENTS.find(e => e.id === id);
K.evOpen = s => K.reach(s) >= K.EV_OPEN;
K.evLeft = now => { const d = new Date(now); d.setHours(0, 0, 0, 0); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() + 7 - dow); return Math.max(0, d.getTime() - now); }; // 次の月曜0時まで
K.evState = (s, now) => { const w = K.evWeek(now); if (!s.ev || s.ev.w !== w) s.ev = { w, t: [0, 0, 0] }; return s.ev; };
K.evReady = (s, now) => K.evOpen(s) && K.evState(s, now).t.some(x => !x);
K.evRecommend = b => K.recommend(b.n) * K.EV_TIERS[+b.material.slice(3) - 1].rec;
// 段ごとの強さの補正：ステージごとに自動プレイで測った表（tools/evsim.js --fit → js/balance.js の D.EV_SCALE）
K.evFactor = n => { const t = D.EV_SCALE; if (!t) return 1; const ks = Object.keys(t).map(Number).sort((a, b) => a - b); if (n <= ks[0]) return t[ks[0]]; for (let i = 1; i < ks.length; i++) if (n <= ks[i]) { const a = ks[i - 1], b = ks[i], u = (n - a) / (b - a); return Math.exp(Math.log(t[a]) * (1 - u) + Math.log(t[b]) * u); } return t[ks[ks.length - 1]]; };
K.newEvent = (s, tier, now = Date.now(), rnd = Math.random) => {
  const e = K.evNow(now), T = K.EV_TIERS[tier - 1], n0 = Math.max(K.EV_OPEN, K.reach(s)), n = n0 % 5 === 0 ? n0 - 1 : n0, b = K.plainBattle(s, n, rnd);
  b.info = { n, boss: true, traits: e.traits, label: e.name, no: 0, ch: { id: e.bg, name: e.name, enemies: [], boss: [e.name, e.attr, e.race, 'human', e.img] } };
  b.material = 'ev:' + tier; b.evId = e.id; b.waves = 1; b.wave = 0; b.special = D.SIGS[e.sig];
  spawn(b);
  const f = K.evFactor(n); b.enemies.forEach(x => { x.hp *= T.hp * f; x.max *= T.hp * f; x.atk *= T.atk * Math.sqrt(f); });
  return b;
};
// ---- 季節イベント（年4回、期間のあいだだけ。限定ボスに挑み「季節の栞」を貯めて、限定の仲間と交換） ----
K.seasonAt = (now, sea) => { const d = new Date(now), md = (d.getMonth() + 1) * 100 + d.getDate(), a = sea.start[0] * 100 + sea.start[1], b = sea.end[0] * 100 + sea.end[1];
  const on = a <= b ? md >= a && md <= b : md >= a || md <= b;
  return on ? { sea, key: sea.id + (a > b && md <= b ? d.getFullYear() - 1 : d.getFullYear()) } : null; };
K.seasonNow = now => { for (const sea of D.SEASONS) { const r = K.seasonAt(now, sea); if (r) return r; } return null; };
K.seasonNext = now => { const d = new Date(now); d.setHours(0, 0, 0, 0); for (let i = 1; i <= 400; i++) { const t = d.getTime() + i * 86400000; const r = K.seasonNow(t); if (r) return { sea: r.sea, days: i, at: t }; } return null; };
K.seasonLeft = now => { const r = K.seasonNow(now); if (!r) return 0; for (let i = 0; i < 90; i++) { if (!K.seasonAt(now + (i + 1) * 86400000, r.sea)) { const d = new Date(now); d.setHours(24, 0, 0, 0); return d.getTime() + i * 86400000 - now; } } return 0; };
K.SS_PT = [30, 60, 120, 200];
K.YR_TIER = { name: '年', hp: 7.2, atk: 1.9, rec: 6.5, shiori: 4000, copies: 1, ink: 20 };
K.ssTier = t => t > 3 ? K.YR_TIER : K.EV_TIERS[t - 1];
K.ssYearOpen = (s, now) => K.ssState(s, now).t.slice(0, 3).every(x => x);
K.seaRec = (s, id) => (s.sea && s.sea[id]) || { m: 0, yn: 0, best: 0, yrs: [] };
K.SS_REPEAT = [10, 18, 28, 40]; K.SS_DAILY = 5; // 2回目以降の季節の栞（序・破・急・年）。段が上がるほど増える
K.ssState = (s, now) => { const r = K.seasonNow(now); if (r && s.ss.k !== r.key) s.ss = { k: r.key, t: [0, 0, 0, 0], pt: 0, day: '', n: 0, sh: s.ss.sh && 0 }; return s.ss; };
K.ssOpen = (s, now) => !!K.seasonNow(now) && K.reach(s) >= K.EV_OPEN;
K.ssReady = (s, now) => K.ssOpen(s, now) && K.ssState(s, now).t.slice(0, 3).some(x => !x);
K.ssShop = sea => [{ id: 'c3', cost: 300, chr: sea.chars[0] }, { id: 'c2', cost: 100, chr: sea.chars[1] }, { id: 'c1', cost: 150, chr: sea.chars[2] }, { id: 'sh', cost: 20, shiori: 500, max: 10 }];
K.ssCost = (s, it) => it.chr && s.chars[it.chr] ? Math.ceil(it.cost * (1 + 0.5 * ((s.chars[it.chr].lb || 0) + 1))) : it.cost; // 持っている仲間の重ね交換は、重ねた段数で高くなる
K.ssBuy = (s, now, id) => { const r = K.seasonNow(now); if (!r) return false; const st = K.ssState(s, now), it = K.ssShop(r.sea).find(x => x.id === id);
  if (!it) return false; const cost = K.ssCost(s, it); if (st.pt < cost) return false;
  if (it.chr) { const o = s.chars[it.chr]; if (o) { if (o.lb >= K.LB_MAX) return false; o.lb++; } else { s.chars[it.chr] = c0(); s.fresh[it.chr] = 1; } }
  else { if ((st.sh || 0) >= it.max) return false; st.sh = (st.sh || 0) + 1; s.shiori += it.shiori; }
  st.pt -= cost; return true; };
K.ssRecommend = b => K.recommend(b.n) * K.ssTier(+b.material.slice(3)).rec * 1.15;
K.newSeason = (s, tier, now = Date.now(), rnd = Math.random) => {
  const r = K.seasonNow(now) || { sea: D.SEASONS[0] }, e0 = r.sea.boss, yr = tier > 3, e = yr ? Object.assign({}, e0, { name: r.sea.year.name, img: r.sea.year.img, sig: e0.sig + '_y' }) : e0, T = K.ssTier(tier), n0 = Math.max(K.EV_OPEN, K.reach(s)), n = n0 % 5 === 0 ? n0 - 1 : n0, b = K.plainBattle(s, n, rnd);
  b.info = { n, boss: true, traits: e.traits, label: e.name, no: 0, ch: { id: e.bg, name: e.name, enemies: [], boss: [e.name, e.attr, e.race, 'human', e.img] } };
  b.material = 'ss:' + tier; b.ssId = r.sea.id; b.ssKey = r.key; b.waves = 1; b.wave = 0; b.special = D.SIGS[e.sig];
  spawn(b);
  const f = K.evFactor(n) * 1.15; b.enemies.forEach(x => { x.hp *= T.hp * f; x.max *= T.hp * f; x.atk *= T.atk * Math.sqrt(f); });
  return b;
};
// ---- かけら：降臨の化身・裏の頁の仲間の限界突破。必要数は段ごとに増える（自動で限界突破する） ----
K.FRAG_NEED = [3, 4, 6, 8, 11, 15, 20, 26, 34, 45];
K.fragNeed = lb => K.FRAG_NEED[Math.min(Math.max(0, lb), K.FRAG_NEED.length - 1)];
K.fragAdd = (s, id, n) => { const o = s.chars[id]; if (!o || !(n > 0)) return null; s.frag = s.frag || {};
  const g = { id, n, lbUp: 0, max: o.lb >= K.LB_MAX }; if (g.max) { s.frag[id] = 0; g.have = 0; g.need = 0; g.lb = o.lb; return g; }
  let have = (s.frag[id] || 0) + n;
  while (o.lb < K.LB_MAX && have >= K.fragNeed(o.lb)) { have -= K.fragNeed(o.lb); o.lb++; g.lbUp++; }
  if (o.lb >= K.LB_MAX) have = 0;
  s.frag[id] = have; g.have = have; g.need = o.lb < K.LB_MAX ? K.fragNeed(o.lb) : 0; g.lb = o.lb; return g; };
// ---- 降臨クエスト（常設の高難度ボス。初撃破は大きな報酬、再戦は1日3回まで報酬あり） ----
K.DS = [
  { unlock: 40, hp: 3, atk: 1.3, rec: 2.8, shiori: 3000, copies: 3, ink: 12 },
  { unlock: 90, hp: 3.2, atk: 1.25, rec: 3, shiori: 6000, copies: 3, ink: 20 },
  { unlock: 140, hp: 2.2, atk: 1.05, rec: 2.1, shiori: 12000, copies: 4, ink: 32 },
];
K.DS_DAILY = 3;
K.dsOpen = (s, i) => K.reach(s) >= K.DS[i].unlock;
K.dsLeft = (s, now) => s.ds.day === K.day(now) ? Math.max(0, K.DS_DAILY - s.ds.n) : K.DS_DAILY;
K.dsReady = (s, now) => D.DESCENTS.some((e, i) => K.dsOpen(s, i) && !s.ds.f[i]);
K.DT = [{ name: '通常', hp: 1, atk: 1, rec: 1, sh: 1, ink: 1, cp: 0, rp: 1, fg: 1 }, { name: '激', hp: 1.7, atk: 1.2, rec: 2, sh: 2, ink: 1.8, cp: 1, rp: 2, fg: 2 }, { name: '極', hp: 2.6, atk: 1.4, rec: 3.2, sh: 4, ink: 3, cp: 2, rp: 3, fg: 3 }, { name: '絶', hp: 11, atk: 2.2, rec: 11, sh: 12, ink: 8, cp: 3, rp: 4, fg: 4 }];
K.dsIdx = m => (+String(m).slice(3)) % 10; K.dsTier = m => Math.floor(+String(m).slice(3) / 10);
K.dsTc = (s, i) => (s.ds.tc && s.ds.tc[i]) || 0;
K.dsTierOpen = (s, i, t) => K.dsOpen(s, i) && K.dsTc(s, i) >= t;
K.dsTitle = s => { let best = null; D.DESCENTS.forEach((e, i) => { const t = K.dsTc(s, i) - 1; if (t >= 1 && (!best || t >= best.t)) best = { t, name: D.DS_TITLES[i][t - 1] }; }); return best ? best.name : ''; };
K.dsRecommend = b => K.recommend(b.n) * K.DS[K.dsIdx(b.material)].rec * K.DT[K.dsTier(b.material)].rec;
K.newDescent = (s, i, rnd = Math.random, t = 0) => {
  const e = D.DESCENTS[i], T = K.DS[i], DT = K.DT[t], n0 = Math.max(T.unlock, K.reach(s)), n = n0 % 5 === 0 ? n0 - 1 : n0, b = K.plainBattle(s, n, rnd);
  b.info = { n, boss: true, traits: e.traits, label: e.name, no: 0, ch: { id: e.bg, name: e.name, enemies: [], boss: [e.name, e.attr, e.race, 'human', e.img] } };
  b.material = 'ds:' + (i + 10 * t); b.dsId = e.id; b.waves = 1; b.wave = 0; b.special = D.SIGS[e.sig];
  spawn(b);
  const f = K.evFactor(n); b.enemies.forEach(x => { x.hp *= T.hp * DT.hp * f; x.max *= T.hp * DT.hp * f; x.atk *= T.atk * DT.atk * Math.sqrt(f); });
  return b;
};
// ---- 祭りの暦（季節とは別枠） ----
K.FS_TIERS = [
  { name: '祭', hp: 1.4, atk: 1.1, rec: 1.4, shiori: 500, ink: 3 },
  { name: '大祭', hp: 3.2, atk: 1.45, rec: 3.3, shiori: 1500, ink: 8 },
];
K.FS_DAILY = 3;
K.giveChar = (s, id) => { const c = D.charById(id), isNew = !s.chars[id]; let bonus = 0;
  if (isNew) { s.chars[id] = c0(); s.fresh[id] = 1; } else if (s.chars[id].lb < K.LB_MAX) s.chars[id].lb++; else { bonus = [0, 50, 200, 1000][c.rarity]; s.paper += bonus; }
  return { id, isNew, bonus, lb: s.chars[id].lb }; };
K.fesNow = now => { for (const f of D.FESTS) { if (f.id === 'anniv' && !K.annivOn(now)) continue; const r = K.seasonAt(now, f); if (r) return r; } return null; };
K.fesNext = now => { const d = new Date(now); d.setHours(0, 0, 0, 0); for (let i = 1; i <= 400; i++) { const t = d.getTime() + i * 86400000; const r = K.fesNow(t); if (r) return { fes: r.sea, days: i }; } return null; };
K.fesLeft = now => { const r = K.fesNow(now); if (!r) return 0; for (let i = 0; i < 20; i++) { if (!K.seasonAt(now + (i + 1) * 86400000, r.sea)) { const d = new Date(now); d.setHours(24, 0, 0, 0); return d.getTime() + i * 86400000 - now; } } return 0; };
K.fsState = (s, now) => { const r = K.fesNow(now); s.fs = s.fs || { k: '', t: [0, 0], pt: 0, day: '', n: 0 }; if (r && s.fs.k !== r.key) s.fs = { k: r.key, t: [0, 0], pt: 0, day: '', n: 0 }; return s.fs; };
K.fsOpen = (s, now) => !!K.fesNow(now) && K.reach(s) >= K.EV_OPEN;
K.fsReady = (s, now) => K.fsOpen(s, now) && K.fsState(s, now).t.some(x => !x);
K.fsRecommend = b => K.recommend(b.n) * K.FS_TIERS[+b.material.slice(3) - 1].rec * 1.1;
K.newFest = (s, tier, now = Date.now(), rnd = Math.random) => {
  const r = K.fesNow(now) || { sea: D.FESTS[0], key: 'x' }, e = r.sea.boss, T = K.FS_TIERS[tier - 1], n0 = Math.max(K.EV_OPEN, K.reach(s)), n = n0 % 5 === 0 ? n0 - 1 : n0, b = K.plainBattle(s, n, rnd);
  b.info = { n, boss: true, traits: e.traits, label: e.name, no: 0, ch: { id: e.bg, name: e.name, enemies: [], boss: [e.name, e.attr, e.race, 'human', e.img] } };
  b.info.ch.enemies = [[r.sea.mook.name, r.sea.mook.attr, r.sea.mook.race, 'box', r.sea.mook.img]];
  b.material = 'fs:' + tier; b.fsId = r.sea.id; b.fsKey = r.key; b.waves = 3; b.wave = 0; b.special = D.SIGS['fs_' + r.sea.id];
  const f = K.evFactor(n) * 1.1; b.fsx = { boss: { hp: T.hp * f, atk: T.atk * Math.sqrt(f) }, mook: { hp: T.hp * f * 0.5, atk: T.atk * Math.sqrt(f) * 0.7 } };
  spawn(b);
  return b;
};
// ---- 極の頁 ----
K.XT = [{ hp: 5, atk: 1.75, rec: 5.5, shiori: 6000, sumi: 8 }, { hp: 5, atk: 1.75, rec: 5.5, shiori: 10000, sumi: 12 }, { hp: 4.2, atk: 1.65, rec: 4.6, shiori: 16000, sumi: 18 }];
K.xtOpen = (s, i) => !!(s.ds && s.ds.f[i]);
K.xtRecommend = b => K.recommend(b.n) * K.DS[+b.material.slice(3)].rec * K.XT[+b.material.slice(3)].rec;
K.newExtreme = (s, i, rnd = Math.random) => {
  const e = D.DESCENTS[i], X = D.XTREME[i], T = K.XT[i], n0 = Math.max(K.DS[i].unlock, K.reach(s)), n = n0 % 5 === 0 ? n0 - 1 : n0, b = K.plainBattle(s, n, rnd);
  b.info = { n, boss: true, traits: e.traits, label: X.name, no: 0, ch: { id: e.bg, name: e.name, enemies: [], boss: [e.name, e.attr, e.race, 'human', e.img] } };
  b.material = 'xt:' + i; b.xtId = e.id; b.waves = 1; b.wave = 0; b.special = D.SIGS[e.sig];
  spawn(b);
  const f = K.evFactor(n); b.enemies.forEach(x => { x.hp *= K.DS[i].hp * T.hp * f; x.max *= K.DS[i].hp * T.hp * f; x.atk *= K.DS[i].atk * T.atk * Math.sqrt(f); });
  if (X.cond === 'three') b.units = b.units.slice(0, 3);
  if (X.cond === 'noheal') b.noheal = true;
  if (X.cond === 'sand') b.limit = 60;
  b.cond = { id: X.cond };
  return b;
};
// ---- はじめの七日 ----
K.introDay = (s, now) => { if (!s.born) return 7; const a = new Date(s.born), z = new Date(now); a.setHours(0, 0, 0, 0); z.setHours(0, 0, 0, 0); return Math.max(1, Math.min(7, Math.round((z - a) / 86400000) + 1)); };
K.introList = (s, now) => D.INTRO.map(m => { const have = K.achHave(s, m[3]); return { id: m[1], day: m[0], name: m[2], goal: m[4], have: Math.min(have, m[4]), shiori: m[5], open: m[0] <= K.introDay(s, now), done: have >= m[4], got: !!(s.intro && s.intro[m[1]]) }; });
K.introClaim = (s, id, now) => { const m = K.introList(s, now).find(x => x.id === id); if (!m || !m.open || !m.done || m.got) return 0; s.intro = s.intro || {}; s.intro[id] = 1; s.shiori += m.shiori; return m.shiori; };
K.introAllGot = s => D.INTRO.every(m => s.intro && s.intro[m[1]]);
K.introBonusOpen = s => K.introAllGot(s) && !(s.intro && s.intro.bonus);
K.introBonus = s => { if (!K.introBonusOpen(s)) return null; s.intro.bonus = 1; s.shiori += D.INTRO_BONUS.shiori; s.ink = K.num(s.ink + D.INTRO_BONUS.ink); return D.INTRO_BONUS; };
K.introReady = (s, now) => K.introList(s, now).some(m => m.open && m.done && !m.got) || K.introBonusOpen(s);
K.introDone = s => !!(s.intro && s.intro.bonus);
K.cnt = s => ({ wins: s.wins || 0, pulls: s.pulls || 0, taps: s.taps || 0, wd: s.stat.wd || 0 });
K.weekKey = now => { const d = new Date(now); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return K.day(d.getTime()); }; // 月曜はじまり
K.dqSync = (s, now) => {
  const c = K.cnt(s);
  if (s.dq.d !== K.day(now)) { s.dq.d = K.day(now); s.dq.b = c; s.dq.got = Object.fromEntries(Object.entries(s.dq.got).filter(([k]) => k.startsWith('w_'))); }
  if (s.dq.w !== K.weekKey(now)) { s.dq.w = K.weekKey(now); s.dq.wb = c; s.dq.got = Object.fromEntries(Object.entries(s.dq.got).filter(([k]) => !k.startsWith('w_'))); }
};
K.dqToday = now => { // 日付から決まる3つ（全員同じ）
  const t = Math.floor(new Date(now).setHours(12) / 864e5), a = t % D.DQ.length;
  return [a, (a + 2) % D.DQ.length, (a + 4) % D.DQ.length].map(i => D.DQ[i]);
};
K.dqList = (s, now) => {
  K.dqSync(s, now); const c = K.cnt(s);
  const row = (q, base) => { const have = Math.min(q.goal, Math.max(0, c[q.key] - (base[q.key] || 0))); return { id: q.id, name: q.name, goal: q.goal, have, shiori: q.shiori, done: have >= q.goal, got: !!s.dq.got[q.id] }; };
  const day = K.dqToday(now).map(q => row(q, s.dq.b)), week = D.DQ_WEEK.map(q => row(q, s.dq.wb));
  return { day, week, all: day.every(x => x.got), allGot: !!s.dq.got.all };
};
K.dqClaim = (s, id, now) => {
  const l = K.dqList(s, now);
  if (id === 'all') { if (!l.all || l.allGot) return 0; s.dq.got.all = 1; s.shiori += D.DQ_ALL; return D.DQ_ALL; }
  const r = l.day.concat(l.week).find(x => x.id === id); if (!K.shopOpen(s) || !r || !r.done || r.got) return 0;
  s.dq.got[id] = 1; s.shiori += r.shiori; return r.shiori;
};
K.dqReady = (s, now) => { if (!K.shopOpen(s)) return false; const l = K.dqList(s, now); return l.day.concat(l.week).some(x => x.done && !x.got) || (l.all && !l.allGot); };
// ---- 実績 ----
K.achHave = (s, kind) => ({ own: Object.keys(s.chars).length, star3: Object.keys(s.chars).filter(id => D.charById(id).rarity === 3).length,
  final: Object.values(s.chars).filter(o => o.stage === 2).length, reach: K.reach(s), rev: s.rev, pulls: s.pulls, wins: s.wins || 0,
  hidden: Object.keys(s.beaten).length, tower: s.tower, login: s.login.total, ev: s.stat.ev || 0, ss: s.stat.ss || 0, fes: Object.keys(s.fsd || {}).length, fesbig: Object.values(s.fsd || {}).filter(v => v & 2).length ? 1 : 0, xt: ((s.xt || {}).f || []).filter(x => x).length, sfuyu: (K.seaRec(s, 'fuyu').m & 7) ? 1 : 0, sharu: (K.seaRec(s, 'haru').m & 7) ? 1 : 0, snatsu: (K.seaRec(s, 'natsu').m & 7) ? 1 : 0, saki: (K.seaRec(s, 'aki').m & 7) ? 1 : 0,
  shu: Object.values(s.chars).filter(o => o.shu).length, aw: Object.values(s.chars).reduce((a, o) => a + (o.aw || 0), 0), lbs: Object.values(s.chars).reduce((a, o) => a + (o.lb || 0), 0), charm: Object.keys(s.charms || {}).filter(k => s.charms[k] > 0).length, dsn: ((s.ds || {}).f || []).filter(x => x).length, rank: K.heroRank(s),
  sall: D.SEASONS.filter(x => K.seaRec(s, x.id).m & 7).length, syr: D.SEASONS.filter(x => K.seaRec(s, x.id).m & 8).length, syears: new Set(D.SEASONS.flatMap(x => K.seaRec(s, x.id).yrs)).size })[kind] || 0;
K.achList = s => D.ACH.map(a => { const have = K.achHave(s, a[2]); return { id: a[0], name: a[1], goal: a[3], have: Math.min(have, a[3]), shiori: a[4], done: have >= a[3], got: !!s.ach[a[0]] }; });
K.achClaim = (s, id) => { const a = K.achList(s).find(x => x.id === id); if (!a || !a.done || a.got) return 0; s.ach[id] = 1; s.shiori += a.shiori; return a.shiori; };
K.achReady = s => K.achList(s).some(a => a.done && !a.got);
K.achTitle = s => s.ach.own151 ? '蒐集家' : '';
// ---- 再勝利のしおりは1日30回まで ----
K.REPEAT_DAILY = 30;
K.day = now => { const d = new Date(now); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
K.repeatLeft = (s, now) => s.rep.day === K.day(now) ? Math.max(0, K.REPEAT_DAILY - s.rep.n) : K.REPEAT_DAILY;

// 「戦いに勝つ」に数えるのは、初めての勝利と、1日30回までの再勝利だけ
const loot0 = b => (1 + b.units.reduce((a, u) => a + (u.loot || 0), 0)) * (b.mo || 1);
K.finish = (s, b, now = Date.now()) => {
  if (b.over !== 1) return null;
  if (b.material && b.material.startsWith('ss:')) {
    const tier = +b.material.slice(3), T = K.ssTier(tier), st = K.ssState(s, now), first = !st.t[tier - 1], r = K.reward(b.n);
    if (st.day !== K.day(now)) { st.day = K.day(now); st.n = 0; }
    const rep = !first && st.n < K.SS_DAILY, got = { ink: Math.floor(r.ink * T.ink * (first ? 1 : 0.5) * loot0(b)), paper: Math.floor(r.paper * T.ink * (first ? 1 : 0.5) * loot0(b)), shiori: first ? T.shiori : 0, first, tier, material: b.material, ss: b.ssId, pt: first ? K.SS_PT[tier - 1] : rep ? K.SS_REPEAT[tier - 1] : 0 };
    if (rep) st.n++;
    st.t[tier - 1] = 1; { s.sea = s.sea || {}; const q = s.sea[b.ssId] = Object.assign({ m: 0, yn: 0, best: 0, yrs: [] }, s.sea[b.ssId]), yy = +String(b.ssKey || '').slice(-4) || 0; q.m |= 1 << (tier - 1); if (yy && !q.yrs.includes(yy)) q.yrs.push(yy); if (tier > 3) { q.yn++; if (first) { const cid = 'c_' + b.ssId; s.charms = s.charms || {}; s.charms[cid] = Math.min(K.charmNeed(K.CHARM_MAX - 1), (s.charms[cid] || 0) + 2); got.charmName = K.charm(cid).name; } const t0 = Math.ceil(b.t || 0); if (!q.best || t0 < q.best) q.best = t0; got.rec = { n: q.yn, best: q.best, t: t0 }; } }
    st.pt += got.pt; s.stat.ss = (s.stat.ss || 0) + 1; s.wins = (s.wins || 0) + 1;
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
    return got;
  }
  if (b.material && b.material.startsWith('fs:')) {
    const tier = +b.material.slice(3), T = K.FS_TIERS[tier - 1], st = K.fsState(s, now), first = !st.t[tier - 1], r = K.reward(b.n);
    if (st.day !== K.day(now)) { st.day = K.day(now); st.n = 0; }
    const rep = !first && st.n < K.FS_DAILY, m = first ? 1 : rep ? 0.5 : 0;
    const got = { ink: Math.floor(r.ink * T.ink * m * loot0(b)), paper: Math.floor(r.paper * T.ink * m * loot0(b)), shiori: first ? T.shiori : 0, first, tier, material: b.material, fs: b.fsId, paid: first || rep };
    if (rep) st.n++;
    if (first) { const fe = D.FESTS.find(x => x.id === b.fsId); if (fe && fe.ally) got.ally = K.giveChar(s, fe.ally); }
    st.t[tier - 1] = 1; s.fsd = s.fsd || {}; s.fsd[b.fsId] = (s.fsd[b.fsId] || 0) | (tier === 2 ? 3 : 1); s.wins = (s.wins || 0) + 1;
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
    return got;
  }
  if (b.material && b.material.startsWith('xt:')) {
    const i = +b.material.slice(3), T = K.XT[i], x = s.xt = s.xt || { f: [0, 0, 0], best: [0, 0, 0] }, first = !x.f[i], t0 = Math.max(1, Math.ceil(b.t || 0));
    const got = { first, idx: i, shiori: first ? T.shiori : 0, sumi: first && s.rev ? T.sumi : 0, t: t0, best: Math.min(x.best[i] || 99999, t0), newBest: !x.best[i] || t0 < x.best[i], material: b.material };
    x.f[i] = 1; x.best[i] = got.best; s.wins = (s.wins || 0) + 1; s.shiori += got.shiori; s.sumi += got.sumi;
    return got;
  }
  if (b.material && b.material.startsWith('ds:')) {
    const i = K.dsIdx(b.material), t = K.dsTier(b.material), T = K.DS[i], DT = K.DT[t], e = D.DESCENTS[i], tc = K.dsTc(s, i), first = t >= tc, r = K.reward(b.n);
    s.ds.tc = s.ds.tc || [0, 0, 0]; s.emb = s.emb || {};
    if (s.ds.day !== K.day(now)) s.ds = Object.assign(s.ds, { day: K.day(now), n: 0 });
    const paid = first || s.ds.n < K.DS_DAILY;
    const got = { ink: 0, paper: 0, shiori: 0, first, paid, material: b.material, ds: e.id, idx: i, tier: t, copies: 0 };
    s.stat.ds = (s.stat.ds || 0) + 1; s.wins = (s.wins || 0) + 1;
    if (paid) {
      if (!first) s.ds.n++;
      got.ink = Math.floor(r.ink * T.ink * DT.ink * (first ? 1 : 0.5) * loot0(b)); got.paper = Math.floor(r.paper * T.ink * DT.ink * (first ? 1 : 0.5) * loot0(b)); got.shiori = first ? T.shiori * DT.sh : Math.floor(T.shiori * DT.sh / 10);
      const have = s.charms[e.charm] || 0; got.charm = e.charm; got.copies = first ? T.copies + DT.cp : DT.rp; got.lvBefore = K.charmLv(have); s.charms[e.charm] = Math.min(K.charmNeed(K.CHARM_MAX - 1), have + got.copies); got.lvAfter = K.charmLv(s.charms[e.charm]);
      if (first && s.rev) { got.sumi = 5 * (t + 1); s.sumi += got.sumi; }
      s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
    }
    if (first) {
      if (t >= 1) { const em = D.EMBLEMS[i]; s.emb[em.id] = Math.max(s.emb[em.id] || 0, t); got.emb = { id: em.id, rank: t }; got.title = D.DS_TITLES[i][t - 1]; }
      if (t >= 2 && e.gold) { const hv = s.charms[e.gold] || 0, n = t - 1; s.charms[e.gold] = Math.min(K.charmNeed(K.CHARM_MAX - 1), hv + n); got.gold = { id: e.gold, n, lv: K.charmLv(s.charms[e.gold]) }; }
      if (t === 3 && e.avatar && D.CHARS.some(c => c.id === e.avatar)) got.avatar = K.giveChar(s, e.avatar);
      s.ds.tc[i] = Math.max(tc, t + 1);
    }
    // 更新前に最上段まで倒していて、化身をまだ持っていない人も、最上段を倒せば化身が加わる
    if (t === 3 && e.avatar && !got.avatar && !s.chars[e.avatar] && D.CHARS.some(c => c.id === e.avatar)) got.avatar = K.giveChar(s, e.avatar);
    if (paid && e.avatar && s.chars[e.avatar] && !got.avatar) { const full = s.ds.fgd !== K.day(now); s.ds.fgd = K.day(now); got.frag = K.fragAdd(s, e.avatar, full ? DT.fg : Math.ceil(DT.fg / 2)); }
    s.ds.f[i] = 1;
    return got;
  }
  if (b.material && b.material.startsWith('ev:')) {
    const tier = +b.material.slice(3), T = K.EV_TIERS[tier - 1], e = K.evById(b.evId), st = K.evState(s, now), first = !st.t[tier - 1], r = K.reward(b.n);
    const got = { ink: Math.floor(r.ink * T.ink * (first ? 1 : 0.5) * loot0(b)), paper: Math.floor(r.paper * T.ink * (first ? 1 : 0.5) * loot0(b)), shiori: first ? T.shiori : 0, first, material: b.material, tier, ev: e.id, copies: 0 };
    st.t[tier - 1] = 1; s.stat.ev = (s.stat.ev || 0) + 1; s.wins = (s.wins || 0) + 1;
    if (first) { const cid = 'c_' + e.attr, have = s.charms[cid] || 0; got.charm = cid; got.copies = T.copies; got.lvBefore = K.charmLv(have); s.charms[cid] = Math.min(K.charmNeed(K.CHARM_MAX - 1), have + T.copies); got.lvAfter = K.charmLv(s.charms[cid]); if (tier === 3 && s.rev) { got.sumi = 4; s.sumi += 4; } }
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
    return got;
  }
  if (b.material && b.material.startsWith('bn:')) {
    const tier = +b.material.slice(3), T = K.BN[tier - 1], st = K.bnState(s, now), first = !st.f[tier - 1], r = K.reward(b.n), left = st.n < K.BN_DAILY;
    const got = { first, tier, material: b.material, ink: 0, paper: 0, shiori: 0, gp: 0, paid: first || left };
    if (!got.paid) return got;
    const h = K.idleRate(s), sec = 3600 * T.mul * (first ? 1 : 0.5);
    got.ink = Math.floor(h.ink * sec * loot0(b)); got.paper = Math.floor(h.paper * sec * loot0(b));
    if (first) { got.shiori = T.shiori; got.gp = T.gp; st.f[tier - 1] = 1; }
    if (left) st.n++; s.stat.bn = (s.stat.bn || 0) + 1; s.wins = (s.wins || 0) + 1;
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori; s.gp += got.gp;
    return got;
  }
  if (b.material && b.material.startsWith('mr:')) {
    const tier = +b.material.slice(3), T = K.MR[tier - 1], st = K.mrState(s, now), first = !st.f[tier - 1], left = st.n < K.MR_DAILY;
    const got = { first, tier, material: b.material, ink: 0, paper: 0, shiori: 0, sumi: 0, paid: first || left };
    if (!got.paid) return got;
    const h = K.idleRate(s), sec = 3600 * T.mul * (first ? 1 : 0.5);
    got.ink = Math.floor(h.ink * sec * loot0(b)); got.paper = Math.floor(h.paper * sec * loot0(b));
    if (first) { got.shiori = T.shiori; got.sumi = T.sumi; st.f[tier - 1] = 1; got.title = K.mrTitle(s); }
    if (left) st.n++; s.stat.mr = (s.stat.mr || 0) + 1; s.wins = (s.wins || 0) + 1;
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori; s.sumi += got.sumi;
    return got;
  }
  if (b.material && b.material.startsWith('wd:')) {
    const attr = b.material.slice(3), got = { ink: 0, paper: 0, shiori: 0, first: false, material: b.material, attr, bonus: K.wdBonus(s, attr) };
    if (K.wdLeft(s, now) <= 0) return got;
    if (s.wd.day !== K.day(now)) s.wd = { day: K.day(now), n: 0, a: {} }; s.wd.a = s.wd.a || {};
    const g = K.wdGain(s, attr, now); got.mul = K.wdMul(s, attr, now); s.stat.wd++; s.wd.n++; s.wd.a[attr] = 1;
    got.ink = g.ink; got.paper = g.paper; got.shiori = g.shiori; s.ink = K.num(s.ink + g.ink); s.paper = K.num(s.paper + g.paper); s.shiori += g.shiori;
    return got;
  }
  if (b.material) {
    const m = K.matRefresh(s, now), kind = b.material;
    const got = { ink: 0, paper: 0, shiori: 0, first: false, material: kind };
    if (m.n <= 0) return got;
    m.n--; got[kind] = K.matGain(s, kind); s[kind] = K.num(s[kind] + got[kind]);
    return got;
  }
  const loot = loot0(b);
  if (b.swarm) {
    const tier = b.swarm, r = K.reward(K.TIERS[tier - 1]), first = tier > (s.swarm.cleared || 0), sec = Math.round(b.t * 10) / 10;
    const best = s.swarm['t' + tier], record = !best || sec < best; if (record) s.swarm['t' + tier] = sec; if (first) s.swarm.cleared = tier;
    const got = { ink: Math.floor(r.ink * 1.5 * loot), paper: Math.floor(r.paper * 1.5 * loot), shiori: first ? 80 + tier * 20 : 0, first, kills: K.SWARM_WAVES * 6, sec, record };
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori; s.wins = (s.wins || 0) + 1;
    return got;
  }
  if (b.tower) {
    // 初めて踏破した階だけ報酬。能力が際限なく伸びないよう、ほうびは控えめにして記録と称号を中心にする
    const n = b.tower, first = n === s.tower + 1, r = K.reward(K.MAIN_MAX);
    const got = { ink: first ? Math.floor(r.ink * loot) : 0, paper: first ? Math.floor(r.paper * loot) : 0, shiori: first ? (n % 10 === 0 ? 300 : 20) : 0, first, tower: n, title: '' };
    if (first) { const before = K.towerTitle(s.tower); s.tower = n; s.wins = (s.wins || 0) + 1; if (K.towerTitle(n) !== before) got.title = K.towerTitle(n); }
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
    return got;
  }
  if (b.trial) {
    const { id, tier } = b.trial, r = K.reward(b.n), first = tier > (s.trial[id] || 0), have = s.charms[id] || 0;
    const copies = K.trialCopies(tier) * (first ? 2 : 1);
    const got = { ink: Math.floor(r.ink * 0.5 * loot), paper: Math.floor(r.paper * 0.5 * loot), shiori: 0, first, charm: id, copies, lvBefore: K.charmLv(have) };
    s.charms[id] = Math.min(K.charmNeed(K.CHARM_MAX - 1), have + copies); got.lvAfter = K.charmLv(s.charms[id]);
    s.trial[id] = Math.max(s.trial[id] || 0, tier); if (first) s.wins = (s.wins || 0) + 1; s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper);
    return got;
  }
  if (b.hidden) {
    const h = K.hidden(b.hidden), first = !s.beaten[h.id], r = K.reward(h.stage), k = first ? 5 : 1;
    const got = { ink: Math.floor(r.ink * k * loot), paper: Math.floor(r.paper * k * loot), shiori: first ? h.shiori : 0, first };
    if (h.ally && D.charById(h.ally)) { if (first || !s.chars[h.ally]) got.ally = K.giveChar(s, h.ally); // 版の更新前に倒していても、まだ持っていなければ再び倒したときに仲間になる
      else if (s.chars[h.ally]) { s.hd = s.hd || {}; if (s.hd[h.id] !== K.day(now)) { s.hd[h.id] = K.day(now); got.frag = K.fragAdd(s, h.ally, K.HID_FRAG); } } }
    s.beaten[h.id] = 1; if (first) s.wins = (s.wins || 0) + 1; s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
    return got;
  }
  if (b.diff) {
    const df = D.DIFFS[b.diff], key = ['', 'hard', 'vhard', 'nm'][b.diff], r = K.reward(s.rev ? K.MAIN_MAX : b.n), first = b.n > s[key];
    const got = { ink: Math.floor(r.ink * df.reward * loot), paper: Math.floor(r.paper * df.reward * loot), shiori: first ? (b.info.boss ? df.firstBoss : df.first) : 0, first: false, diff: b.diff, firstDiff: first };
    if (first) { s[key] = b.n; s.wins = (s.wins || 0) + 1; if (b.diff === 3) { got.sumi = b.info.boss ? 5 : 1; s.sumi += got.sumi; } }
    s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
    return got;
  }
  const first = b.n > s.cleared, r = K.reward(s.rev ? K.MAIN_MAX : b.n);
  const got = { ink: Math.floor(r.ink * loot), paper: Math.floor(r.paper * loot), shiori: 0, first };
  if (first && s.rev) { const vw = K.vowOf(s); got.sumi = Math.ceil(K.sumiDrop(b.n) * (1 + (vw ? vw.sumi : 0))); s.sumi += got.sumi; }
  if (first) { s.cleared = b.n; got.ink *= 3; got.paper *= 3; got.shiori = b.info.boss ? K.SHIORI_BOSS : K.SHIORI_FIRST; s.wins = (s.wins || 0) + 1; }
  else if (K.repeatLeft(s, now) > 0) {
    if (s.rep.day !== K.day(now)) s.rep = { day: K.day(now), n: 0 };
    s.rep.n++; got.shiori = K.SHIORI_REPEAT; s.wins = (s.wins || 0) + 1;
  }
  s.ink = K.num(s.ink + got.ink); s.paper = K.num(s.paper + got.paper); s.shiori += got.shiori;
  return got;
};
K.simulate = b => { let i = 0; while (!b.over && i++ < 3000) K.step(b, 0.1); return b.over === 1; };

// ---- 召喚の見せ方（結果は変えない。色は 1=銀 2=金 3=虹） ----
// colors：本の色の移り変わり（後ろほど高い。最後は必ず実際の最高レア）。confirm：★3確定の予告（★3があるときだけ）
K.showPlan = (out, rnd = Math.random) => {
  const best = Math.max(...out.map(x => x.rarity));
  const x = rnd();
  const colors = best === 3 ? (x < 0.35 ? [1, 2, 3] : x < 0.55 ? [1, 3] : x < 0.75 ? [2, 3] : [3]) : best === 2 ? (x < 0.5 ? [1, 2] : [2]) : [1];
  return { best, colors, confirm: best === 3 && rnd() < 0.4 };
};

// ---- 保存 ----
const sum = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h; };
K.encode = s => { const j = JSON.stringify(s); return JSON.stringify({ h: sum(j), d: j }); };
K.sanitize = (raw, now) => {
  const s = Object.assign(K.newState(now), raw);
  ['ink', 'paper', 'shiori', 'gp', 'cleared', 'pity', 'bank', 'rem', 'taps', 'pulls', 'wins', 'rev', 'sumi', 'tower', 'hard', 'vhard', 'nm'].forEach(k => s[k] = K.num(s[k]));
  s.cleared = Math.min(K.MAX_STAGE, Math.floor(s.cleared)); s.rev = Math.min(999, Math.floor(s.rev)); s.sumi = Math.floor(s.sumi); s.tower = Math.min(5000, Math.floor(s.tower)); s.hard = Math.min(s.cleared, Math.floor(s.hard)); s.vhard = Math.min(s.hard, Math.floor(s.vhard)); s.nm = Math.min(s.vhard, Math.floor(s.nm));
  const lg = Object.assign({ day: '', streak: 0, total: 0 }, s.login || {}); s.login = { day: String(lg.day || ''), streak: Math.min(9999, Math.floor(K.num(lg.streak))), total: Math.min(99999, Math.floor(K.num(lg.total))) }; s.sea = Object.fromEntries(D.SEASONS.map(x => { const q = (raw.sea || {})[x.id] || {}; return [x.id, { m: Math.min(15, Math.max(0, Math.floor(K.num(q.m)))), yn: Math.min(9999, Math.floor(K.num(q.yn))), best: Math.min(99999, Math.floor(K.num(q.best))), yrs: (Array.isArray(q.yrs) ? q.yrs : []).map(Number).filter(y => y > 2000 && y < 3000).slice(0, 50) }]; })); s.free = String(s.free || ''); { const f0 = raw.fs || {}; s.fs = { k: String(f0.k || ''), t: [0, 1].map(i => f0.t && f0.t[i] ? 1 : 0), pt: 0, day: String(f0.day || ''), n: Math.min(99, Math.floor(K.num(f0.n))) }; s.fsd = Object.fromEntries(D.FESTS.map(x => [x.id, Math.min(3, Math.floor(K.num((raw.fsd || {})[x.id])))]).filter(x => x[1] > 0)); const x0 = raw.xt || {}; s.xt = { f: [0, 1, 2].map(i => x0.f && x0.f[i] ? 1 : 0), best: [0, 1, 2].map(i => Math.min(99999, Math.floor(K.num(x0.best && x0.best[i])))) }; s.intro = Object.fromEntries(Object.keys(raw.intro && typeof raw.intro === 'object' ? raw.intro : {}).filter(k => k === 'bonus' || D.INTRO.some(m => m[1] === k)).map(k => [k, 1])); s.born = Math.max(0, Math.floor(K.num(raw.born))); } const wd = Object.assign({ day: '', n: 0 }, s.wd || {}); s.wd = { day: String(wd.day || ''), n: Math.min(99, Math.floor(K.num(wd.n))) }; s.stat = { wd: Math.floor(K.num((s.stat || {}).wd)) }; s.ach = Object.fromEntries(Object.keys(s.ach && typeof s.ach === 'object' ? s.ach : {}).filter(k => D.ACH.some(a => a[0] === k)).map(k => [k, 1]));
  const dq = Object.assign({ d: '', w: '', b: {}, wb: {}, got: {} }, s.dq || {}); s.dq = { d: String(dq.d || ''), w: String(dq.w || ''), b: dq.b && typeof dq.b === 'object' ? dq.b : {}, wb: dq.wb && typeof dq.wb === 'object' ? dq.wb : {}, got: dq.got && typeof dq.got === 'object' ? dq.got : {} };
  s.stat = { wd: Math.floor(K.num(s.stat && s.stat.wd)), ev: Math.floor(K.num(s.stat && s.stat.ev)), ds: Math.floor(K.num(s.stat && s.stat.ds)), ss: Math.floor(K.num(s.stat && s.stat.ss)), mr: Math.floor(K.num(s.stat && s.stat.mr)), bn: Math.floor(K.num(s.stat && s.stat.bn)) };
  const ss0 = raw.ss || {}; s.ss = { k: String(ss0.k || ''), t: [0, 1, 2, 3].map(i => ss0.t && ss0.t[i] ? 1 : 0), pt: Math.min(99999, Math.floor(K.num(ss0.pt))), day: String(ss0.day || ''), n: Math.min(99, Math.floor(K.num(ss0.n))), sh: Math.min(99, Math.floor(K.num(ss0.sh))) };
  const rd = raw.redo || {}; s.redo = { snap: typeof rd.snap === 'string' && rd.snap.length < 60000 ? rd.snap : null, after: Math.floor(K.num(rd.after, -1)) };
  const hp0 = raw.helper || {}; s.helper = { day: String(hp0.day || ''), id: D.charById(hp0.id) ? hp0.id : '' };
  s.rk = { xp: Math.min(1e9, Math.floor(K.num((raw.rk || {}).xp))), v: (raw.rk || {}).v >= 2 || !(K.num((raw.rk || {}).xp) > 0) ? 2 : 1 };
  s.rkCatch = null;
  { const g0 = raw.gpw || {}; s.gpw = { w: String(g0.w || ''), fr: Math.min(99, Math.floor(K.num(g0.fr))), su: Math.min(99, Math.floor(K.num(g0.su))) }; }
  { const w0 = raw.sw || {}; s.sw = { day: String(w0.day || ''), n: Math.min(99, Math.floor(K.num(w0.n))) }; }
  { const m0 = raw.mr || {}; s.mr = { day: String(m0.day || ''), n: Math.min(99, Math.floor(K.num(m0.n))), f: [0, 1, 2].map(i => m0.f && m0.f[i] ? 1 : 0) }; }
  { const b0 = raw.bn || {}; s.bn = { day: String(b0.day || ''), n: Math.min(99, Math.floor(K.num(b0.n))), f: [0, 1, 2].map(i => b0.f && b0.f[i] ? 1 : 0) }; }
  s.lim = {}; Object.keys(raw.lim || {}).slice(0, 40).forEach(k => { s.lim[String(k).slice(0, 30)] = Math.min(9999, Math.floor(K.num(raw.lim[k]))); });
  { const l0 = raw.lc || {}; s.lc = { got: Math.min(0x3fff, Math.floor(K.num(l0.got))), free: String(l0.free || '') }; }
  const ds0 = raw.ds || {}; s.emb = {}; D.EMBLEMS.forEach(em => { const r = Math.min(3, Math.floor(K.num((raw.emb || {})[em.id]))); if (r > 0) s.emb[em.id] = r; });
  const dtc = D.DESCENTS.map((_, i) => Math.max(ds0.f && ds0.f[i] ? 1 : 0, Math.min(4, Math.floor(K.num(ds0.tc && ds0.tc[i])))));
  s.ds = { tc: dtc, f: dtc.map(x => x > 0 ? 1 : 0), day: String(ds0.day || ''), n: Math.min(99, Math.floor(K.num(ds0.n))), fgd: String(ds0.fgd || '') };
  s.frag = Object.fromEntries(Object.keys(raw.frag || {}).filter(id => D.charById(id)).map(id => [id, Math.min(99, Math.max(0, Math.floor(K.num(raw.frag[id]))))]).filter(x => x[1] > 0));
  s.hd = Object.fromEntries(Object.keys(raw.hd || {}).filter(id => D.HIDDEN.some(h => h.id === id)).map(id => [id, String(raw.hd[id] || '')]));
  { const w0 = raw.wd || {}; s.wd = { day: String(w0.day || ''), n: Math.min(99, Math.floor(K.num(w0.n))), a: Object.fromEntries(Object.keys(D.ATTRS).filter(a => w0.a && w0.a[a]).map(a => [a, 1])) }; }
  const ev0 = raw.ev || {}; s.ev = { w: Math.floor(K.num(ev0.w, -1)), t: [0, 1, 2].map(i => ev0.t && ev0.t[i] ? 1 : 0) };
  const chars = {};
  for (const id in s.chars) {
    if (!D.charById(id)) continue; // 知らないキャラは読み飛ばす
    const o = Object.assign(c0(), s.chars[id]);
    o.stage = Math.min(2, Math.floor(K.num(o.stage))); o.aw = o.stage === 2 ? Math.min(K.AW_MAX, Math.floor(K.num(o.aw))) : 0;
    o.shu = o.shu && o.stage === 2 && D.SHU[id] ? 1 : 0;
    o.lv = Math.max(1, Math.min(K.cap(o), Math.floor(K.num(o.lv, 1))));
    o.lb = Math.min(K.LB_MAX, Math.floor(K.num(o.lb))); o.ult = Math.max(1, Math.min(35, Math.floor(K.num(o.ult, 1))));
    chars[id] = o;
  }
  s.chars = Object.keys(chars).length ? chars : K.newState(now).chars;
  const used = new Set();
  s.party = [0, 1, 2, 3, 4].map(i => { const id = (s.party || [])[i]; if (!id || !s.chars[id] || used.has(id)) return null; used.add(id); return id; });
  if (!s.party.some(Boolean)) s.party[0] = Object.keys(s.chars)[0];
  if (!(s.last > 0) || s.last > now) s.last = now;
  s.charms = Object.fromEntries(D.CHARMS.map(c => [c.id, Math.min(K.charmNeed(K.CHARM_MAX - 1), Math.floor(K.num(raw.charms && raw.charms[c.id])))]).filter(x => x[1] > 0));
  s.trial = Object.fromEntries(D.CHARMS.map(c => [c.id, Math.min(K.TIERS.length, Math.floor(K.num(raw.trial && raw.trial[c.id])))]).filter(x => x[1] > 0));
  const worn = new Set();
  s.wear = Object.fromEntries(Object.entries(raw.wear || {}).filter(([id, c]) => s.chars[id] && s.charms[c] && !worn.has(c) && worn.add(c)));
  s.pre = [0, 1, 2].map(i => { const a = raw.pre && raw.pre[i]; if (!Array.isArray(a)) return null; const used = new Set(); const l = [0, 1, 2, 3, 4].map(j => { const id = a[j]; if (!id || !s.chars[id] || used.has(id)) return null; used.add(id); return id; }); return l.some(Boolean) ? l : null; });
  const mat = raw.mat || { n: K.MAT_MAX, t: now };
  s.mat = { n: Math.min(K.MAT_MAX, Math.floor(K.num(mat.n))), t: mat.t > 0 && mat.t <= now ? mat.t : now };
  const rep = raw.rep || {};
  s.rep = { day: String(rep.day || ''), n: Math.min(K.REPEAT_DAILY, Math.floor(K.num(rep.n))) };
  s.myline = typeof raw.myline === 'string' ? raw.myline.slice(0, 40) : '';
  s.fresh = Object.fromEntries(Object.keys(s.fresh || {}).filter(id => s.chars[id]).map(id => [id, 1]));
  s.beaten = Object.fromEntries(D.HIDDEN.filter(h => s.beaten && s.beaten[h.id]).map(h => [h.id, 1]));
  s.rewrites = (s.rewrites || []).filter(r => D.REWRITES.some(x => x.id === r));
  s.expl = { t: K.num(s.expl && s.expl.t), ids: Array.isArray(s.expl && s.expl.ids) ? s.expl.ids.filter(id => s.chars[id] && !s.party.includes(id)).slice(0, 6) : [] };
  s.vow = D.VOWS.some(v => v.id === s.vow) ? s.vow : '';
  s.vowsDone = Object.fromEntries(D.VOWS.map(v => [v.id, Math.min(999, Math.floor(K.num(raw.vowsDone && raw.vowsDone[v.id])))]).filter(x => x[1] > 0));
  s.swarm = Object.fromEntries(Object.entries(s.swarm || {}).filter(([k, v]) => /^(cleared|t\d+)$/.test(k) && v > 0 && v < 1e6).map(([k, v]) => [k, K.num(v)]));
  s.secrets = Object.fromEntries(Object.keys(s.secrets || {}).filter(k => D.BONDS.some(b => b.secret && b.name === k)).map(k => [k, 1]));
  s.dojoFrac = Math.min(1, Math.max(0, K.num(s.dojoFrac)));
  s.shop = Object.fromEntries(D.SHOP.map(x => [x.id, Math.max(0, Math.min(K.SHOP_MAX, Math.floor(K.num(raw.shop && raw.shop[x.id]))))]));
  s.claimed = Object.fromEntries(D.QUESTS.map(x => [x.id, Math.floor(K.num(raw.claimed && raw.claimed[x.id]))]));
  K.rkCatchUp(s);
  return s;
};
K.decode = (text, now) => {
  const o = JSON.parse(text);
  if (sum(o.d) !== o.h) throw new Error('broken');
  return K.sanitize(JSON.parse(o.d), now);
};
K.save = (s, st) => { try { const old = st.getItem(KEY); if (old) { try { K.decode(old, Date.now()); st.setItem(BAK, old); } catch (e) {} } st.setItem(KEY, K.encode(s)); return true; } catch (e) { return false; } };
K.load = (st, now) => {
  for (const k of [KEY, BAK]) { try { const t = st.getItem(k); if (t) return K.decode(t, now); } catch (e) {} }
  return K.newState(now);
};
K.exportCode = s => btoa(unescape(encodeURIComponent(K.encode(s))));
K.importCode = (code, now) => K.decode(decodeURIComponent(escape(atob(code.trim()))), now);
// 圧縮したコード（SK2:）。長いデータでもコピーが軽い。古いコードも読める
K.ZIP_OK = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
const pipeBytes = async (bytes, T) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
const toB64 = u8 => { let b = ''; for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(b); };
const fromB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
K.exportCodeZ = async s => {
  if (!K.ZIP_OK()) return K.exportCode(s);
  return 'SK2:' + toB64(await pipeBytes(new TextEncoder().encode(K.encode(s)), CompressionStream));
};
K.importCodeZ = async (code, now) => {
  const t = String(code).replace(/\s+/g, '');
  if (!t.startsWith('SK2:')) return K.importCode(t, now);
  if (!K.ZIP_OK()) throw new Error('nozip');
  return K.decode(new TextDecoder().decode(await pipeBytes(fromB64(t.slice(4)), DecompressionStream)), now);
};
K.backupName = now => { const d = new Date(now); const p = n => String(n).padStart(2, '0'); return `sekai-kaikou-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.skbak`; };

g.K = K;
// 撃破の一幕：初めて倒すときだけ（K.finish の前に呼ぶ）
K.outroFor = (s, b, now) => {
  const m = String(b.material || '');
  if (m.startsWith('fs:') && +m.slice(3) === 1 && !K.fsState(s, now).t[0]) { const f = D.FESTS.find(x => x.id === b.fsId); return f && D.OUTRO.fest[f.id] ? { title: f.name + '「' + f.boss.name + '」', lines: D.OUTRO.fest[f.id], bg: f.boss.bg } : null; }
  if (m === 'ss:4' && !K.ssState(s, now).t[3]) { const r = K.seasonNow(now); return r && D.OUTRO.year[r.sea.id] ? { title: r.sea.name + '・二年目', lines: D.OUTRO.year[r.sea.id], bg: r.sea.boss.bg } : null; }
  if (m.startsWith('ds:') && K.dsTier(m) === 3 && K.dsTc(s, K.dsIdx(m)) <= 3) { const i = K.dsIdx(m), e = D.DESCENTS[i]; return { title: e.no + '「' + e.name + '」〈絶〉', lines: D.OUTRO.descent[i], bg: e.bg }; }
  return null;
};
// ---- 読者ランク ----
K.rkNeed = lv => 120 + lv * 70; // lv から lv+1 に上がるのに必要な経験
K.rkLv = s => { let xp = (s.rk && s.rk.xp) || 0, lv = 1; while (lv < D.READER_MAX && xp >= K.rkNeed(lv)) { xp -= K.rkNeed(lv); lv++; } return lv; };
K.rkInto = s => { let xp = (s.rk && s.rk.xp) || 0, lv = 1; while (lv < D.READER_MAX && xp >= K.rkNeed(lv)) { xp -= K.rkNeed(lv); lv++; } return { lv, xp, need: lv >= D.READER_MAX ? 0 : K.rkNeed(lv) }; };
K.rkTitle = lv => D.READER_TITLES[Math.min(D.READER_TITLES.length, Math.ceil(lv / 10)) - 1];
// 1.1.2：報酬を約3倍に。5の倍数で墨、10の倍数で交換ポイントと称号つきの専用報酬
K.rkReward = lv => ({ shiori: 300 + lv * 30 + (lv % 10 === 0 ? 3000 : 0) + (lv % 5 === 0 ? 900 : 0), paper: lv % 5 === 0 ? 500 * lv : 0, sumi: lv % 5 === 0 ? lv / 5 * 2 : 0, gp: lv % 10 === 0 ? lv * 30 : 0 });
K.rkSum = (a, b) => { const o = { shiori: 0, paper: 0, sumi: 0, gp: 0 }; for (let l = a; l <= b; l++) { const r = K.rkReward(l); for (const k in o) o[k] += r[k]; } return o; };
// 以前（1.1.1まで）の報酬。上がったぶんの差額を一度だけ渡すのに使う
K.rkRewardOld = lv => ({ shiori: 100 + lv * 12 + (lv % 10 === 0 ? 1000 : 0) + (lv % 5 === 0 ? 300 : 0), paper: lv % 5 === 0 ? 200 * lv : 0 });
K.rkCatchUp = s => { s.rk = s.rk || { xp: 0 }; if (s.rk.v >= 2) return null; s.rk.v = 2; const lv = K.rkLv(s); if (lv < 2) return null;
  const nw = K.rkSum(2, lv), o = { shiori: 0, paper: 0 }; for (let l = 2; l <= lv; l++) { const r = K.rkRewardOld(l); o.shiori += r.shiori; o.paper += r.paper; }
  const g = { lv, shiori: nw.shiori - o.shiori, paper: nw.paper - o.paper, sumi: nw.sumi, gp: nw.gp }; s.shiori += g.shiori; s.paper += g.paper; s.sumi += g.sumi; s.gp += g.gp; s.rkCatch = g; return g; };
K.rkAdd = (s, xp) => { s.rk = s.rk || { xp: 0 }; const from = K.rkLv(s); s.rk.xp = Math.min(1e9, s.rk.xp + Math.floor(xp)); const to = K.rkLv(s), out = { from, to, shiori: 0, paper: 0, sumi: 0, gp: 0 };
  for (let l = from + 1; l <= to; l++) { const r = K.rkReward(l); s.shiori += r.shiori; s.paper += r.paper; s.sumi += r.sumi; s.gp += r.gp; out.shiori += r.shiori; out.paper += r.paper; out.sumi += r.sumi; out.gp += r.gp; }
  return to > from ? out : null; };
{ const fin0 = K.finish; K.finish = (s, b, now) => { const got = fin0(s, b, now); if (got && b.over === 1) { const g = Math.floor((8 + Math.min(150, b.n || 0) * 0.6) * 1.5) * (got.first ? 3 : 1); const up = K.rkAdd(s, g); got.rkGain = g; if (up) got.rk = up; } return got; }; }
if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
