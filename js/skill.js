// 友情スキル：仲間ひとりひとりが持つ、特性とは別の小技。条件を満たすと自動で出る。進化と朱入れで強くなる
(function (g) {
const D = g.D || (typeof require !== 'undefined' ? require('./data.js') : null);
// 型：trig=いつ出るか、cd=いちど出てからの間（秒）、tick=一定間隔で出るもの（秒）、nouns=属性ごと（紅・翠・蒼・金・紫）の名前の部品
const T = {
  sho: { label: '初撃', trig: 'wave', cd: 0, desc: '波のはじめに、いちばん体力の高い敵へ一撃', nouns: ['紅の先陣', '若葉の先駆け', '蒼の一番槍', '金の初太刀', '紫の先手'] },
  iji: { label: '遺志', trig: 'fall', cd: 4, desc: '味方が倒れると、敵全体へ反撃する', nouns: ['燃え残り', '散り際の若葉', '最後の波', '金の遺言', '影の置き土産'] },
  kari: { label: '刈り取り', trig: 'kill', cd: 0, desc: '敵を倒すと、必殺ゲージがたまる', nouns: ['紅の収穫', '翠の鎌', '蒼い刈り跡', '金の落穂拾い', '紫の後始末'] },
  saie: { label: '冴え', trig: 'crit', cd: 2.5, desc: '会心が出ると、別の敵にも追撃する', nouns: ['紅の閃き', '翠の目利き', '蒼の見切り', '金の勘', '紫の見通し'] },
  goh: { label: '呼応', trig: 'ult', cd: 4, desc: '味方が必殺を出すと、一緒に追撃する', nouns: ['火の呼び声', '葉擦れの返事', '波の相づち', '金の拍子', '影の合いの手'] },
  ame: { label: '雨垂れ', trig: 'tick', cd: 0, every: 6, desc: '一定の間ごとに、敵へ小さな一撃', nouns: ['火の粉', '露の一滴', 'しぶき', '金の砂', '紫煙'] },
  tate: { label: '盾', trig: 'wave', cd: 0, desc: '波のはじめに、味方全体の被害を減らす', nouns: ['紅の幕', '葉の盾', '蒼の壁', '金の守り', '紫の帳'] },
  han: { label: '反撃', trig: 'hurt', cd: 3, desc: '攻撃を受けると、その敵へ反撃する', nouns: ['火返し', '棘返し', '波返し', '金返し', '影返し'] },
  kab: { label: '庇い', trig: 'low', cd: 0, desc: '味方の体力が危ないとき、一度だけその味方を回復する', nouns: ['紅の袖', '木陰', '蒼い傘', '金の羽織', '紫の袖'] },
  fum: { label: '踏みとどまり', trig: 'self', cd: 0, desc: '自分の体力が危ないとき、一度だけ回復する', nouns: ['火事場の底力', '根性の根', '潮目', '金の意地', '影の粘り'] },
  shi: { label: '雫', trig: 'tick', cd: 0, every: 7, desc: '一定の間ごとに、いちばん傷ついた味方を回復する', nouns: ['紅の雫', '若葉の露', '蒼の雫', '金の雫', '紫の雫'] },
  ino: { label: '祈り', trig: 'wave', cd: 0, desc: '波のはじめに、味方全体を少し回復する', nouns: ['火の祈り', '森の祈り', '海の祈り', '金の祈り', '夜の祈り'] },
  mod: { label: '呼び戻し', trig: 'fall', cd: 0, desc: '最初に倒れた味方を、一度だけ起こす', nouns: ['火の産声', '芽吹き', '潮の満ち', '金の目覚め', '月の戻り'] },
  koe: { label: '声援', trig: 'ult', cd: 3, desc: '味方が必殺を出すと、ほかの味方の必殺ゲージがたまる', nouns: ['紅の鬨', '翠の歓声', '蒼の声援', '金の喝采', '紫の囁き'] },
  gou: { label: '号砲', trig: 'wave', cd: 0, desc: '波のはじめに、味方全体の必殺ゲージがたまる', nouns: ['火蓋', '若葉の笛', '蒼の鐘', '金の太鼓', '紫の拍子木'] },
  kus: { label: 'ひと息', trig: 'tick', cd: 0, every: 5, desc: '一定の間ごとに、自分の必殺ゲージがたまる', nouns: ['火の息', '森の息', '海の息', '金の息', '夜の息'] },
};
const POOL = {
  atk: ['sho', 'iji', 'kari', 'saie', 'goh', 'ame'],
  def: ['tate', 'han', 'kab', 'fum'],
  heal: ['shi', 'ino', 'mod', 'kab'],
  sup: ['koe', 'gou', 'kus', 'goh'],
};
const AT = ['beni', 'sui', 'sou', 'kin', 'shi'], S = {}, idx = {};
D.CHARS.forEach(c => {
  const p = POOL[c.role], k = idx[c.role] = (idx[c.role] || 0) + 1, t = p[(k - 1 + AT.indexOf(c.attr)) % p.length];
  S[c.id] = { t, name: c.name + '・' + T[t].nouns[AT.indexOf(c.attr)] };
});
D.SK_TYPES = T; D.SKILL = S;
if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
