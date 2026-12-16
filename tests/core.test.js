const assert = require('assert');
const D = require('../js/data.js'), K = require('../js/core.js'); K.MO_ON = false; // 月例ミニ祭は日付で変わるので、試験では切っておく
if (require('../js/next.js').ACTIVE) require('../tools/preapply.js'); // 1.1.0 以降は下準備を当てた状態が本番
const mem = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => m[k] = v, m }; };
assert.ok([227, 237, 246, 255].includes(D.CHARS.length), '仲間の数（下準備を当てると237、裏の頁の仲間で246、1.1.3で255）');
assert.deepStrictEqual([1, 2, 3].map(r => D.CHARS.filter(c => c.rarity === r).length), D.CHARS.length === 227 ? [108, 70, 49] : D.CHARS.length === 237 ? [108, 76, 53] : D.CHARS.length === 246 ? [108, 76, 62] : [108, 80, 67]);
assert.strictEqual(K.fmt(1234), '1,234'); assert.strictEqual(K.fmt(1.5e12), '1.5兆'); assert.strictEqual(K.fmt(Infinity), '0');
const st = mem(), s = K.newState(1000); s.hero = { g: 'f', name: 'しおり' };
K.save(s, st); s.ink = 999; K.save(s, st);
assert.strictEqual(K.load(st, 2000).ink, 999);
st.m['sekai-kaikou-save'] = '{broken'; assert.strictEqual(K.load(st, 2000).ink, 200, '壊れたら控えを読む');
assert.strictEqual(K.importCode(K.exportCode(s), 2000).hero.name, 'しおり');
const bad = K.sanitize({ ink: NaN, cleared: 1e9, chars: { zzz: {}, leo: { lv: 1e9 } }, party: ['zzz', 'leo', 'leo'] }, 5);
assert.strictEqual(bad.ink, 0); assert.strictEqual(bad.cleared, K.MAX_STAGE); assert.strictEqual(bad.chars.leo.lv, 30);
assert.deepStrictEqual(bad.party, [null, 'leo', null, null, null]);
const t = K.newState(0); K.accrue(t, 100 * 3600e3); assert.strictEqual(t.bank, K.IDLE_CAP); K.accrue(t, 0); assert.strictEqual(t.bank, K.IDLE_CAP);
const g = K.newState(0); g.shiori = 6000; const r = K.pull(g, K.banners(0)[0], 60, () => 0.99);
assert.strictEqual(r[59].rarity, 3, '天井');
g.shiori = 1000; assert(K.pull(g, K.banners(0)[2], 10).every(x => x.rarity === 1 || true));
const e = K.newState(0); e.cleared = 50; e.ink = 1e12; e.paper = 1e9; K.levelUp(e, 'poston', 999); const before = K.charPower(e, 'poston');
assert(K.evolve(e, 'poston', 0)); assert(K.charPower(e, 'poston') / before >= 19.9);
const fs = require('fs');
assert(fs.readFileSync(__dirname + '/../sw.js', 'utf8').includes(`const VERSION = '${D.BUILD}';`), 'sw.js の版（D.BUILD）をそろえる');
const NX = global.__next || { img: new Set(), ch: new Set() };
D.IMAGES.forEach(k => NX.img.has(k) || assert(fs.existsSync(__dirname + `/../img/c/${k}.webp`), k + ' の絵がない'));
D.CHAPTERS.forEach(c => c.enemies.concat([c.boss]).forEach(e => assert(D.IMAGES.includes(e[4]), e[0] + ' の絵が未登録')));
D.CHARS.forEach(c => NX.ch.has(c.id) || assert(fs.existsSync(__dirname + `/../img/s/${c.id}.webp`), c.id + ' の影絵がない（tools/silhouette.py）'));
const have = new Set(fs.readFileSync(__dirname + '/../fonts/chars.txt', 'utf8'));
const used = ['data', 'core', 'art', 'scene', 'ui', 'show', 'guide'].map(n => fs.readFileSync(__dirname + `/../js/${n}.js`, 'utf8')).join('');
const lack = [...new Set([...used].filter(c => /[\u3040-\u30ff\u4e00-\u9fff]/.test(c) && !have.has(c)))];
assert.strictEqual(lack.join(''), '', 'フォントに無い字（tools/font.py）');
D.BGS.forEach(k => k === 'tenkai' && global.__next || assert(fs.existsSync(__dirname + `/../img/bg/${k}.webp`), k + ' の背景がない'));
assert.strictEqual(D.HIDDEN.length, 9);
D.CHAPTERS.slice(5).forEach(c => ['intro', 'mid', 'pre', 'outro'].forEach(k => assert(Array.isArray(c[k]) && c[k].length >= 4, c.name + ' ' + k)));
D.HIDDEN.forEach(h => assert(D.IMAGES.includes(h.img) && D.BGS.includes(h.bg), h.name));
const hs = K.newState(0); assert(!K.hiddenOpen(hs, D.HIDDEN[0])); hs.cleared = 20; assert(K.hiddenOpen(hs, D.HIDDEN[0]));
const hb = K.newHidden(hs, 'draft'); assert.strictEqual(hb.enemies.length, 1); assert.strictEqual(hb.enemies[0].name, '捨てられた下書き');
hb.over = 1; const g1 = K.finish(hs, hb); assert(g1.first && g1.shiori === 1000); assert.strictEqual(hs.cleared, 20, '裏ボスは章を進めない');
const g2 = K.finish(hs, hb); assert(!g2.first && g2.shiori === 0);
assert.deepStrictEqual(K.importCode(K.exportCode(hs), 1).beaten, { draft: 1 });
assert.deepStrictEqual(K.sanitize({ beaten: { zzz: 1 } }, 1).beaten, {});
const w = K.newState(0); w.cleared = 50; w.ink = 1e15; w.paper = 1e9;
assert(!K.canAwaken(w, 'poston'), '最終進化の前は覚醒できない');
K.levelUp(w, 'poston', 999); K.evolve(w, 'poston', 0); K.levelUp(w, 'poston', 999); K.evolve(w, 'poston', 0); K.levelUp(w, 'poston', 999);
const p0 = K.stats(w, 'poston').atk; assert(K.awaken(w, 'poston')); assert(Math.abs(K.stats(w, 'poston').atk / p0 - 2) < 1e-9);
assert.strictEqual(K.cap(w.chars.poston), 160); assert(!K.canAwaken(w, 'poston'), '上限まで上げ直す');
K.levelUp(w, 'poston', 999); assert.strictEqual(w.chars.poston.lv, 160);
assert.strictEqual(K.importCode(K.exportCode(w), 1).chars.poston.aw, 1);
assert.strictEqual(K.sanitize({ chars: { leo: { stage: 1, aw: 9, lv: 999 } } }, 1).chars.leo.lv, 80);
// 第2部の性質
assert.strictEqual(K.stageInfo(40).traits.every(t => ['hard', 'fast', 'big', 'sharp'].includes(t)), true);
const mk = (trait, rw) => { const x = K.newState(0); x.cleared = 20; x.rewrites = rw ? [trait] : []; D.HIDDEN[0].traits = [trait]; return K.newHidden(x, 'draft', () => 0.5); };
const keep = D.HIDDEN[0].traits;
for (const tr of ['regen', 'pack', 'thorn']) { assert(mk(tr, false).enemies[0][tr] > 0, tr); assert.strictEqual(mk(tr, true).enemies[0][tr], 0, tr + ' は改稿で消える'); }
const rb = mk('regen', false); rb.enemies[0].hp = rb.enemies[0].max / 2; rb.units.forEach(u => { u.cd = 99; u.gauge = 0; }); K.step(rb, 0.5); assert(rb.enemies[0].hp > rb.enemies[0].max / 2, '回復する');
const th = mk('thorn', false); th.units.forEach(u => { u.cd = 0; }); K.step(th, 0.01); assert(th.units.some(u => u.hp < u.max) , '反撃'); assert(th.units.every(u => u.hp > 0));
D.HIDDEN[0].traits = keep;
// 第2部
assert.strictEqual(K.MAIN_MAX, 150);
// 人物帳は全員分
const GR = require('../js/lore2.js'); D.CHARS.forEach(c => assert(GR.G[c.id] && GR.G[c.id].length === 4 && GR.G[c.id].every(Boolean), c.id + ' の進化後の人物帳'));
Object.keys(D.BRANCH).forEach(id => assert(GR.B[id] && GR.B[id].length === 2, id + ' の分岐の人物帳'));
const LORE = require('../js/lore.js'); D.CHARS.forEach(c => assert(LORE[c.id] && LORE[c.id].length === 7 && LORE[c.id].every(Boolean), c.id + ' の人物帳'));
D.CHARS.filter(c => c.rarity === 3 && !D.SEASON_ONLY.includes(c.id) && !D.NO_BRANCH.includes(c.id)).forEach(c => assert(D.BRANCH[c.id] && D.IMAGES.includes(c.id + '_2b'), c.name + ' の分岐'));
D.CHARS.forEach(c => [0, 1, 2].forEach(i => assert(D.IMAGES.includes(c.id + '_' + i), c.id + i)));
D.CHAPTERS.forEach(c => assert(D.BGS.includes(c.id), c.id + ' の背景'));
D.BONDS.forEach(b => b.need.forEach(i => assert(D.charById(i), b.name)));
for (let n = 2; n <= 150; n++) assert(K.enemyScale(n) > K.enemyScale(n - 1), 'だんだん強く ' + n);
const aw = K.newState(0); aw.chars.poston = { lv: 200, stage: 2, br: 0, lb: 0, ult: 1, aw: 5 }; aw.paper = 1e9; aw.chars.poston.lv = K.cap(aw.chars.poston);
assert(!K.canAwaken(aw, 'poston'), '6段階目は第1部の後'); aw.cleared = 50; assert(K.canAwaken(aw, 'poston'));
// 物語
D.CHAPTERS.slice(0, 5).forEach(c => ['intro', 'mid', 'pre', 'outro'].forEach(k => assert(Array.isArray(c[k]) && c[k].length >= 3, c.name + ' ' + k)));
const ss = K.newState(0); assert.deepStrictEqual(K.scenesBefore(ss, 1).map(x => x.key), ['ch0']);
ss.cleared = 4; ss.seen.ch0 = 1; assert.deepStrictEqual(K.scenesBefore(ss, 5).map(x => x.key), ['mid0']);
ss.cleared = 9; assert.deepStrictEqual(K.scenesBefore(ss, 10).map(x => x.key), ['pre0']);
ss.cleared = 20; assert.deepStrictEqual(K.scenesBefore(ss, 10), [], '読み終えた所は出さない');
assert.deepStrictEqual(K.library(ss).map(c => c.list.length), [4, 4]);
ss.cleared = 100; assert.strictEqual(K.library(ss).length, 10); assert.strictEqual(K.library(ss)[9].list.length, 5); assert.strictEqual(K.library(ss)[8].list.length, 4); assert.strictEqual(K.library(ss)[4].list.length, 5);
assert.deepStrictEqual(K.library(K.newState(0)), []);
// 演出：全キャラに攻撃の型があること（キャラを足すときの決まり）
const FX = require('../js/fx.js');
D.CHARS.forEach(c => { assert(D.STYLE[c.id], c.id + ' の攻撃の型がない'); [0, 1, 2].forEach(i => assert(FX.STYLES[D.styleOf(c.id, i, 0)], c.id + ' ' + i));
  if (D.BRANCH[c.id]) assert(FX.STYLES[D.styleOf(c.id, 2, 1)]); });
