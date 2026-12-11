// ===== 次のアップデート用の「下準備」。index.html は読み込まない（ゲームには出ない） =====
// 出すとき：index.html と sw.js の一覧に足し、画像を img/c に移して tools/artrev.py を実行。
//   ・降臨の4体目「索引の大樹」と、絶の初回クリアで仲間になる化身「ネノコ」
//   ・ゲームでの動作の確認は  node tools/nextsim.js
(function (g) {
const NEXT = {};
NEXT.CHAR = { row: ['nenoko', 'ネノコ', 3, 'sui', 'mamono', 'def', 'revive', ['根っこの子', '索引の芽守り', '索引の大樹の化身'], ['ぬくぬく', '芽吹きの根', '大樹・索引の抱擁'], 'beast'],
  style: ['shield', 'seed', 'leaf'], trait: 'holy', skill: { t: 'kab', name: 'ネノコ・木陰' },
  lore: ['「……ぬくぬく。ここ、あったかいよ」', '索引の大樹の根もとから生まれた、小さな芽守り。頁を抱きしめて、倒れかけた仲間の根を張り直す。', '誰かの探しものが、ちゃんと見つかること。', '雨上がりの、土のにおい。', '大事な頁を、引き抜かれてしまうこと。', '頁の番号を、小さく数える。', '実は、大樹の枝の先にある実を、ひとつも食べたことがない。'],
  grown: ['「ぬくぬく。まだ、のびるよ」', '索引の芽守りとなった。細い根が頁の間をつないで、仲間の傷をそっとふさぐ。', '「見つからないものは、ここにあるよ」', '索引の大樹の化身となった。巨大な枝葉が頁をつなぎ、倒れた仲間をもう一度立たせる。'],
  inter: ['根っこの子', '索引の大樹は、書庫のすべての言葉の行き先を、根で覚えていた。覚えすぎて、動けなくなっていた。', 'ある日、根の先から小さな芽が出て、子どもになった。「ぬくぬく」と、はじめて言った。', '今、書庫には、芽守りの席がある。探しものをする誰かが、ふと、あたたかくなる。'] };
NEXT.DESCENT = { id: 'tree', gold: 'c_gtree', avatar: 'nenoko', name: '索引の大樹', no: '四の降臨', attr: 'sui', race: 'mamono', img: 'ds_tree', bg: 'sakuin', sig: 'ds_tree', traits: ['regen', 'hard'], charm: 'c_mamono',
  intro: ['書庫の奥で、一本の木が、静かに背を伸ばした。', '枝には頁の番号札が実り、根は、すべての棚の下へ潜っている。', '大樹は、探しものを、すべて覚えている。ただし、見つけさせるつもりはない。'], text: '頁の番号を実らせた、索引の大樹。' };
NEXT.DS = { unlock: 150, hp: 3.4, atk: 1.25, rec: 3.2, shiori: 20000, copies: 4, ink: 40 };
NEXT.GOLD = { id: 'c_gtree', kind: 'gold', key: 'gtree', mark: '索', name: '索引の金しおり', eff: 'loot', base: 0.2, step: 0.05, text: '勝ったときのインクと紙がとても増える', bg: 'sakuin', trait: 'pack' };
NEXT.EMBLEM = { id: 'em_tree', ds: 3, name: '索引の刻印', atk: [0.03, 0.06, 0.1], hp: [0.04, 0.08, 0.14], text: '全員の攻撃と体力が上がる' };
NEXT.TITLES = ['芽を探す者', '枝を見つける者', '索引を継ぐ者'];
NEXT.SIG = { ds_tree: { name: '索引の大繁茂', fx: 'tree', bgm: 'ura3', title: '降臨' } };
NEXT.apply = (D, K) => {
  if (D.DESCENTS.some(e => e.id === 'tree')) return false;
  const c = NEXT.CHAR; D.CHARS.push({ id: c.row[0], name: c.row[1], rarity: c.row[2], attr: c.row[3], race: c.row[4], role: c.row[5], ult: c.row[6], forms: c.row[7], ultNames: c.row[8], shape: c.row[9] });
  D.STYLE.nenoko = c.style; D.CTRAIT.nenoko = c.trait; D.SKILL.nenoko = c.skill;
  D.LORE.nenoko = c.lore; D.GROWN.nenoko = c.grown; D.INTER.nenoko = c.inter;
  ['NO_BRANCH', 'FEST_ONLY'].forEach(k => D[k].push('nenoko'));
  D.CHARMS.push(NEXT.GOLD); D.EMBLEMS.push(NEXT.EMBLEM); D.DS_TITLES.push(NEXT.TITLES);
  Object.assign(D.SIGS, NEXT.SIG); D.IMAGES.push('ds_tree', 'nenoko_0', 'nenoko_1', 'nenoko_2');
  D.DESCENTS.push(NEXT.DESCENT); K.DS.push(NEXT.DS);
  return true;
};
g.NEXT = NEXT;
if (typeof module !== 'undefined') module.exports = NEXT;
})(typeof window !== 'undefined' ? window : globalThis);