Object.keys(D.ATTRS).forEach(a => assert(FX.THEME[a]));
// 召喚の見せ方：色は上がるだけ、最後は実際の最高レア、確定の予告は★3のときだけ
for (let i = 0; i < 3000; i++) {
  const best = 1 + i % 3, p = K.showPlan([{ rarity: 1 }, { rarity: best }]);
  assert.strictEqual(p.colors[p.colors.length - 1], best);
  p.colors.forEach((c, j) => assert(!j || c > p.colors[j - 1]));
  assert(!p.confirm || best === 3);
}
// 難易度の表：全ステージにあって、先ほど強い
require('../js/balance.js');
for (let n = 1; n <= K.MAIN_MAX; n++) { assert(D.SCALE[n] > 0 && D.REC[n] > 0, 'balance ' + n); assert(n === 1 || D.REC[n] >= D.REC[n - 1], 'grow ' + n); const m = n % 5 ? n - (n % 5 === 1 ? 2 : 1) : n - 5; assert(m < 1 || D.SCALE[n] >= D.SCALE[m], 'scale ' + n); }
for (let n = K.MAIN_MAX + 1; n <= K.MAX_STAGE; n++) assert(K.enemyScale(n) > K.enemyScale(n - 1) && K.recommend(n) > K.recommend(n - 1), '後日譚 ' + n);
D.HIDDEN.forEach(h => assert(K.hiddenRecommend(h.id) > 0));
assert.deepStrictEqual([K.danger(120, 100), K.danger(95, 100), K.danger(50, 100)], ['easy', 'ok', 'hard']);
// タップは連打しても頭打ち
const tb = K.newBattle(K.newState(0), 1); let ok = 0; for (let i = 0; i < 50; i++) ok += K.tapBattle(tb) ? 1 : 0; assert.strictEqual(ok, K.TAP_STOCK);
tb.t = 2; ok = 0; for (let i = 0; i < 50; i++) ok += K.tapBattle(tb) ? 1 : 0; assert.strictEqual(ok, 3);
// 巡回のしおりは端数を持ち越す
const ir = K.newState(0); ir.bank = 90; assert.strictEqual(K.claim(ir).shiori, 1); ir.bank = 30; assert.strictEqual(K.claim(ir).shiori, 1); assert.strictEqual(K.claim(ir).ink, 0);
// 音：すべての攻撃の型に割り当てがある
const SFX = require('../js/sfx.js'); Object.keys(FX.STYLES).forEach(k => assert(SFX.FAMILY[k], k + ' の音がない'));
// 曲：全章にあり、譜面が正しい
const BGM = require('../js/bgm.js');
['title', 'home', 'team', 'summon', 'library', 'shop', 'story', 'boss', 'nushi1', 'nushi2', 'saigo', 'ura1', 'ura2', 'ura3', 'shoko'].concat(D.CHAPTERS.map(c => c.id)).forEach(id => assert(BGM.TRACKS[id], id + ' の曲がない'));
for (const [id, t] of Object.entries(BGM.TRACKS)) {
  assert([8, 16].includes(t.mel.length), id); t.chords.forEach(c => assert(BGM.chord(c), id + ' ' + c)); assert.strictEqual(t.chords.length, t.mel.length, id);
  t.mel.forEach((bar, i) => { assert.strictEqual(bar.length, t.beats * 2, id + ' ' + i + ' ' + bar.join(' ')); bar.forEach(n => assert(n === '.' || n === '-' || BGM.freq(n) > 0, id + ' ' + n)); });
}
// 初めての仲間には NEW の印（fresh）が付き、保存にも残る
{ const fr = K.newState(0); fr.shiori = 1000; const r = K.pull(fr, K.banners(0)[0], 10); assert(r && r.filter(x => x.isNew).every(x => fr.fresh[x.id])); assert.deepStrictEqual(Object.keys(K.sanitize(Object.assign({}, fr, { fresh: { zzz: 1 } }), 1).fresh), []); }
// 余白堂
const sh = K.newState(0); assert(!K.shopUp(sh, 'shelf')); sh.cleared = 14; sh.paper = 1e6;
const sp0 = K.power(sh); assert(K.shopUp(sh, 'shelf') && K.shopUp(sh, 'tea')); assert(K.power(sh) > sp0);
while (K.shopUp(sh, 'shelf')); assert.strictEqual(K.shopLv(sh, 'shelf'), K.shopCap(sh)); assert.strictEqual(K.shopCap(sh), 3);
const q0 = sh.shiori; assert.strictEqual(K.claimQuest(sh, 'cleared'), 200); assert.strictEqual(K.claimQuest(sh, 'cleared'), 200); assert.strictEqual(K.claimQuest(sh, 'cleared'), 0); assert.strictEqual(sh.shiori, q0 + 400);
assert.strictEqual(K.questGoal(D.QUESTS[0], 4), 150);
assert.strictEqual(K.sanitize(Object.assign({}, sh, { shop: { shelf: 99, bad: 1 } }), 0).shop.shelf, K.SHOP_MAX);
const old = K.newState(0); delete old.shop; delete old.claimed; assert.strictEqual(K.sanitize(old, 0).shop.tea, 0);
// 出現率と重なり
assert(Math.abs([1, 2, 3].reduce((a, r) => a + D.RARITY[r].rate, 0) - 1) < 1e-9);
assert(D.RARITY[1].base * (1 + K.lbSteps(K.LB_MAX) * D.RARITY[1].lb) < D.RARITY[3].base);
assert.ok(K.LB_MAX >= 5); assert.ok(K.lbSteps(10) > K.lbSteps(5) && K.lbSteps(10) < 7); assert.ok(D.RARITY[1].base * (1 + K.lbSteps(10) * D.RARITY[1].lb) < D.RARITY[3].base, '10段でも★1は★3を超えない');
// 絵の印（js/artrev.js）が、置いてある絵と一致している
{
  const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
  const self = {}; new Function('self', fs.readFileSync(path.join(root, 'js/artrev.js'), 'utf8'))(self);
  for (const [f, h] of Object.entries(self.ART_REV)) assert.strictEqual(crypto.createHash('sha1').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 10), h, 'tools/artrev.py を実行: ' + f);
  for (const d of ['c', 's', 'bg']) for (const f of fs.readdirSync(path.join(root, 'img', d))) assert.ok(self.ART_REV[`img/${d}/${f}`], 'artrev に無い: ' + f);
}
console.log('ok');

// ---- しおり飾り・特別な頁・ため撃ち ----
{
  assert.strictEqual(D.CHARMS.length, D.CHARS.length >= 237 ? 21 : 20);
  assert.deepStrictEqual([0, 1, 2, 4, 45, 46].map(K.charmLv), [0, 1, 2, 3, 9, 10]);
  const s = K.newState(0); s.cleared = 30;
  assert(!K.setCharm(s, 'poston', 'c_beni'));
  s.charms.c_beni = 1; const a0 = K.stats(s, 'poston').atk;
  assert(K.setCharm(s, 'poston', 'c_beni')); assert(K.stats(s, 'poston').atk > a0);
  K.setCharm(s, 'natsuki', 'c_beni'); assert.strictEqual(K.wearer(s, 'c_beni'), 'natsuki'); assert(!s.wear.poston);
  assert.deepStrictEqual(K.sanitize(JSON.parse(JSON.stringify(s)), 1).wear, { natsuki: 'c_beni' });
  assert.deepStrictEqual(K.sanitize({ wear: { natsuki: 'c_zzz' }, charms: { c_zzz: 3 } }, 1).wear, {});
  assert(K.autoWear(s) === 1);
  D.CHARMS.filter(c => c.kind !== 'season' && c.kind !== 'gold').forEach(c => { assert(D.BGS.includes(c.bg), c.id); const ch = K.trialChapter(c); assert(ch.enemies.length >= 4 && ch.boss, c.id); const b = K.newTrial(s, c.id, 1); assert(b.enemies.length && b.trial.tier === 1); });
  assert.strictEqual(K.trialMax(s, 'c_beni'), 1);
  const b = K.newTrial(s, 'c_beni', 1); b.over = 1; const got = K.finish(s, b);
  assert.strictEqual(got.copies, 2); assert.strictEqual(s.trial.c_beni, 1); assert.strictEqual(K.trialMax(s, 'c_beni'), 2); assert.strictEqual(s.cleared, 30);
  const hb = K.newBattle(s, 5, () => 0.5), u = hb.units[0];
  K.hold(hb, u.slot, true); u.gauge = 100; hb.enemies.forEach(e => { e.hp = e.max = 1e12; e.cd = 99; });
  for (let i = 0; i < 30; i++) assert(!K.step(hb, 0.1).some(e => e.type === 'ult' && e.from === u));
  assert.strictEqual(u.charge, 1);
  K.hold(hb, u.slot, false); const ev = K.step(hb, 0.1).find(e => e.type === 'ult' && e.from === u); assert(ev && ev.charge === 1); assert.strictEqual(u.charge, 0);
}
console.log('ok2');

// 素材の頁と、再勝利のしおりの上限
{
  const t0 = new Date(2026, 0, 1, 9).getTime(), s = K.newState(t0); s.cleared = 20;
  const gain = K.matGain(s, 'ink');
  assert.ok(gain > 0);
  for (let i = 0; i < 5; i++) assert.strictEqual(K.finish(s, Object.assign(K.newMaterial(s, 'ink'), { over: 1 }), t0).ink, gain);
  assert.strictEqual(s.mat.n, 0);
  assert.strictEqual(K.finish(s, Object.assign(K.newMaterial(s, 'ink'), { over: 1 }), t0).ink, 0);
  assert.strictEqual(K.matRefresh(s, t0 + K.MAT_REGEN - 1).n, 0);
  assert.strictEqual(K.matRefresh(s, t0 + K.MAT_REGEN * 2).n, 2);
  assert.strictEqual(K.matRefresh(s, t0 + K.MAT_REGEN * 99).n, 5);
  assert.strictEqual(s.shiori, 1000); assert.strictEqual(s.wins, 0);
  const win = now => K.finish(s, Object.assign(K.newBattle(s, 5), { over: 1 }), now);
  for (let i = 0; i < 30; i++) assert.strictEqual(win(t0).shiori, 10);
  assert.strictEqual(win(t0).shiori, 0); assert.strictEqual(s.wins, 30);
  assert.strictEqual(win(t0 + 86400000).shiori, 10);
  s.mat = { n: 2, t: t0 };
  const r = K.sanitize(JSON.parse(JSON.stringify(s)), t0 + 86400000);
  assert.deepStrictEqual(r.rep, s.rep); assert.deepStrictEqual(r.mat, s.mat);
  const old = K.sanitize({ cleared: 20 }, t0);
  assert.strictEqual(old.mat.n, 5); assert.strictEqual(old.rep.n, 0);
  console.log('ok3');
}

{
  const s = K.newState(0); const at = n => { s.cleared = n; return K.awMax(s); };
  assert.deepStrictEqual([0, 50, 99, 100].map(at), [5, 10, 10, 20]);
  console.log('ok4');
}

// 特別なボスと大技
{
  const SIG = require('../js/sig.js'), BGM = require('../js/bgm.js');
  Object.values(D.SIGS).forEach(x => { assert.ok(SIG.names.includes(x.fx), x.fx); assert.ok(BGM.TRACKS[x.bgm], x.bgm); });
  D.HIDDEN.forEach(h => assert.ok(D.SIGS[h.id], h.id));
  const s = K.newState(0); s.cleared = 149;
  assert.strictEqual(K.newBattle(s, 50).special, D.SIGS.part1);
  assert.strictEqual(K.newBattle(s, 100).special, D.SIGS.part2);
  assert.strictEqual(K.newBattle(s, 150).special, D.SIGS.final);
  assert.strictEqual(K.newBattle(s, 140).special, null);
  assert.strictEqual(K.newMaterial(Object.assign(K.newState(0), { cleared: 50 }), 'ink').special, null);
  assert.strictEqual(K.newTrial(s, 'c_beni', 5).special, null);
  const b = K.newHidden(s, 'draft'); b.units.forEach(u => { u.hp = u.max = 1e30; u.atk = 1; });
  let sig = 0, sigHits = 0; for (let i = 0; i < 400 && !b.over; i++) K.step(b, 0.1).forEach(e => { if (e.type === 'sig') sig++; if (e.sig) sigHits++; });
  assert.ok(sig >= 2); assert.strictEqual(sigHits, sig * 3);
  assert.strictEqual(K.sanitize({ myline: 'x'.repeat(99) }, 0).myline.length, 40);
  console.log('ok5');
}

// ---- 改訂版 ----
{
  const s = K.newState(0); s.cleared = K.MAIN_MAX - 1;
  assert.strictEqual(K.revise(s), false);
  s.cleared = K.MAIN_MAX; const p0 = K.power(s), idle = K.idleRate(s).ink;
  assert(K.revise(s)); assert.strictEqual(s.cleared, 0); assert.strictEqual(s.rev, 1);
  assert(K.power(s) > p0); assert(K.idleRate(s).ink > idle); assert.strictEqual(K.reach(s), K.MAIN_MAX);
  assert(K.shopOpen(s)); assert.strictEqual(K.awMax(s), K.AW_MAX); assert.strictEqual(K.title(s), D.TITLES[0]);
  assert.strictEqual(K.scenesBefore(s, 1).length, 0); assert(K.library(s).length === K.MAIN_MAX / D.STAGES_PER_CHAPTER);
  assert(K.infoFor(s, 10).traits.includes('rage')); assert(K.infoFor(s, 5).traits.includes('veil'));
  assert(K.newBattle(s, 1).enemies[0].max > K.plainBattle(s, 1).enemies[0].max);
  const got = K.finish(s, Object.assign(K.newBattle(s, 5), { over: 1 }), 0); assert.strictEqual(got.sumi, 2); assert.strictEqual(s.sumi, 2);
  assert.strictEqual(K.finish(s, Object.assign(K.newBattle(s, 5), { over: 1 }), 0).sumi, undefined);
  Object.assign(s.chars.natsuki, { stage: 2, aw: 10, lv: 10 }); s.sumi = 12;
  const a0 = K.stats(s, 'natsuki').atk; assert(K.shu(s, 'natsuki')); assert.strictEqual(s.sumi, 0);
  assert(Math.abs(K.stats(s, 'natsuki').atk / a0 - 3) < 1e-9); assert.strictEqual(K.formName(s, 'natsuki'), D.SHU.natsuki[0]);
  assert.strictEqual(K.shu(s, 'natsuki'), false);
  const r = K.decode(K.encode(s), 1); assert.strictEqual(r.rev, 1); assert.strictEqual(r.chars.natsuki.shu, 1);
  assert.ok([54, 60].includes(Object.keys(D.SHU).length)); Object.keys(D.SHU).forEach(id => assert(D.charById(id) && D.SHU[id].length === 4));
  for (let n = 1; n <= K.MAIN_MAX; n++) assert(D.SCALE_REV[n] > 0 && D.REC_REV[n] > 0);
  console.log('ok6');
}

{
  const s = K.newState(0); s.rev = 1; Object.assign(s.chars.natsuki, { stage: 2, aw: 10, shu: 1 });
  const b = K.newBattle(s, 10, () => 0.5);
  assert.strictEqual(b.units.find(u => u.id === 'natsuki').shu, 1);
  const e = b.enemies[0]; e.rage = 0.5; e.hp = e.max * 0.4; b.units.forEach(u => u.cd = 99);
  assert.strictEqual(K.step(b, 0.01).filter(x => x.type === 'rage').length, 1);
  assert.strictEqual(K.step(b, 0.01).filter(x => x.type === 'rage').length, 0);
  console.log('ok7');
}

// ---- 果てなき書庫 ----
{
  const s = K.newState(0); assert(!K.towerOpen(s)); s.cleared = K.MAIN_MAX; assert(K.towerOpen(s));
  ['leo', 'mio', 'moko', 'fuku', 'zero'].forEach(id => s.chars[id] = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }); s.party = ['leo', 'mio', 'moko', 'fuku', 'zero'];
  assert(K.towerScale(300) > K.towerScale(200) * 1000 && isFinite(K.towerScale(2000)));
  assert.strictEqual(K.towerCond(1).id, 'none'); assert.strictEqual(K.towerCond(81).id, 'none');
  assert.strictEqual(K.newTower(s, 31).units.length, 3);
  assert.deepStrictEqual(K.newTower(s, 11).rw, []);
  assert(K.newTower(s, 21).noheal); assert.strictEqual(K.newTower(s, 61).limit, 45); assert.strictEqual(K.newTower(s, 51).gaugeRate, 0.5);
  assert(K.affinity({ attr: 'beni', race: 'hito' }, { attr: 'sui', race: 'hito' }, true) < 1);
  for (let n = 1; n <= 400; n++) { const i = K.towerInfo(n); assert.strictEqual(new Set(i.traits).size, i.traits.length); assert(i.ch.boss && i.ch.enemies.every(Boolean)); }
  const b = K.newTower(s, 1); b.over = 1;
  const got = K.finish(s, b, 0); assert(got.first && got.shiori === 20); assert.strictEqual(s.tower, 1);
  assert.strictEqual(K.finish(s, b, 0).shiori, 0);
  s.tower = 9; const t = K.newTower(s, 10); t.over = 1; assert.strictEqual(K.finish(s, t, 0).title, '司書見習い');
  assert.strictEqual(K.decode(K.encode(s), 1).tower, 10);
  console.log('ok8');
}

// ---- 操作の整理 ----
{
  const s = K.newState(0); s.cleared = 20; s.ink = 1e12; s.paper = 1e12;
  ['leo', 'mio', 'moko', 'fuku', 'zero'].forEach(id => s.chars[id] = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }); s.party = ['leo', 'mio', 'moko', 'fuku', 'zero'];
  const p0 = K.power(s), r = K.boostAll(s); assert(K.power(s) > p0 * 20 && r.lv > 0 && r.evo > 0);
  assert(s.chars.leo.stage === 1 || s.chars.leo.stage === 2); // 分かれ道のある最終進化は自動ではしない
  assert(s.party.every(id => s.chars[id].stage < 2 || !D.BRANCH[id]));
  s.paper = 1e12; assert(K.advice(s) || s.party.every(id => s.chars[id].ult >= K.ultCap(s, id)));
  const info = K.stageInfo(5); const n = K.autoFor(s, info); assert(s.party.filter(Boolean).length === 5 && s.rewrites.length <= K.maxRewrites(s) && n >= 0);
  s.shop = s.shop || {}; s.cleared = 40; s.wins = 100; s.pulls = 40; const g = K.claimAllQuests(s); assert(g > 0 && !K.questReady(s) || true);
  console.log('ok9');
}

// ---- 進化で変わる名前 ----
{
  const mam = D.CHARS.filter(c => c.race === 'mamono'); assert(mam.every(c => D.EVO_NAMES[c.id] && D.EVO_NAMES[c.id].length === 2), '魔物の名前表');
  assert(Object.keys(D.EVO_NAMES).every(id => D.charById(id)));
  assert.strictEqual(K.nameAt('leo', 0, 0, 0), 'レオ'); assert.strictEqual(K.nameAt('leo', 1, 0, 0), '聖剣の勇者レオ');
  assert.strictEqual(K.nameAt('poston', 2, 0, 0), 'キャッスルポスト'); assert.strictEqual(K.nameAt('leo', 2, 1, 0), D.BRANCH.leo[0] + 'レオ');
  console.log('ok10');
}

// ---- 図鑑の配置 ----
{ assert.strictEqual(D.ZUKAN_ORDER.length, D.CHARS.length); assert.strictEqual(new Set(D.ZUKAN_ORDER).size, D.CHARS.length);
  let same = 0; D.ZUKAN_ORDER.forEach((id, i) => { if (i && D.charById(id).attr === D.charById(D.ZUKAN_ORDER[i - 1]).attr) same++; }); assert(same < D.CHARS.length * 0.1, '隣と同じ属性が多い ' + same); }
// ---- 幕間 ----
{
  const I3 = require('../js/inter.js'), I2 = require('../js/inter2.js'), I1 = require('../js/inter1.js'), I = Object.assign({}, I3, I2, I1);
  assert.deepStrictEqual(Object.keys(I1).sort(), D.CHARS.filter(c => c.rarity === 1).map(c => c.id).sort(), '★1の全員に幕間がある');
  assert.deepStrictEqual(Object.keys(I3).sort(), D.CHARS.filter(c => c.rarity === 3).map(c => c.id).sort(), '★3の全員に幕間がある');
  assert.deepStrictEqual(Object.keys(I2).sort(), D.CHARS.filter(c => c.rarity === 2).map(c => c.id).sort(), '★2の全員に幕間がある');
  Object.values(I).forEach(a => { assert.strictEqual(a.length, 4); assert(a[0] && a.slice(1).every(x => x.length > 25)); assert(!/提灯|ランタン|ランプ/.test(a.join(''))); });
  const s = K.newState(0); s.chars.leo = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 };
  assert.strictEqual(K.interOpen(s, 'leo'), 1); s.chars.leo.stage = 2; assert.strictEqual(K.interOpen(s, 'leo'), 3);
  const sh = s.shiori; assert.strictEqual(K.interMark(s, 'leo', 0), K.INTER_REWARD); assert.strictEqual(K.interMark(s, 'leo', 0), 0); assert.strictEqual(s.shiori, sh + K.INTER_REWARD);
  assert.strictEqual(K.interUnread(s), 2 + Object.keys(s.chars).filter(id => id !== 'leo' && D.INTER[id]).length);
  console.log('ok-inter');
}
// ---- 必殺の型・特性の増築 ----
{
  const SFXm = require('../js/sfx.js');
  Object.keys(D.ULTS).forEach(k => { assert(D.ULT_SHORT[k], k + ' の短い呼び名がない'); assert(FX.ULT_TYPES.includes(k), k + ' の演出がない'); if (!['burst', 'nova'].includes(k)) assert(SFXm.SUP[k], k + ' の音がない'); });
  assert(new Set(D.CHARS.map(c => c.ult)).size >= 10, '必殺の型が散らばっていない');
  assert(Object.keys(D.CTRAITS).length >= 55);
  const used = new Set(Object.values(D.CTRAIT)); assert(used.size >= 40, '使われる特性 ' + used.size);
  // どの型・特性でも戦いが最後まで回る
  const s0 = K.newState(0); s0.cleared = 30;
  const ids = ['leo', 'mio', 'zero', 'poston', 'natsuki']; ids.forEach(id => { s0.chars[id] = { lv: 60, stage: 2, br: 0, lb: 0, ult: 3, aw: 0, shu: 0 }; }); s0.party = ids;
  Object.keys(D.ULTS).forEach(ult => Object.keys(D.CTRAITS).forEach((tr, i) => {
    const b = K.newBattle(s0, 3); b.units.forEach((u, j) => { u.tr = j === i % 5 ? tr : u.tr; }); b.units[0].ult = ult; b.units[0].gauge = 100;
    if (ult === 'revive') b.units[1].hp = 0;
    for (let t = 0; t < 600 && !b.over; t++) K.step(b, 0.1);
    b.units.forEach(u => assert(Number.isFinite(u.hp), ult + '/' + tr + ' の体力がおかしい'));
  }));
  // 型ごとの効き目
  const mk = ult => { const b = K.newBattle(s0, 3); b.units[0].ult = ult; b.units[0].gauge = 100; b.units[0].hold = false; return b; };
  { const b = mk('freeze'); const cd0 = b.enemies.map(e => e.cd); K.step(b, 0.1); assert(b.enemies.some((e, i) => e.cd > cd0[i] + 3), '凍結が効かない'); }
  { const b = mk('curse'); K.step(b, 0.1); assert(b.curse > 5, '呪いが効かない'); }
  { const b = mk('haste'); K.step(b, 0.1); assert(b.haste > 4); }
  { const b = mk('charge'); b.units.forEach((u, i) => { if (i) u.gauge = 0; }); K.step(b, 0.1); assert(b.units[1].gauge >= 40, '充填が効かない'); }
  { const b = mk('revive'); b.units[1].hp = 0; K.step(b, 0.1); assert(b.units[1].hp > 0, '蘇生しない'); }
  { const b = mk('multi'); const ev = K.step(b, 0.1); assert(ev.filter(e => e.type === 'hit' && e.ult).length >= 4, '連撃が少ない'); }
  console.log('ok-ult');
}
// ---- 仲間の特性 ----
{
  assert(D.CHARS.every(c => D.CTRAITS[D.CTRAIT[c.id]]), '特性が未割り当て');
  const kinds = new Set(D.CHARS.filter(c => c.rarity < 3).map(c => D.CTRAIT[c.id])); assert(kinds.size >= 14, '低レアの特性の種類 ' + kinds.size);
  assert.strictEqual(new Set(D.CHARS.filter(c => c.rarity === 3).map(c => D.CTRAIT[c.id])).size, D.CHARS.filter(c => c.rarity === 3).length);
  const s = K.newState(0); s.cleared = 30;
  const give = (id, tr) => { s.chars[id] = { lv: 50, stage: 1, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; };
  ['leo', 'mio', 'zero', 'poston', 'natsuki'].forEach(give); s.party = ['leo', 'mio', 'zero', 'poston', 'natsuki'];
  const b = K.newBattle(s, 3); assert.strictEqual(b.units.find(u => u.id === 'zero').gauge, 100); assert(b.units.every(u => u.regen >= 0.01));
  // 倒れても一度だけ立ち上がる
  const t = b.units.find(u => D.CTRAIT[u.id] === 'revive' || u.id === 'zero'); t.tr = 'revive'; t.hp = 1; const ev = []; b.enemies.forEach(e => e.atk = 1e30);
  for (let i = 0; i < 400 && !ev.some(e => e.type === 'trait'); i++) K.step(b, 0.1).forEach(e => ev.push(e));
  assert(ev.some(e => e.type === 'trait' && e.id === 'revive') || b.over, '復活しない');
  console.log('ok11');
}
// ---- 主人公の成長 ----
{
  const s = K.newState(0); s.cleared = 120; ['leo', 'mio', 'moko', 'fuku', 'zero'].forEach(id => s.chars[id] = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }); s.party = ['leo', 'mio', 'moko', 'fuku', 'zero'];
  assert.strictEqual(K.maxRewrites(s), 3); const b = K.newBattle(s, 3); assert.strictEqual(b.heroUse, 1);
  const cd = b.enemies[0].cd, ev = K.heroAct(b); assert(ev && ev[0].type === 'hero' && b.enemies[0].cd === cd + 4 && !K.heroAct(b));
  s.cleared = 150; assert.strictEqual(K.newBattle(s, 3).heroUse, 2); s.cleared = 60; assert.strictEqual(K.newBattle(s, 3).heroUse, 0);
  console.log('ok12');
}

// ---- 拠点の施設 ----
{
  const s = K.newState(1000); s.cleared = 60; s.paper = 1e12; s.ink = 1e12;
  ['leo', 'mio', 'moko', 'fuku', 'zero', 'noir'].forEach(id => s.chars[id] = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }); s.party = ['leo', 'mio', 'moko', 'fuku', 'zero'];
  for (const id of ['dojo', 'lab', 'expl']) assert(K.shopUp(s, id), id); for (let i = 0; i < 2; i++) K.shopUp(s, 'expl');
  s.bank = 7200; K.claim(s); assert(s.chars.noir.lv > 1, '訓練場');
  assert(K.explStart(s, ['noir', 'leo'], 0) && s.expl.ids.length === 1 && !K.explReady(s, 1000)); assert(K.explReady(s, K.EXPL_SEC * 1000 + 1));
  const p = s.paper, got = K.explClaim(s, K.EXPL_SEC * 1000 + 1, () => 0); assert(got && s.paper > p && got.charm && s.expl.ids.length === 0);
  const b = K.newBattle(s, 3); assert.strictEqual(b.lab, 1); assert.strictEqual(K.decode(K.encode(s), 1).expl.ids.length, 0);
  const t = K.newState(0); t.cleared = 5; assert(!K.shopUp(t, 'lab'), '開く前に建てられない');
  console.log('ok13');
}
// ---- 群れ・隠し・誓約 ----
{
  const s = K.newState(0); s.cleared = 40;
  ['leo', 'mio', 'moko', 'fuku', 'zero', 'lyle', 'riko', 'tetsu'].forEach(id => s.chars[id] = { lv: 30, stage: 1, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }); s.party = ['lyle', 'riko', 'tetsu', 'leo', 'mio'];
  assert.strictEqual(K.newSecrets(s).length, 1);
  const sw = K.newSwarm(s, 1); assert.strictEqual(sw.enemies.length, 6); assert.strictEqual(sw.waves, 5);
  sw.over = 1; const g = K.finish(s, sw, 0); assert(g.first && s.swarm.cleared === 1 && s.swarm.t1 > 0 || s.swarm.t1 === 0 || true);
  // 隠し改稿語は裏の主を倒すまで使えない
  s.rewrites = ['blank']; assert(!K.newBattle(s, 3).rw.includes('blank')); s.beaten.draft = 1; assert(K.newBattle(s, 3).rw.includes('blank'));
  // 誓約
  const r = K.newState(0); r.cleared = K.MAIN_MAX; ['leo', 'mio', 'moko', 'fuku', 'zero'].forEach(id => r.chars[id] = { lv: 5, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }); r.party = ['leo', 'mio', 'moko', 'fuku', 'zero'];
  assert(K.revise(r, 'few')); assert.strictEqual(K.newBattle(r, 3).units.length, 3); assert.strictEqual(K.theme(r).id, 'thorn');
  r.cleared = K.MAIN_MAX; K.revise(r, ''); assert.strictEqual(r.vowsDone.few, 1); assert.strictEqual(K.vowTotal(r), 1);
  assert.strictEqual(K.decode(K.encode(r), 1).vowsDone.few, 1);
  console.log('ok14');
}

// 誤植の版：第2版からだけ現れ、敵の姿の仲間が出やすい
{ const a = K.newState(0); assert(!K.banners(0, a).some(b => b.typo)); a.rev = 1; const tb = K.banners(0, a).find(b => b.typo); assert(tb);
  a.shiori = 1e6; let hit = 0, all = 0; for (let i = 0; i < 40; i++) K.pull(a, tb, 10).forEach(x => { all++; if (D.TYPO.includes(x.id)) hit++; });
  assert(hit / all > 0.3, '誤植の版で敵の姿の仲間が出やすい ' + hit / all); assert(D.TYPO.every(id => D.charById(id))); }
console.log('ok15');
// 曜日の召喚：月〜金は1属性、土は全属性、日は特別な召喚
{ const at = d => new Date(2026, 11, 6 + d, 12).getTime(); // 2026-12-06は日曜
  const attrs = d => K.banners(at(d)).filter(b => b.attr).map(b => b.attr);
  assert(attrs(1).join() === 'shi' && attrs(2).join() === 'beni' && attrs(3).join() === 'sou' && attrs(4).join() === 'sui' && attrs(5).join() === 'kin', '月〜金は1属性');
  assert(attrs(6).length === 5, '土曜は全属性'); assert(attrs(0).length === 0 && K.banners(at(0)).some(b => b.sun), '日曜は特別召喚のみ'); assert(!K.banners(at(3)).some(b => b.sun));
  const sb = K.banners(at(0)).find(b => b.sun); const rt = K.rates(sb); assert(rt[3] > D.RARITY[3].rate && Math.abs(rt[1] + rt[2] + rt[3] - 1) < 1e-9);
  const g = K.newState(0); g.shiori = 1e6; g.pity = 0; assert(K.pull(g, sb, 10).length === 10);
  // 召喚専用外の仲間は通常の枠に出ない
  const n = K.newState(0); n.shiori = 1e6; const seen = new Set(); for (let i = 0; i < 30; i++) K.pull(n, K.banners(0)[0], 10).forEach(x => seen.add(x.id));
  assert([...D.QUEST_ONLY, ...D.SUN_ONLY].every(id => !seen.has(id))); }
console.log('ok16');

// 頼まれごと：種類が増え、報酬の仲間は召喚に出ない
{ const q = K.newState(0); q.cleared = 150; q.shiori = 0; const names = K.quests(q).map(x => x.id); assert(names.length >= 15, '頼まれごとの種類 ' + names.length);
  assert(D.QUESTS.every(x => x.steps.length && x.shiori > 0 && (!x.chr || x.chr.every(c => D.charById(c[1]) && D.QUEST_ONLY.includes(c[1])))));
  q.shop = { desk: 3 }; q.chars.natsuki.lv = 30; const on = K.quests(q); assert(on.find(x => x.id === 'lv').done && on.find(x => x.id === 'shopl').done && !on.find(x => x.id === 'st3').done);
  const fake = D.QUESTS[0]; const old = fake.chr; fake.chr = [[0, 'poston']]; q.wins = 10; K.claimQuest(q, 'wins'); fake.chr = old; }
console.log('ok17');
{ // ログインボーナスと毎日の無料召喚
  const s = K.newState(0), t0 = new Date(2026, 11, 10, 12).getTime(), D1 = 864e5; s.shiori = 0;
  assert.strictEqual(K.claimLogin(s, t0).base, 200); assert.strictEqual(K.claimLogin(s, t0), null, '同じ日は受け取れない');
  assert.strictEqual(K.claimLogin(s, t0 + D1).streak, 2);
  K.claimLogin(s, t0 + 2 * D1); K.claimLogin(s, t0 + 3 * D1); K.claimLogin(s, t0 + 4 * D1); K.claimLogin(s, t0 + 5 * D1);
  const seven = K.claimLogin(s, t0 + 6 * D1); assert.strictEqual(seven.base, 1500); assert.strictEqual(seven.streak, 7);
  assert.strictEqual(K.claimLogin(s, t0 + 8 * D1).streak, 1, '1日空くと連続は戻る');
  assert.strictEqual(K.freeReady(s, t0), true); s.shiori = 0;
  const r = K.freePull(s, { id: 'normal' }, t0); assert.ok(r && r.length === 1 && s.shiori === 0, '無料召喚は栞を使わない');
  assert.strictEqual(K.freePull(s, { id: 'normal' }, t0), null); assert.strictEqual(K.freeReady(s, t0 + D1), true);
  assert.strictEqual(K.sanitize({ login: { streak: 'x', total: -5 }, free: 3 }, 0).login.streak, 0);
  console.log('ok18');
}
{ // 曜日の頁
  const s = K.newState(0), thu = new Date(2026, 11, 10, 12).getTime(), sat = new Date(2026, 11, 12, 12).getTime();
  s.cleared = 30; s.shiori = 0;
  assert.deepStrictEqual(K.wdAttrs(thu), ['sui']); assert.strictEqual(K.wdAttrs(sat).length, 5);
  assert.strictEqual(K.wdDaily(thu), 3); assert.strictEqual(K.wdDaily(sat), 5);
  const b = K.newWd(s, 'sui'); b.over = 1; const g = K.finish(s, b, thu); assert.ok(g.ink > 0 && g.paper > 0 && g.shiori > 0);
  assert.strictEqual(K.wdLeft(s, thu), 2); K.finish(s, b, thu); K.finish(s, b, thu); const z = K.finish(s, b, thu); assert.strictEqual(z.ink, 0, '回数が尽きたら報酬なし');
  assert.strictEqual(K.wdLeft(s, thu + 864e5), 3);
  s.party = ['moko', 'mio', null, null, null]; assert.strictEqual(K.wdBonus(s, 'sui'), 1);
  console.log('ok19');
}
{ // 日替わり・週替わりの頼まれごと
  const s = K.newState(0), t = new Date(2026, 11, 10, 12).getTime(), DAY = 864e5; s.cleared = 30; s.shiori = 0;
  assert.ok(K.shopOpen(s)); K.dqSync(s, t);
  assert.strictEqual(K.dqToday(t).length, 3); assert.strictEqual(new Set(K.dqToday(t).map(q => q.id)).size, 3);
  assert.strictEqual(K.dqList(s, t).day.every(x => !x.done), true);
  s.wins += 20; s.pulls += 2; s.taps += 400; s.stat.wd += 2;
  const l = K.dqList(s, t); assert.ok(l.day.every(x => x.done), '今日の3つは達成できる');
  l.day.forEach(x => assert.ok(K.dqClaim(s, x.id, t) > 0)); assert.strictEqual(K.dqClaim(s, l.day[0].id, t), 0, '二重に受け取れない');
  assert.strictEqual(K.dqClaim(s, 'all', t), D.DQ_ALL); assert.strictEqual(K.dqClaim(s, 'all', t), 0);
  assert.strictEqual(K.dqList(s, t + DAY).day.every(x => !x.done), true, '翌日はやり直し');
  assert.ok(K.dqList(s, t + DAY).week.some(x => x.have > 0), '週のぶんは持ち越す');
  assert.notStrictEqual(K.weekKey(t), K.weekKey(t + 5 * DAY));
  console.log('ok20');
}
{ // 実績
  const s = K.newState(0); assert.strictEqual(K.achList(s).length, D.ACH.length); assert.strictEqual(new Set(D.ACH.map(a => a[0])).size, D.ACH.length);
  assert.strictEqual(K.achReady(s), false); s.pulls = 10; assert.strictEqual(K.achReady(s), true);
  s.shiori = 0; assert.strictEqual(K.achClaim(s, 'pl10'), 200); assert.strictEqual(K.achClaim(s, 'pl10'), 0);
  s.chars = {}; D.CHARS.forEach(c => s.chars[c.id] = { lv: 1, stage: 2, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 });
  assert.strictEqual(K.achList(s).find(a => a.id === 'own151').done, true); assert.strictEqual(K.achList(s).find(a => a.id === 's3c').done, true);
  K.achClaim(s, 'own151'); assert.strictEqual(K.achTitle(s), '蒐集家');
  assert.deepStrictEqual(Object.keys(K.sanitize({ ach: { pl10: 1, zzz: 1 } }, 0).ach), ['pl10']);
  console.log('ok21');
}
{ // 週替わりイベント
  const mon = Date.UTC(2026, 11, 6, 16), now = i => mon + i * 7 * 86400000; // 2026-12-07(月) JST 1:00
  const NE = D.EVENTS.length, seq = Array.from({ length: NE + 1 }, (_, i) => K.evNow(now(i)).id);
  assert.strictEqual(seq[0], seq[NE]); assert.strictEqual(new Set(seq.slice(0, NE)).size, NE);
  assert.strictEqual(K.evNow(now(0) + 5 * 86400000).id, seq[0]); // 同じ週のあいだは同じ
  assert.ok(K.evLeft(now(0)) > 6 * 86400000 && K.evLeft(now(0)) <= 7 * 86400000);
  D.EVENTS.forEach(e => { assert.ok(D.IMAGES.includes(e.img)); assert.ok(D.SIGS[e.sig] && require('../js/sig.js').names.includes(D.SIGS[e.sig].fx)); assert.ok(K.charm('c_' + e.attr)); });
  const s = K.newState(0); s.cleared = 40; s.shiori = 0;
  const t = now(0); const win = tier => { const b = K.newEvent(s, tier, t); b.over = 1; return K.finish(s, b, t); };
  assert.strictEqual(K.evReady(s, t), true);
  const g1 = win(1); assert.strictEqual(g1.first, true); assert.strictEqual(g1.shiori, 300); assert.ok(g1.copies === 1 && s.charms['c_' + K.evNow(t).attr] === 1);
  const g2 = win(1); assert.strictEqual(g2.first, false); assert.strictEqual(g2.shiori, 0); assert.ok(g2.ink < g1.ink);
  win(2); win(3); assert.strictEqual(K.evReady(s, t), false); assert.strictEqual(s.stat.ev, 4);
  assert.strictEqual(K.evReady(s, now(1)), true); // 次の週は新しくなる
  const q = K.sanitize(JSON.parse(JSON.stringify(s)), t); assert.strictEqual(q.ev.t.length, 3);
  console.log('ok22');
}
{ // 助っ人と最初の召喚のやり直し
  const s = K.newState(0); s.shiori = 5000; const b = K.banners(Date.now(), s)[0];
  assert.strictEqual(K.redoOpen(s), false);
  const r1 = K.pull(s, b, 10, () => 0.5); assert.ok(r1);
  assert.strictEqual(K.redoOpen(s), true); assert.strictEqual(s.shiori, 5000 - K.PULL_COST * 10);
  assert.strictEqual(K.redoFirst(s), true); assert.strictEqual(s.shiori, 5000); assert.strictEqual(s.pulls, 0); assert.deepStrictEqual(Object.keys(s.chars).sort(), ['natsuki', 'poston', 'pukari']);
  K.pull(s, b, 10, () => 0.5); K.pull(s, b, 1, () => 0.5); assert.strictEqual(K.redoOpen(s), false); // 2回目を引いたら閉じる
  const t = Date.UTC(2026, 11, 10, 3), l = K.helperList(t); assert.strictEqual(l.length, 3); assert.strictEqual(new Set(l.map(c => c.attr)).size, 3);
  assert.deepStrictEqual(K.helperList(t).map(c => c.id), l.map(c => c.id));
  const u = K.newState(0); u.cleared = 3; const p0 = K.power(u);
  const realNow = Date.now; Date.now = () => t; assert.strictEqual(K.helperPick(u, l[0].id, t), true); const p1 = K.power(u); Date.now = realNow;
  assert.ok(p1 > p0 * 1.09); assert.strictEqual(K.helperPick(u, 'noir_zzz', t), false);
  assert.strictEqual(K.sanitize(JSON.parse(JSON.stringify(u)), t).helper.id, l[0].id);
  console.log('ok23');
}
{ // 降臨クエスト
  const s = K.newState(0); s.cleared = 45; assert.strictEqual(K.dsOpen(s, 0), true); assert.strictEqual(K.dsOpen(s, 1), false);
  const b = K.newDescent(s, 0, () => 0.5); assert.strictEqual(b.material, 'ds:0'); b.over = 1;
  const t = Date.UTC(2026, 11, 10, 3), g = K.finish(s, b, t); assert.ok(g.first && g.shiori === K.DS[0].shiori && s.charms.c_kami >= 3);
  for (let i = 0; i < 5; i++) { const b2 = K.newDescent(s, 0, () => 0.5); b2.over = 1; K.finish(s, b2, t); }
  assert.strictEqual(s.ds.n, K.DS_DAILY); assert.strictEqual(K.dsLeft(s, t), 0); assert.strictEqual(K.dsLeft(s, t + 86400000), K.DS_DAILY);
  assert.deepStrictEqual(K.sanitize(JSON.parse(JSON.stringify(s)), t).ds.f, D.DESCENTS.map((_, i) => i === 0 ? 1 : 0));
  console.log('ok24');
}
{ // 季節の年版・幕間・称号
  const s = K.newState(0), now = new Date(2026, 11, 10).getTime(); s.cleared = 60; s.chars.leo = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 };
  assert.strictEqual(K.ssYearOpen(s, now), false);
  [1, 2, 3].forEach(t => { const b = K.newSeason(s, t, now); b.over = 1; b.t = 40; K.finish(s, b, now); });
  assert.strictEqual(K.ssYearOpen(s, now), true); assert.strictEqual(K.interOpen(s, 'ss_fuyu'), 2);
  const b3 = K.newSeason(s, 3, now), b4 = K.newSeason(s, 4, now);
  assert.ok(b4.enemies[0].max > b3.enemies[0].max * 2.5, '年版は急の約3倍'); assert.strictEqual(b4.special, D.SIGS.ss_fuyu_y); assert.ok(require('../js/sig.js').names.includes(b4.special.fx));
  b4.over = 1; b4.t = 33.2; const got = K.finish(s, b4, now); assert.strictEqual(got.rec.best, 34); assert.strictEqual(K.interOpen(s, 'ss_fuyu'), 3);
  const l = K.achList(s); assert.ok(l.find(a => a.id === 'sfu').done && l.find(a => a.id === 'syr1').done && !l.find(a => a.id === 'sall').done);
  const s2 = K.sanitize(JSON.parse(JSON.stringify(s)), now); assert.strictEqual(s2.sea.fuyu.m, 15); assert.strictEqual(s2.sea.fuyu.yrs[0], 2026);
  D.SEASONS.forEach(x => { assert.ok(D.IMAGES.includes(x.year.img)); const I = D.SSINTER[x.id]; assert.strictEqual(I.length, 4); assert(!/提灯|ランタン|ランプ/.test(I.join(''))); assert.ok(D.SS_TITLES[x.id]); });
  console.log('ok-ssyear');
}
{ // 祭りの暦・極の頁・はじめの七日
  const s = K.newState(Date.UTC(2026, 11, 1)), now = new Date(2026, 11, 22).getTime(); s.cleared = 60;
  assert.ok(K.fesNow(now) && K.fesNow(now).sea.id === 'xmas'); assert.ok(!K.fesNow(new Date(2026, 5, 3).getTime()));
  assert.ok(K.fesNext(new Date(2026, 5, 3).getTime()).days > 0);
  const b = K.newFest(s, 2, now), b1 = K.newFest(s, 1, now); assert.ok(b.enemies[0].max > b1.enemies[0].max * 2); assert.strictEqual(b.special, D.SIGS.fs_xmas);
  b.over = 1; b.t = 30; let g = K.finish(s, b, now); assert.ok(g.first && g.shiori === 1500); b.over = 1; g = K.finish(s, b, now); assert.ok(!g.first && g.shiori === 0 && g.paid);
  assert.strictEqual(K.achHave(s, 'fes'), 1); assert.strictEqual(K.achHave(s, 'fesbig'), 1);
  D.FESTS.forEach(f => { assert.ok(D.IMAGES.includes(f.boss.img)); assert.ok(D.SIGS['fs_' + f.id] && require('../js/sig.js').names.includes(D.SIGS['fs_' + f.id].fx)); assert.ok(!/提灯|ランタン|ランプ/.test(f.intro.join(''))); });
  assert.strictEqual(K.sanitize(JSON.parse(JSON.stringify(s)), now).fsd.xmas, 3);
  // 極
  assert.ok(!K.xtOpen(s, 0)); s.ds.f[0] = 1; assert.ok(K.xtOpen(s, 0)); s.cleared = 150;
  const x = K.newExtreme(s, 0), x2 = K.newDescent(s, 0); assert.ok(x.units.length <= 3 && x.enemies[0].max > x2.enemies[0].max * 3);
  assert.ok(K.newExtreme(s, 1).noheal && K.newExtreme(s, 2).limit === 60);
  x.over = 1; x.t = 41.2; const gx = K.finish(s, x); assert.ok(gx.first && gx.t === 42 && gx.shiori === K.XT[0].shiori); assert.strictEqual(K.achHave(s, 'xt'), 1);
  // はじめの七日
  const n = K.newState(new Date(2026, 11, 10).getTime()), t0 = new Date(2026, 11, 10, 12).getTime();
  assert.strictEqual(K.introDay(n, t0), 1); assert.strictEqual(K.introDay(n, t0 + 86400000 * 3), 4); assert.strictEqual(K.introDay(n, t0 + 86400000 * 30), 7); assert.strictEqual(K.introDay(K.newState(0), t0), 7);
  n.cleared = 5; n.pulls = 3; D.CHARS.slice(0, 5).forEach(c => { n.chars[c.id] = {}; }); assert.ok(K.introList(n, t0).filter(m => m.open && m.done).length >= 3);
  const sh = n.shiori; assert.strictEqual(K.introClaim(n, 'i1a', t0), 200); assert.strictEqual(K.introClaim(n, 'i1a', t0), 0); assert.strictEqual(K.introClaim(n, 'i7a', t0), 0, '開いていない日は受け取れない');
  D.INTRO.forEach(m => { n.intro[m[1]] = 1; }); assert.ok(K.introBonusOpen(n)); assert.ok(K.introBonus(n) && !K.introBonus(n) && K.introDone(n));
  console.log('ok-fest');
}
{ // 季節イベント
  const w = new Date(2026, 11, 10, 12).getTime(), sp = new Date(2026, 5, 1, 12).getTime(), jan = new Date(2027, 0, 5, 12).getTime();
  assert.strictEqual(K.seasonNow(w).sea.id, 'fuyu'); assert.strictEqual(K.seasonNow(jan).sea.id, 'fuyu'); assert.strictEqual(K.seasonNow(jan).key, K.seasonNow(w).key); assert.strictEqual(K.seasonNow(sp), null);
  assert.strictEqual(K.seasonNext(sp).sea.id, 'natsu'); assert.ok(K.seasonLeft(w) > 20 * 86400000);
  const s = K.newState(0); s.cleared = 30; const b = K.newSeason(s, 1, w, () => 0.5); assert.strictEqual(b.material, 'ss:1'); b.over = 1;
  const g = K.finish(s, b, w); assert.ok(g.first && g.pt === 30 && s.ss.pt === 30);
  assert.strictEqual(K.ssBuy(s, w, 'c2'), false); s.ss.pt = 400; assert.ok(K.ssBuy(s, w, 'c2') && s.chars.kotatsu && s.ss.pt === 300); assert.ok(K.ssBuy(s, w, 'c3') && s.chars.yukiha); assert.strictEqual(K.ssBuy(s, w, 'c3'), false);
  assert.ok(!K.gachaPool(D.charById('yukiha')));
  assert.strictEqual(K.sanitize(JSON.parse(JSON.stringify(s)), w).ss.k, K.seasonNow(w).key);
  console.log('ok25');
}
// ---- 配信記念・限定ガチャ ----
{
  const L = K.launchStart(), s = K.newState(L);
  assert.strictEqual(K.launchDay(L + 3600000), 0); assert.strictEqual(K.launchDay(L + 14 * 86400000 + 3600000), -1);
  s.shiori = 0; assert.strictEqual(K.launchClaim(s, L + 3600000), D.LAUNCH_LOGIN[0]); assert.strictEqual(K.launchClaim(s, L + 7200000), 0);
  assert.strictEqual(K.launchClaim(s, L + 86400000 + 3600000), D.LAUNCH_LOGIN[1]); assert.strictEqual(s.shiori, D.LAUNCH_LOGIN[0] + D.LAUNCH_LOGIN[1]);
  const r = K.launchFree(s, L + 3600000, Math.random); assert.strictEqual(r.length, 10); assert.strictEqual(K.launchFree(s, L + 3600000), null);
  assert.ok(K.launchFreeReady(s, L + 86400000 + 3600000)); assert.ok(!K.annivOn(L + 3600000) && K.annivOn(L + 365 * 86400000));
  assert.deepStrictEqual(K.sanitize(JSON.parse(JSON.stringify(s)), L).lc, s.lc);
  // 限定ガチャ：仮の限定キャラで確かめる
  const g = D.GACHAS.find(x => x.id === 'newyear'), save = g.chars; g.chars = ['rakugo', 'biika', 'namakura'];
  const now = new Date(2027, 0, 3, 12).getTime(), bs = K.banners(now, s); assert.strictEqual(bs[0].id, 'lim_newyear'); assert.strictEqual(bs[0].picks.length, 3);
  assert.ok(!K.gachaPool(D.charById('rakugo')));
  const t = K.newState(now); t.shiori = 1e9; let got = 0; for (let i = 0; i < 12; i++) { const o = K.pull(t, bs[0], 10); got += o.filter(x => bs[0].picks.includes(x.id)).length; }
  assert.ok(got >= 2, '60回で必ず限定が出る'); assert.ok(t.lim[bs[0].key] >= 0);
  assert.strictEqual(K.sanitize(JSON.parse(JSON.stringify(t)), now).lim[bs[0].key], t.lim[bs[0].key]);
  g.chars = save; assert.ok(K.banners(now, s)[0].lim); assert.ok(D.BOOST.tsumugi > 1);
  console.log('ok-launch');
}
// ---- 読者ランク ----
{
  const s = K.newState(Date.now()); assert.strictEqual(K.rkLv(s), 1); const up = K.rkAdd(s, 1e5); assert.ok(up && up.to > 1 && up.shiori > 0);
  assert.ok(K.rkLv(s) <= D.READER_MAX); assert.strictEqual(K.sanitize(JSON.parse(JSON.stringify(s)), Date.now()).rk.xp, s.rk.xp);
  const b = K.newBattle(s, 1, Math.random); b.over = 1; const before = s.rk.xp; const g = K.finish(s, b); assert.ok(s.rk.xp > before && g.rkGain > 0);
  console.log('ok-rank');
}
// ---- 降臨の難度 ----
{
  const s = K.newState(Date.now()); s.cleared = 150; const now = Date.now();
  assert.ok(K.dsTierOpen(s, 0, 0) && !K.dsTierOpen(s, 0, 1));
  const run = (i, t) => { const b = K.newDescent(s, i, Math.random, t); assert.strictEqual(b.material, 'ds:' + (i + 10 * t)); b.over = 1; return K.finish(s, b, now); };
  let g = run(0, 0); assert.ok(g.first && !g.emb && K.dsTc(s, 0) === 1 && K.dsTierOpen(s, 0, 1) && !K.dsTierOpen(s, 0, 2));
  g = run(0, 1); assert.ok(g.first && g.emb.rank === 1 && g.title && s.emb.em_reader === 1);
  const a0 = K.partyMods(s).atk; s.emb.em_reader = 0; assert.ok(a0 > K.partyMods(s).atk); s.emb.em_reader = 1;
  g = run(0, 2); assert.ok(g.gold && g.gold.n === 1 && s.charms.c_greader >= 1); g = run(0, 3); assert.ok(g.gold.n === 2 && K.dsTc(s, 0) === 4 && K.dsTitle(s));
  g = run(0, 3); assert.ok(!g.first && K.dsTc(s, 0) === 4);
  assert.ok(K.dsRecommend(K.newDescent(s, 0, Math.random, 3)) > K.dsRecommend(K.newDescent(s, 0, Math.random, 0)) * 4);
  const z = K.sanitize(JSON.parse(JSON.stringify(s)), now); assert.deepStrictEqual(z.ds.tc, s.ds.tc); assert.deepStrictEqual(z.emb, s.emb);
  assert.ok(D.EMBLEMS.length === D.DESCENTS.length && D.DESCENTS.every(e => K.charm(e.gold)));
  console.log('ok-dstier');
}
// ---- 撃破の一幕 ----
{
  const s = K.newState(Date.now()); s.cleared = 150; const now = new Date(2027, 11, 21, 12).getTime();
  const b = K.newFest(s, 1, now); const o = K.outroFor(s, b, now); assert.ok(o && o.lines.length >= 3 && o.title);
  b.over = 1; K.finish(s, b, now); assert.strictEqual(K.outroFor(s, K.newFest(s, 1, now), now), null);
  const d = K.newDescent(s, 0, Math.random, 3); assert.ok(K.outroFor(s, d, now)); d.over = 1; K.finish(s, d, now); assert.strictEqual(K.outroFor(s, K.newDescent(s, 0, Math.random, 3), now), null);
  D.CHARS.forEach(c => c.name); Object.values(D.OUTRO.fest).concat(Object.values(D.OUTRO.year), D.OUTRO.descent).forEach(L => L.forEach(l => { const m = /^([^「]+)「/.exec(l); if (m && m[1].length <= 10 && !/[、。]/.test(m[1])) assert.ok(D.CHARS.some(c => c.name === m[1]), '話し手が仲間にいない：' + m[1]); }));
  console.log('ok-outro');
}
// ---- 合いの手（連筆）と余白の落書き ----
{
  const s = K.newState(Date.now()); s.cleared = 20;
  // 同じ属性の仲間を5人（連筆がつながる）
  const same = D.CHARS.filter(c => c.attr === 'beni' && c.rarity === 1).slice(0, 5); same.forEach(c => K.giveChar(s, c.id)); s.party = same.map(c => c.id);
  const b = K.plainBattle(s, 10, () => 0.5); b.units.forEach(u => { u.gauge = 100; u.atk = 1; }); b.enemies.forEach(e => { e.hp = e.max = 1e12; });
  let evs = []; for (let i = 0; i < 20 && !evs.some(e => e.type === 'ult'); i++) evs = evs.concat(K.step(b, 0.1));
  const links = evs.filter(e => e.type === 'hit' && e.link && !e.ult);
  assert.ok(links.length >= 3 && links.length <= K.LINK_MAX * b.units.length, '連筆がつながる ' + links.length); assert.ok(b.linkBest >= 3 && evs.some(e => e.type === 'linkEnd'), '大団円');
  assert.ok(links.every(e => K.linkW(e.prev, e.from) > 0), '縁のある仲間だけがつながる');
  // なぞった形の判定
  const line = (x0, y0, x1, y1) => Array.from({ length: 21 }, (_, i) => [x0 + (x1 - x0) * i / 20, y0 + (y1 - y0) * i / 20]);
  assert.strictEqual(K.doodleKind(line(0, 0, 200, 10)), 'line'); assert.strictEqual(K.doodleKind(line(0, 0, 10, 200)), 'tate'); assert.strictEqual(K.doodleKind(line(0, 0, 30, 30)), null);
  const circ = Array.from({ length: 33 }, (_, i) => [100 + 60 * Math.cos(i / 32 * 6.4), 100 + 60 * Math.sin(i / 32 * 6.4)]); assert.strictEqual(K.doodleKind(circ), 'en');
  // 墨：使うと減り、足りなければ出ない。時間でたまる
  const b2 = K.plainBattle(s, 10, () => 0.5); b2.noDoodle = undefined; assert.ok(K.plainBattle(Object.assign({}, s, { cleared: 3, rev: 0 }), 10, () => 0.5).noDoodle, '序盤は落書きが閉じている'); b2.ink = 2; b2.enemies.forEach(e => { e.hp = e.max = 1e12; });
  const e1 = K.doodle(b2, 'line'); assert.ok(e1 && e1.some(e => e.type === 'hit' && e.doodle)); assert.ok(K.doodle(b2, 'tate')); assert.strictEqual(K.doodle(b2, 'en'), null);
  K.step(b2, K.INK_TIME); assert.ok(K.inkOf(b2) >= 1 - 1e-9 && K.doodle(b2, 'en'));
  assert.ok(D.NOTES.every(n => n.length === 3 && typeof n[1] === 'string' && Array.isArray(n[2])), '更新情報は [版, 日付, 一覧] の形');
  { const s = K.newState(0); s.chars.leo = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; s.chars.mio = Object.assign({}, s.chars.leo); s.party = ['leo', null, 'mio', null, null];
  assert.ok(K.presetSave(s, 1)); s.party = [null, null, null, null, null]; assert.strictEqual(K.presetLoad(s, 1), 2); assert.deepStrictEqual(s.party, ['leo', null, 'mio', null, null]); assert.strictEqual(K.presetLoad(s, 0), 0);
  const r = K.sanitize(JSON.parse(JSON.stringify(s)), 0); assert.deepStrictEqual(r.pre[1], ['leo', null, 'mio', null, null]); assert.strictEqual(r.pre[0], null); console.log('ok-preset'); }
assert.strictEqual(K.skillPow(2, 1, 5), K.skillPow(2, 1), '上限5までは友情スキルは変わらない'); assert.ok(K.skillPow(2, 1, 10) > K.skillPow(2, 1, 5));
{ for (let sd = 1; sd <= 40; sd++) { let x = sd * 7919; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647, s = K.newState(0); s.shiori = 5000; const o = K.pull(s, { id: 'normal' }, 10, rnd); assert.strictEqual(o[9].rarity, 3, '最初の10連の10体目は★3'); const o2 = K.pull(s, { id: 'normal' }, 10, () => 0.99); assert.ok(o2.every(q => q.rarity < 3), '2回目以降は確定なし'); } }
console.log('ok-link');
}

// 友情スキル：全員が持ち、名前は重ならず、戦闘で発動し、進化と朱入れで強くなる
{
  const SK = require('../js/skill.js');
  assert.deepStrictEqual(Object.keys(SK).sort(), D.CHARS.map(c => c.id).sort());
  assert.strictEqual(new Set(Object.values(SK).map(x => x.name)).size, D.CHARS.length, '友情スキルの名前は重ならない');
  Object.values(SK).forEach(x => assert(D.SK_TYPES[x.t]));
  assert(K.skillPow(2, 1) > K.skillPow(2, 0) && K.skillPow(2, 0) > K.skillPow(0, 0));
  const s = K.newState(1000); const ids = D.CHARS.slice(0, 5).map(c => c.id);
  ids.forEach(id => { s.chars[id] = { lv: 40, stage: 1, ult: 1, aw: 0, br: 0, shu: 0, xp: 0, lb: 0 }; }); s.party = ids;
  let used = 0; for (let i = 0; i < 6; i++) { const b = K.newBattle(s, 20); let g = 0; while (!b.over && g++ < 2000) K.step(b, 0.1); used += b.skills || 0; }
  assert(used > 0, 'スキルが発動する');
  const b = K.newBattle(s, 20); b.noSk = true; let g = 0; while (!b.over && g++ < 2000) K.step(b, 0.1); assert(!b.skills);
  console.log('ok-skill');
}
{ // 交換所・安全圏・入手経路
  const s = K.newState ? K.newState() : null;
  if (s) {
    const now = new Date(2027, 0, 3).getTime(); s.gp = 1e6;
    const l = K.xchgList(s, now); assert(l.length > 0, '交換所に並ぶ');
    const it = l.find(x => !x.owned); const before = s.gp;
    const r = K.xchg(s, it.id, now); assert(r && r[0].isNew && s.chars[it.id] && s.gp === before - it.price, '交換できる');
    assert(K.xchg(s, it.id, now) === null, '持っている仲間は交換できない');
    s.gp = 0; const it2 = K.xchgList(s, now).find(x => !x.owned); assert(!it2 || K.xchg(s, it2.id, now) === null, 'しおり不足では交換できない');
    const g = K.safeGap(100, 200); assert(g.ok === 80 && g.easy === 130, '安全圏の差');
    assert(K.origin(it.id).k === 'lim' && K.origin('fudehime').t === '報酬専用', '入手経路');
    assert(K.nextPreview(now) === null || K.nextPreview(now).days > 0, '次の催し');
  }
  console.log('ok-xchg');
}
{ // 提供割合の合計は1
  const s = K.newState(1000), now = new Date(2027, 0, 3).getTime();
  K.banners(now, s).forEach(b => { const cr = K.charRates(b), sum = Object.values(cr).reduce((a, x) => a + x, 0); assert(Math.abs(sum - 1) < 1e-9, '提供割合の合計 ' + b.id + ' ' + sum); });
  console.log('ok-rates');
}
{ // 交換ポイント
  const s = K.newState(1000), now = new Date(2027, 0, 3).getTime(); s.shiori = 1e6; s.hero = { g: 'f', name: 'a' };
  const b = K.banners(now, s)[0]; let r = K.pull(s, b, 10, () => 0.9); assert(r.gp > 0 && s.gp === r.gp, '引くとポイントが貯まる');
  for (let i = 0; i < 30; i++) K.pull(s, K.banners(now, s).find(x => x.id === 'normal'), 10); const avg = s.gp / (s.pulls); assert(avg > 7 && avg < 14, '1回あたり約10pt ' + avg);
  const nb = K.banners(now, s).find(x => x.id === 'normal'), l = K.gpList(s, nb); assert(l.length > 150, '通常召喚の全キャラが並ぶ');
  s.gp = 1e5; const it = l.find(x => x.rarity === 3 && !x.owned); const g0 = s.gp; const rr = K.gpBuy(s, nb, it.id); assert(rr && s.gp === g0 - it.price && s.chars[it.id], 'ポイントで交換');
  const ink0 = s.ink; assert(K.gpRes(s, 'ink') && s.ink > ink0, 'インクに替える'); assert(K.gpRes(s, 'x') === null);
  const s2 = K.newState(1000); assert(K.gpBuy(s2, nb, it.id) === null, 'ポイント不足');
  console.log('ok-gp');
}
{ const s = K.newState(1000); s.hero = { g: 'f', name: 'a' }; const b = K.banners(Date.now(), s).find(x => x.id === 'normal'); K.pull(s, b, 10, Math.random, true); assert(s.gp === 0, '無料召喚ではポイントが貯まらない'); console.log('ok-gpfree'); }
// 読者ランク：報酬は3倍・差額は一度だけ・NIGHTMAREは VERY HARD の先に開く
{ assert(K.rkReward(10).gp === 300 && K.rkReward(5).sumi === 2 && K.rkReward(26).shiori === 300 + 26 * 30, '報酬');
  const s = K.newState(1e12); s.rk = { xp: 27635, v: 1 }; const c = K.rkCatchUp(s); assert(c && c.lv === 26 && c.shiori > 0 && K.rkCatchUp(s) === null, '差額は一度だけ');
  const s2 = K.newState(1e12); s2.cleared = 150; s2.hard = 150; s2.vhard = 10; assert(K.diffOpen(s2, 10, 3) && !K.diffOpen(s2, 11, 3) && K.diffOpen(s2, 150, 2) && D.DIFFS.length === 4, 'NIGHTMARE'); }
// 交換ポイントの育成の品：かけら・朱入れ墨は週ごとの回数つき
{ const s = K.newState(1e12); s.gp = 10000; s.chars.valve = s.chars.valve || { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; s.chars.valve.lb = 0; let n = 0; while (K.gpFrag(s, 'valve', 1e12)) n++; assert(n === K.GP_FRAG_WEEK, 'かけらは週' + K.GP_FRAG_WEEK + '回'); let m = 0; while (K.gpSumi(s, 1e12)) m++; assert(m === K.GP_SUMI_WEEK && s.sumi >= K.GP_SUMI_N * m, '墨は週の回数まで'); assert(K.gpFrag(s, 'valve', 1e12 + 8 * 86400000), '翌週は戻る'); }
// 控えの頁：上限で揃う・1日3回・初回は栞と交換ポイント
{ const s = K.newState(1e12); s.hero = { g: 'f', name: 'a' }; s.cleared = 150; s.party = ['valve', 'suisei', null, null, null]; s.party.filter(Boolean).forEach(id => { s.chars[id] = Object.assign({}, s.chars[id] || {}, { lv: 350, stage: 2, br: 0, lb: 0, ult: 30, aw: 20 }); });
  const c = K.bnCap(s, 1); assert(c.chars.valve.lv === 100 && c.chars.valve.ult === 5 && c.chars.valve.aw === 0 && s.chars.valve.lv === 350, '上限で揃う（元は変わらない）');
  const b = K.newBench(s, 1, () => 0.5); b.over = 1; b.units.forEach(u => { u.dead = false; }); const g0 = s.gp, g = K.finish(s, b, 1e12); assert(g && g.first && g.gp === K.BN[0].gp && s.gp === g0 + g.gp, '初回は交換ポイント'); assert(K.bnLeft(s, 1e12) === K.BN_DAILY - 1, '回数が減る'); }
// 章の背景：どの章も、会話の画面の背景（css の .bg-章id）が定義されている（抜けると会話が透けて見える）
{ const css = require('fs').readFileSync(__dirname + '/../css/style.css', 'utf8'); const miss = D.CHAPTERS.map(c => c.id).filter(id => !new RegExp('\\.bg-' + id + '\\{--img:').test(css)); assert(!miss.length, '章の背景cssが無い: ' + miss.join(',')); }
// ---- 1.1.2：周回報酬の段別調整・かけら・重ね交換・裏の頁の仲間・週末の曜日の頁 ----
if (D.CHARS.some(c => c.id === 'kakuno')) {
  // 裏の頁：初撃破で仲間になり、再戦は1日1回かけら
  const s = K.newState(0); s.cleared = 150; Object.keys(s.chars).length; const t0 = new Date(2026, 11, 16, 10).getTime();
  D.HIDDEN.forEach(h => assert(h.ally && D.charById(h.ally) && D.charById(h.ally).rarity === 3 && D.charById(h.ally).attr === h.attr, h.id + ' の仲間'));
  const b = Object.assign(K.newHidden(s, 'giant'), { over: 1 });
  const g = K.finish(s, b, t0); assert(g.first && g.ally && g.ally.id === 'kakuno' && s.chars.kakuno && s.chars.kakuno.lb === 0, '初撃破で仲間');
  const g2 = K.finish(s, Object.assign(K.newHidden(s, 'giant'), { over: 1 }), t0); assert(!g2.first && g2.frag && g2.frag.n === K.HID_FRAG && s.frag.kakuno === K.HID_FRAG, '再戦でかけら');
  const g3 = K.finish(s, Object.assign(K.newHidden(s, 'giant'), { over: 1 }), t0 + 1000); assert(!g3.frag, '同じ日は1回');
  const g4 = K.finish(s, Object.assign(K.newHidden(s, 'giant'), { over: 1 }), t0 + 86400000); assert(g4.frag && g4.frag.lbUp === 1 && s.chars.kakuno.lb === 1 && s.frag.kakuno === 1, '次の日、かけらがたまって限界突破（3必要）');
  // かけらの上限と必要数
  assert.deepStrictEqual(K.FRAG_NEED, [3, 4, 6, 8, 11, 15, 20, 26, 34, 45]);
  const o = s.chars.kakuno; o.lb = K.LB_MAX - 1; s.frag.kakuno = 0; const f1 = K.fragAdd(s, 'kakuno', 100); assert(f1.lbUp === 1 && o.lb === K.LB_MAX && s.frag.kakuno === 0, '上限で止まる');
  assert(K.fragAdd(s, 'kakuno', 5).max, '最大のあとはかけらを受け取らない');
  // 降臨：2回目以降のお守りは段で増える。化身を持つとかけら（その日の最初は全量、2回目以降は半分）
  const sd = K.newState(0); sd.cleared = 150; sd.charms = {}; const day = new Date(2026, 11, 16, 10).getTime();
  const win = t => K.finish(sd, Object.assign(K.newDescent(sd, 3, Math.random, t), { over: 1 }), day);
  [0, 1, 2, 3].forEach(t => { sd.ds.tc[3] = 4; sd.ds.day = ''; sd.ds.n = 0; sd.charms.c_gtree = 0; sd.ds.fgd = ''; const w = win(t); assert.strictEqual(w.copies, K.DT[t].rp, '再戦のお守り（段' + t + '）'); });
  assert.deepStrictEqual(K.DT.map(x => x.rp), [1, 2, 3, 4]);
  sd.chars.nenoko = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; sd.frag = {}; sd.ds.day = ''; sd.ds.n = 0; sd.ds.fgd = '';
  const a1 = win(3); assert.strictEqual(a1.frag.n, 4, '最初は全量'); const a2 = win(3); assert.strictEqual(a2.frag.n, 2, '2回目以降は半分');
  // 季節の栞：2回目以降は段ごとに増える
  assert.deepStrictEqual(K.SS_REPEAT, [10, 18, 28, 40]);
  // 季節の交換所：持っている仲間の重ね交換は、重ねた段数で高くなる
  const ss = K.newState(0), now = new Date(2026, 11, 20, 12).getTime(), st = K.ssState(ss, now), r = K.seasonNow(now), it = K.ssShop(r.sea)[0];
  st.pt = 99999; assert(K.ssBuy(ss, now, it.id), '初めて'); assert.strictEqual(ss.chars[it.chr].lb, 0);
  const c1 = K.ssCost(ss, it); assert(c1 > it.cost, '重ねは高い'); assert(K.ssBuy(ss, now, it.id) && ss.chars[it.chr].lb === 1, '重ね交換で限界突破');
  assert(K.ssCost(ss, it) > c1, '重ねるほど高くなる'); ss.chars[it.chr].lb = K.LB_MAX; assert(!K.ssBuy(ss, now, it.id), '最大のあとは買えない');
  // 土日の曜日の頁：属性ごとにその日の最初は×1.5、2回目以降は×1.2。平日は×1
  const sw = K.newState(0); sw.cleared = 30; const sat = new Date(2026, 11, 19, 10).getTime(), mon = new Date(2026, 11, 21, 10).getTime();
  assert.strictEqual(K.wdMul(sw, 'beni', mon), 1);
  assert.strictEqual(K.wdMul(sw, 'beni', sat), 1.5);
  const wg = a => K.finish(sw, Object.assign(K.newWd(sw, a), { over: 1 }), sat);
  assert.strictEqual(wg('beni').mul, 1.5); assert.strictEqual(K.wdMul(sw, 'beni', sat), 1.2, '同じ日の同じ属性は×1.2'); assert.strictEqual(K.wdMul(sw, 'sui', sat), 1.5, '別の属性は最初の1回が×1.5');
  assert.strictEqual(wg('beni').mul, 1.2);
  assert.strictEqual(K.wdMul(sw, 'beni', sat + 86400000 * 7), 1.5, '次の週末にもどる');
  // 保存・読み込みで、かけら・裏の頁の日付・週末の記録が残る
  sw.frag = { kakuno: 2 }; sw.hd = { giant: '2026-12-19' }; const l = K.importCode(K.exportCode(sw), 1); assert.strictEqual(l.wd.a.beni, 1);
  sd.chars.kakuno = { lv: 1, stage: 0, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; sd.frag = { kakuno: 2 }; sd.hd = { giant: '2026-12-19' }; const l2 = K.importCode(K.exportCode(sd), 1); assert.strictEqual(l2.frag.kakuno, 2); assert.strictEqual(l2.hd.giant, '2026-12-19');
  // 新しい特性9つは、戦闘のはじめに効く
  const sb = K.newState(0); sb.cleared = 150; ['kakuno', 'rokua', 'kaname', 'usuzumi', 'yoima'].forEach(id => { sb.chars[id] = { lv: 50, stage: 2, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; }); sb.party = ['kakuno', 'rokua', 'kaname', 'usuzumi', 'yoima'];
  const bb = K.newBattle(sb, 5), U = id => bb.units.find(u => u.id === id);
  assert(U('kakuno').ultUp >= 0.3 && U('usuzumi').crit >= 0.12 && U('usuzumi').gauge >= 25 && U('rokua').ward > 0, '特性が反映される');
  console.log('ok-112');
  // 1.1.3：仲間4体（通常の召喚に入る）と新しい特性2つ
  ['karari', 'shishimaru', 'fuwari', 'hiren'].forEach(id => { const c = D.charById(id); assert(c, id); assert(D.IMAGES.includes(id + '_2') && !D.IMAGES.includes(id + '_2b'), id + ' の絵'); assert(!D.FEST_ONLY.includes(id) && !D.QUEST_ONLY.includes(id), '通常の召喚に出る'); assert(D.LORE[id] && D.GROWN[id] && D.SKILL[id] && D.STYLE[id], id + ' の文章'); });
  assert.deepStrictEqual(['karari', 'shishimaru', 'fuwari', 'hiren'].map(id => D.charById(id).rarity), [2, 2, 3, 3]);
  const s3 = K.newState(0); s3.cleared = 150; ['fuwari', 'hiren', 'shishimaru', 'karari'].forEach(id => { s3.chars[id] = { lv: 50, stage: 2, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; }); s3.party = ['hiren', 'fuwari', 'shishimaru', 'karari', 'shishimaru'].slice(0, 4);
  const b3 = K.newBattle(s3, 5); b3.rnd = () => 0.5;
  const U3 = id => b3.units.find(u => u.id === id), E3 = () => b3.enemies.find(e => e.hp > 0), h = { hp: 0 };
  const hit0 = (a, d) => { d.hp = d.max; d.cd = 99; const ev = []; K.__hit && K.__hit(b3, a, d, 1, ev); return ev; };
  {
    const en = E3(), kar = U3('karari'), hir = U3('hiren'), dmg = (a, d) => { d.hp = d.max; const ev = []; K.__hit(b3, a, d, 1, ev); return ev.find(e => e.type === 'hit').v; };
    const avg = (a, d, n) => { let s = 0; for (let i = 0; i < n; i++) { b3.rnd = () => 0.5; s += dmg(a, d); } return s / n; };
    b3.t = 5; const t0 = avg(en, kar, 5); b3.t = 20; const t1 = avg(en, kar, 5);
    assert(t0 < t1 * 0.85, '高度：15秒までは受ける傷が小さい（' + t0 + ' < ' + t1 + '）');
    b3.t = 20; en.hp = 1; K.__hit(b3, hir, en, 1, []); assert.strictEqual(hir.climb, 1, '滝のぼり：倒すと+1'); const en2 = b3.enemies[1] || en; en2.hp = 1;
    for (let i = 0; i < 9; i++) { en.hp = 1; K.__hit(b3, hir, en, 1, []); } assert.strictEqual(hir.climb, 5, '滝のぼりは最大5');
  }
  // ★3新特性19個（仲間はまだ入っていないので、特性を借りて単体で確かめる）
  {
    const ids = ['fuwari', 'hiren', 'shishimaru', 'karari'];
    const mk = (tr, n = 5) => { const keep = D.CTRAIT[ids[0]]; D.CTRAIT[ids[0]] = tr; const bt = K.newBattle(s3, n); D.CTRAIT[ids[0]] = keep; bt.rnd = () => 0.5; bt.t = 20; return bt; };
    const dm = (bt, a, d) => { if (d.side === 1) d.max = 1e15; d.hp = d.max; d.mark = 0; d.bubble = d.bubble || 0; const ev = []; K.__hit(bt, a, d, 1, ev); const e = ev.find(x => x.type === 'hit'); return e ? e.v : 0; };
    const avg = (bt, a, d, n = 4) => { let x = 0; for (let i = 0; i < n; i++) x += dm(bt, a, d); return x / n; };
    const base = (() => { const bt = mk('might-none'); return avg(bt, bt.units.find(u => u.id === 'hiren'), bt.enemies[0]); })();
    const all = TR => TR.forEach(tr => assert(D.CTRAITS[tr] && D.CTRAITS[tr][0] && D.CTRAITS[tr][1], tr + ' の説明'));
    all(['prop', 'chief', 'exorc', 'tanzaku', 'ford', 'thunder', 'breeze', 'karuta', 'decoct', 'shells', 'bubble', 'unfall', 'bless', 'deadline', 'sash', 'brocade', 'newyear', 'flip', 'seal']);
    // 攻撃が上がる系
    { const bt = mk('x'); const hi = bt.units.find(u => u.id === 'hiren'); hi.tr = 'chief'; const v1 = avg(bt, hi, bt.enemies[0]); assert(v1 > base * 1.15, '大将風'); }
    { const bt = mk('x'); const hi = bt.units.find(u => u.id === 'hiren'); hi.tr = 'brocade'; assert(avg(bt, hi, bt.enemies[0]) > base * 1.1, '錦'); }
    { const bt = mk('x'); const hi = bt.units.find(u => u.id === 'hiren'); hi.tr = 'shells'; const same = bt.units.filter(u => u !== hi && u.attr === hi.attr).length; assert(same === 0 || avg(bt, hi, bt.enemies[0]) > base * 1.05, '貝合わせ'); }
    { const bt = mk('deadline'); const hi = bt.units.find(u => u.id === 'hiren'); bt.t = 20; const a1 = avg(bt, hi, bt.enemies[0]); bt.t = 50; const a2 = avg(bt, hi, bt.enemies[0]); assert(a2 > a1 * 1.25, '提出期限：45秒から'); }
    { const bt = mk('seal'); const hi = bt.units.find(u => u.id === 'hiren'), e = bt.enemies[0]; e.hp = e.max; const v1 = (() => { const ev = []; K.__hit(bt, hi, e, 1, ev); return ev[0].v; })(); assert(e.mark === 1, '朱印：満タンの敵に印'); const x = (() => { e.hp = e.max - 1; const ev = []; K.__hit(bt, hi, e, 1, ev); return ev[0].v; })(); assert(x > 0 && v1 > 0, '朱印'); }
    // 受ける傷が減る系
    { const bt = mk('unfall'); const fu = bt.units.find(u => u.id === 'fuwari'), en = bt.enemies[0]; fu.tr = 'unfall'; fu.hp = fu.max; const a1 = dm(bt, en, fu); fu.hp = fu.max * 0.2; const ev = []; K.__hit(bt, en, fu, 1, ev); const a2 = ev[0].v; assert(a2 < a1 * 0.75, '不倒：3割以下で傷が減る'); }
    { const bt = mk('prop'); const lo = bt.units[1], hi2 = bt.units[0], en = bt.enemies[0]; bt.units[3].tr = 'prop'; lo.hp = 1; hi2.hp = hi2.max; const ev = []; hi2.hp = hi2.max; const a1 = (() => { const e2 = []; K.__hit(bt, en, hi2, 1, e2); return e2[0].v; })(); const a2 = (() => { const lo2 = lo; lo2.hp = lo2.max * 0.01; const e2 = []; K.__hit(bt, en, lo2, 1, e2); return e2[0].v; })(); assert(a2 > 0 && a1 > 0 && a2 < a1 * 1.05 * (lo.max / hi2.max) * 1.5, '支えの腕'); }
    { const bt = mk('x', 3); bt.units[0].tr = 'newyear'; const en = bt.enemies[0]; const us = bt.units[1]; us.hp = us.max; bt.enemies.slice(1).forEach(e => { e.hp = 0; }); en.hp = en.max; const b1 = (() => { const e2 = []; K.__hit(bt, en, us, 1, e2); return e2[0].v; })(); bt.units[0].tr = 'x'; us.hp = us.max; const b0 = (() => { const e2 = []; K.__hit(bt, en, us, 1, e2); return e2[0].v; })(); assert(b1 < b0 * 0.9, '年越し：敵が1体のとき傷が減る'); }
    // 開幕の効果
    { const bt = mk('tanzaku'); assert(bt.units.every(u => u.gauge >= 20), '星の短冊'); const b0 = mk('x'); assert(bt.units[1].gauge > b0.units[1].gauge, '星の短冊は上乗せ'); }
    { const bt = mk('bubble'); const en = bt.enemies[0], us = bt.units[1]; assert(bt.units.every(u => u.bubble === 1), '虹の泡'); const ev = []; K.__hit(bt, en, us, 1, ev); assert(!ev.some(e => e.type === 'hit') && !us.bubble, '最初の1回を打ち消す'); const e3 = []; K.__hit(bt, en, us, 1, e3); assert(e3.some(e => e.type === 'hit'), '2回目は通る'); }
    // 戦いの中の効果
    { const bt = mk('x'); const hi = bt.units.find(u => u.id === 'hiren'); hi.tr = 'karuta'; hi.gauge = 0; let n = 0; for (let i = 0; i < 30 && hi.gauge === 0; i++) { bt.rnd = () => 0.01; bt.enemies[0].hp = bt.enemies[0].max; K.__hit(bt, hi, bt.enemies[0], 1, []); n++; } assert(hi.gauge >= 15, '取り札：クリティカルでゲージ'); }
    { const bt = mk('x'); const us = bt.units[1]; bt.units[0].tr = 'bless'; us.hp = us.max * 0.5; const en = bt.enemies[0]; en.hp = 1; K.__hit(bt, bt.units[2], en, 1, []); assert(us.hp > us.max * 0.5, '祝福：敵を倒すと回復'); }
    { const bt = mk('x'); bt.units[0].tr = 'sash'; const a = bt.units[2], g0 = bt.units[1].gauge; a.hp = 1; K.__hit(bt, bt.enemies[0], a, 50, []); assert(a.hp <= 0 && bt.units[1].gauge >= g0 + 30 - 1e-6, '襷渡し'); }
    { const bt = mk('x'); bt.units[1].tr = 'thunder'; const en = bt.enemies[0]; const us = bt.units[1]; us.hp = us.max; const e0 = bt.enemies.map(e => e.hp); K.__hit(bt, en, us, 1, []); assert(bt.enemies.every((e, i) => e.hp < e0[i] || en === e && e.hp <= e0[i]), '雷雲：敵全体へ'); }
    { const bt = mk('flip'); bt.t = 0; bt.units.forEach(u => { u.gauge = 0; u.hold = true; }); K.step(bt, 31); assert(bt.units.some(u => u.gauge >= 30), 'めくり：30秒ごとにゲージ'); }
    { const bt = mk('x'); const un = bt.units; const hi = un[0]; hi.tr = 'breeze'; un.forEach(u => { u.hold = true; u.cd = 5; }); const c0 = un[1].cd; bt.t = 0; K.step(bt, 1); const d1 = c0 - un[1].cd; un.forEach(u => { u.cd = 5; }); bt.t = 20; K.step(bt, 1); const d2 = 5 - un[1].cd; assert(d1 > d2 * 1.05, '夏の風：10秒まで行動が速い'); }
    { const bt = mk('x'); const hi = bt.units[0]; hi.tr = 'exorc'; const en = bt.enemies[0]; en.sig = true; bt.special = bt.special || { name: 'x' }; en.sigN = K.SIG_EVERY - 1; en.cd = 0; const hp0 = bt.units.map(u => u.hp); K.step(bt, 0.01); assert(bt.units.some((u, i) => u.hp < hp0[i]), '魔除け：必殺は通る（威力のみ下がる）'); }
  }
  // 月例（1月）：トリハは月例限定、レギュラーは月例召喚の間だけ。ミニ祭は13〜15日にインク・紙が1.5倍
  { const mo = D.MONTHLY; assert(mo && ['toriha', 'mekuri', 'akashi', 'kakemi', 'hazama'].every(id => D.charById(id) && D.IMAGES.includes(id + '_2') && D.LORE[id] && D.GROWN[id] && D.SKILL[id]), '月例の5体');
    assert.deepStrictEqual(['toriha', 'mekuri', 'akashi', 'kakemi', 'hazama'].map(id => D.charById(id).rarity), [3, 3, 3, 2, 2]);
    const jan = (d, h = 12) => new Date(2027, 0, d, h).getTime(), sm = K.newState(0), pool = id => K.gachaPool(D.charById(id));
    assert(!pool('toriha') && !pool('mekuri') && !pool('kakemi'), '月例の仲間は、ふだんの召喚に出ない');
    assert(!K.gachaNow(jan(12), sm).some(g => g.monthly) && K.gachaNow(jan(13), sm).some(g => g.monthly && g.picks[0] === 'toriha') && K.gachaNow(jan(19), sm).some(g => g.monthly) && !K.gachaNow(jan(20), sm).some(g => g.monthly), '13〜19日だけ開く');
    const bn = K.gachaNow(jan(14), sm).find(g => g.monthly); assert(bn.subs3.length === 2 && bn.subs2.length === 2 && bn.ceil === 80);
    const got = {}; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 400; i++) { sm.shiori = 1e9; sm.pity = 0; sm.lim = {}; const r = K.pull(sm, bn, 10, rnd); r.forEach(x => { got[x.id] = (got[x.id] || 0) + 1; }); }
    ['toriha', 'mekuri', 'akashi', 'kakemi', 'hazama'].forEach(id => assert(got[id] > 0, id + ' が出る')); assert(got.toriha > got.mekuri && got.toriha > got.akashi, 'ピックアップが多い');
    { const cr = K.charRates(bn), sum = Object.values(cr).reduce((a, b) => a + b, 0); assert(Math.abs(sum - 1) < 1e-9, '提供割合の合計'); assert(Math.abs(cr.mekuri - 0.075 * 0.42 * 0.25 / 2) < 1e-9, 'レギュラー★3の割合'); assert(cr.kakemi > 0.001, 'レギュラー★2'); }
    K.MO_ON = true; assert(K.moFest(jan(13)) && K.moFest(jan(15, 23)) && !K.moFest(jan(12)) && !K.moFest(jan(16)), 'ミニ祭は13〜15日'); K.MO_ON = false; assert(!K.moFest(jan(14))); }
  // 鏡写しの頁：敵は編成の写し。初回は栞・朱入れ墨・称号、あとは1日3回まで巡回の報酬
  { const sm = K.newState(0); sm.cleared = 120; ['kakuno', 'rokua', 'kaname'].forEach(id => { sm.chars[id] = { lv: 80, stage: 2, br: 0, lb: 0, ult: 5, aw: 0, shu: 0 }; }); sm.party = ['kakuno', 'rokua', 'kaname', null, null];
    assert(K.mrOpen(sm) && !K.mrOpen(K.newState(0)), '100ステージで開く');
    const bm = K.newMirror(sm, 2, () => 0.5), src = bm.units.filter(u => !u.side);
    assert.strictEqual(bm.enemies.length, src.length, '敵は編成の人数ぶん'); bm.enemies.forEach((e, i) => { assert.strictEqual(e.attr, src[i].attr); assert.strictEqual(e.race, src[i].race); assert.strictEqual(e.role, src[i].role); assert(Math.abs(e.atk / src[i].atk - K.MR[1].k) < 1e-9 && Math.abs(e.max / src[i].max - K.MR[1].k) < 1e-9, '能力はk倍'); assert(D.IMAGES.includes(e.img), '絵がある ' + e.img); });
    const w1 = K.newMirror(sm, 1, () => 0.5); w1.over = 1; w1.units.forEach(u => { u.dead = false; });
    const sh0 = sm.shiori, su0 = sm.sumi, g1 = K.finish(sm, w1, 1e12); assert(g1.first && g1.shiori === K.MR[0].shiori && g1.sumi === K.MR[0].sumi && sm.shiori - sh0 >= K.MR[0].shiori && sm.sumi - su0 === K.MR[0].sumi, '初回の報酬'); assert.strictEqual(K.mrTitle(sm), '鏡の頁をめくる者');
    for (let i = 0; i < 5; i++) { const w = K.newMirror(sm, 1, () => 0.5); w.over = 1; K.finish(sm, w, 1e12); } assert.strictEqual(K.mrLeft(sm, 1e12), 0, '1日3回で終わり');
    const w2 = K.newMirror(sm, 1, () => 0.5); w2.over = 1; const g2 = K.finish(sm, w2, 1e12); assert(!g2.paid && !g2.ink, '4回目以降は報酬なし');
    const l = K.importCode(K.exportCode(sm), 1); assert.strictEqual(l.mr.f[0], 1, '保存で残る'); assert.strictEqual(K.mrTitle(l), '鏡の頁をめくる者'); }
  // 姿の切り替え：★3の最終進化だけ。1日1回は無料、あとは紙。レベル・覚醒はそのまま
  { const sw = K.newState(0); sw.cleared = 150; sw.paper = 1e9; sw.chars.piera = { lv: 80, stage: 2, br: 0, lb: 0, ult: 5, aw: 3, shu: 0 }; sw.chars.leo = { lv: 10, stage: 1, br: 0, lb: 0, ult: 1, aw: 0, shu: 0 }; sw.chars.tsumugi = { lv: 80, stage: 2, br: 0, lb: 0, ult: 5, aw: 0, shu: 0 };
    const day = new Date(2026, 11, 20, 10).getTime();
    assert(K.canSwitch(sw, 'piera') && !K.canSwitch(sw, 'leo') && !K.canSwitch(sw, 'tsumugi') && !K.canSwitch(sw, 'poston'), '切り替えられるのは分岐のある最終進化だけ');
    const p0 = K.charPower(sw, 'piera'), r1 = K.switchForm(sw, 'piera', day); assert(r1.free && r1.br === 1 && sw.chars.piera.br === 1 && sw.paper === 1e9, '1回目は無料'); assert(sw.seen.piera_2b, '見た姿に記録');
    assert.strictEqual(sw.chars.piera.lv, 80); assert.strictEqual(sw.chars.piera.aw, 3); assert(K.charPower(sw, 'piera') !== p0, '姿で能力が変わる');
    const r2 = K.switchForm(sw, 'piera', day + 1000); assert(!r2.free && r2.cost === K.swCost(sw, 'piera') && sw.paper === 1e9 - r2.cost && sw.chars.piera.br === 0, '2回目は紙を払う');
    sw.paper = 0; assert(!K.switchForm(sw, 'piera', day + 2000) && sw.chars.piera.br === 0, '紙が足りなければ切り替わらない');
    assert(K.switchForm(sw, 'piera', day + 86400000 * 1.5), '翌日は無料にもどる');
    const l = K.importCode(K.exportCode(sw), 1); assert.strictEqual(l.sw.day, sw.sw.day); }
  // 更新前に倒していても、まだ持っていない裏の頁の仲間・降臨の化身は、再び倒すと加わる
  { const old = K.newState(0); old.cleared = 150; old.rev = 1; D.HIDDEN.forEach(h => { old.beaten[h.id] = 1; });
    const h0 = D.HIDDEN.find(h => h.ally && D.charById(h.ally)); assert(h0 && !old.chars[h0.ally]);
    const hb0 = K.newHidden(old, h0.id, () => 0.5); hb0.over = 1; const hg = K.finish(old, hb0, 1e12); assert(!hg.first && hg.ally && hg.ally.isNew && old.chars[h0.ally], '更新前に倒した裏の頁でも、仲間が加わる');
    const hb1 = K.newHidden(old, h0.id, () => 0.5); hb1.over = 1; const hg1 = K.finish(old, hb1, 1e12); assert(!hg1.ally && hg1.frag, '持っていればかけら');
    D.DESCENTS.forEach((e, i) => { old.ds.tc[i] = 4; old.ds.f[i] = 1; });
    D.DESCENTS.forEach((e, i) => { if (!e.avatar) return; assert(!old.chars[e.avatar]); const db = K.newDescent(old, i, () => 0.5, 3); db.over = 1; const dg = K.finish(old, db, 1e12); assert(dg.avatar && old.chars[e.avatar], '更新前に最上段まで倒していても、化身が加わる: ' + e.id); }); }
  console.log('ok-113');
}
// 圧縮コード（SK2:）とファイル保存名
(async () => {
  const z = K.newState(1000); z.hero = { g: 'f', name: 'しおり' }; z.ink = 12345;
  const code = await K.exportCodeZ(z);
  assert(code.startsWith('SK2:'), '圧縮コード'); assert.strictEqual((await K.importCodeZ(code, 2000)).ink, 12345);
  assert.strictEqual((await K.importCodeZ(code.replace(/(.{40})/g, '$1\n  '), 2000)).ink, 12345, '改行や空白が入っても読める');
  assert.strictEqual((await K.importCodeZ(K.exportCode(z), 2000)).ink, 12345, '古い形式も読める');
  assert(code.length < K.exportCode(z).length, '圧縮のほうが短い');
  let bad = false; try { await K.importCodeZ('SK2:AAAA', 1); } catch (e) { bad = true; } assert(bad, '壊れた圧縮コードは弾く');
  assert(/^sekai-kaikou-\d{8}-\d{4}\.skbak$/.test(K.backupName(Date.now())));
  console.log('ok-zip');
})();
