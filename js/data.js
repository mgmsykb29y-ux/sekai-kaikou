// ゲームのデータ。キャラ・属性・章を増やすときは、このファイルに足すだけでよい。
(function (g) {
const D = {};
D.VERSION = '0.9.1';
D.ATTRS = {
  beni: { name: '紅', color: '#e5483f', strong: ['sui'] },
  sui:  { name: '翠', color: '#35b36b', strong: ['sou'] },
  sou:  { name: '蒼', color: '#3d8fe0', strong: ['beni'] },
  kin:  { name: '金', color: '#e8b021', strong: ['shi'] },
  shi:  { name: '紫', color: '#8b5bd1', strong: ['kin'] },
};
D.RACES = {
  hito: { name: '人', strong: 'jutsu' }, kishi: { name: '騎士', strong: 'mamono' },
  jutsu: { name: '術師', strong: 'kijin' }, yusha: { name: '勇者', strong: 'mazoku' },
  mazoku: { name: '魔族', strong: 'kami' }, kami: { name: '神', strong: 'mamono' },
  mamono: { name: '魔物', strong: 'hito' }, kijin: { name: '機人', strong: 'kishi' },
};
D.ROLES = {
  atk: { name: '攻', atk: 1.3, hp: 0.8 }, def: { name: '守', atk: 0.7, hp: 1.7 },
  heal: { name: '癒', atk: 0.7, hp: 1.1 }, sup: { name: '支', atk: 0.9, hp: 1.1 },
};
D.ULTS = {
  burst: '敵1体に大ダメージ', nova: '敵全体にダメージ', heal: '味方全体を回復',
  guard: '味方全体の被害を減らす', rally: '味方全体の攻撃を上げる',
};
// rate: 召喚の出現率　lb: 重なり1段の伸び。★1を最大まで重ねても★3の基本の強さは超えない
D.RARITY = { 1: { base: 10, rate: 0.785, lb: 0.08 }, 2: { base: 12, rate: 0.185, lb: 0.12 }, 3: { base: 15, rate: 0.03, lb: 0.25 } };
// [id, 名前, ★, 属性, 種族, 役割, 必殺の型, 進化名3つ, 必殺名3つ, 見た目の型]
const C = [
['leo','レオ',3,'beni','yusha','atk','burst',['ヒーロー志望の少年','聖剣の勇者','暁の英雄王'],['段ボール斬り','聖剣一閃','暁天・王道斬'],'human'],
['gaou','ガオウ',2,'beni','kishi','def','guard',['工事の誘導員','赤鋼の騎士','城塞将軍'],['通行止め','赤鋼の大盾','不落の城塞'],'human'],
['ririka','リリカ',2,'beni','mazoku','atk','nova',['家出した魔王の娘','小悪魔姫','紅蓮の女王'],['かんしゃく玉','小悪魔の舞','紅蓮の戴冠'],'human'],
['poston','ポストン',1,'beni','mamono','def','guard',['歩くポスト','配達獣','要塞ポスト'],['かたい口','速達ガード','要塞投函'],'box'],
['harimaru','ハリマル',1,'beni','mamono','atk','nova',['ハリネズミ','針玉の闘士','流星針獣'],['ちくちく','針玉乱舞','流星の雨'],'beast'],
['natsuki','ナツキ',1,'beni','hito','sup','rally',['応援団の少女','熱唱の歌い手','戦場の歌姫'],['フレー！','熱唱ライブ','凱歌'],'human'],
['mio','ミオ',3,'sou','kami','heal','heal',['傘の迷子','雨の使い','大海の女神'],['あまやどり','恵みの雨','大海の抱擁'],'human'],
['chloe','クロエ',2,'sou','jutsu','sup','rally',['図書委員','時詠みの術師','時の大賢者'],['返却期限','時詠み','刻の書架'],'human'],
['aegis','アイギス',2,'sou','kijin','def','guard',['警備ロボ','蒼盾の機兵','城壁要塞'],['警戒モード','蒼盾展開','城壁防陣'],'robot'],
['pukari','ぷかり',1,'sou','mamono','heal','heal',['空飛ぶクラゲ','月夜クラゲ','星海クラゲ'],['ぷかぷか','月の雫','星海の揺りかご'],'jelly'],
['penta','ペンタ',1,'sou','mamono','atk','burst',['マフラーペンギン','波乗り剣士','大海の将'],['すべりアタック','波乗り斬り','大海嘯'],'beast'],
['souta','ソウタ',1,'sou','hito','atk','burst',['水泳部員','潮の槍使い','海流の槍聖'],['ターンキック','潮突き','海流貫'],'human'],
['moko','モコ',3,'sui','mamono','def','guard',['眠たい子羊','雲の大羊','世界を夢見る獣'],['おひるね','雲のふとん','夢見る大地'],'beast'],
['hisui','ヒスイ',2,'sui','kishi','atk','burst',['弓道部員','風の弓騎士','森羅の射手'],['会心の射','疾風の矢','森羅万矢'],'human'],
['tome','トメ',2,'sui','jutsu','heal','heal',['駄菓子屋のおばあちゃん','薬草の魔女','若返りの大魔女'],['飴ちゃん','秘伝の薬湯','常若の秘薬'],'human'],
['sasamaru','ササ丸',1,'sui','mamono','def','guard',['子パンダ','拳法パンダ','仙獣'],['ごろん','鉄壁の構え','仙気の守り'],'beast'],
['mogu','モグ',1,'sui','mamono','atk','nova',['モグラ','ドリル職人','地核の掘削王'],['ほりほり','ドリル突撃','地核震撃'],'beast'],
['kamere','カメレ',1,'sui','mamono','sup','rally',['カメレオン','忍びトカゲ','虹の幻竜'],['いろがえ','忍法・影分身','虹幻の舞'],'beast'],
['fuku','フク',3,'kin','kami','sup','rally',['まんまる福の神','招福神','天秤の神'],['にこにこ','招福の鈴','天秤の裁き'],'human'],
['zero','ゼロ',3,'kin','kijin','atk','nova',['箱型おもちゃロボ','白金の機士','星間決戦機'],['ぜんまいパンチ','白金光刃','星間主砲'],'robot'],
['seira','セイラ',2,'kin','yusha','heal','heal',['看護学生','癒しの剣士','暁の聖女'],['応急手当','癒しの剣舞','暁の祝福'],'human'],
['kotaro','コタロウ',2,'kin','kishi','def','guard',['柴犬の見習い','柴犬騎士','黄金の守護獣'],['おすわり','忠義の盾','黄金の咆哮'],'beast'],
['maneki','マネキ',1,'kin','mamono','sup','rally',['招き猫','商売猫又','大判の化け猫'],['まねき手','商売繁盛','大判振る舞い'],'beast'],
['ken','ケン',1,'kin','hito','atk','burst',['自転車配達員','疾風の走者','光速の運び屋'],['立ちこぎ','疾風蹴り','光速便'],'human'],
['noir','ノワール',3,'shi','mazoku','atk','nova',['黒猫','夜の魔侯','終焉の魔王'],['ねこパンチ','夜会の宴','終焉の月'],'cat'],
['yoru','ヨル',2,'shi','jutsu','sup','rally',['見習い占い師','星詠みの魔女','運命の紡ぎ手'],['今日の運勢','星詠み','運命改紡'],'human'],
['guren','グレン',2,'shi','mazoku','def','guard',['無口な用心棒','角鎧の鬼','冥府の門番'],['にらみ','鬼の仁王立ち','冥府の門'],'human'],
['batton','バットン',1,'shi','mamono','atk','burst',['傘コウモリ','夜会の紳士','月蝕の伯爵'],['かぷり','紳士の一撃','月蝕'],'bat'],
['nui','ヌイ',1,'shi','mamono','def','guard',['破れたぬいぐるみ','継ぎはぎ巨兵','思い出の守り神'],['ぎゅっ','継ぎはぎの壁','思い出の灯台'],'beast'],
['takosumi','タコスミ',1,'shi','mamono','sup','rally',['子ダコ','墨絵師','深淵の画伯'],['すみはき','墨絵の加勢','深淵大壁画'],'jelly'],
['kotoha','コトハ',3,'shi','jutsu','sup','rally',['名札のない少女','名呼びの子','万の名を呼ぶ者'],['よびかけ','名呼びの声','万名の翼'],'human'],
['mitsuru','ミツル',2,'kin','hito','atk','burst',['写真館の見習い','光の記録者','追憶の映写師'],['はいチーズ','閃光撮影','追憶映写'],'human'],
['genji','ゲンジ',2,'sui','hito','def','guard',['将棋好きのおじいさん','駒の軍師','盤上の大名人'],['まったなし','駒の守り','盤上不落'],'human'],
['todoro','トドロ',1,'beni','kijin','sup','rally',['太鼓ロボ','祭りの太鼓打ち','雷鼓の機神'],['とんとん','祭り囃子','雷鼓轟轟'],'robot'],
['ruru','ルル',1,'sou','mamono','heal','heal',['雫のカタツムリ','竪琴の殻守り','螺旋殻の神獣'],['ぬめぬめ','水の調べ','大渦の恵み'],'jelly'],
['rose','ロゼ',3,'beni','hito','atk','nova',['バレエ教室の少女','剣の舞姫','緋の鳳舞姫'],['くるくる','剣舞一閃','鳳凰乱舞'],'human'],
['chris','クリス',2,'sou','kishi','def','guard',['硝子の兵隊人形','硝子の剣士','万華の騎士'],['気をつけ','硝子の守り','万華の城'],'human'],
['kero','ケロ王子',2,'kin','yusha','atk','burst',['王冠の子ガエル','蛙の王子','黄金の蝦蟇王'],['ぴょん','まり蹴り','黄金大まり'],'beast'],
['mameru','マメル',1,'sui','mamono','def','guard',['豆の芽','つるの闘士','雲突きの豆の木'],['ふたば','つるの壁','天までのびる'],'beast'],
['horo','ホロ',1,'shi','mamono','heal','heal',['絵本の子フクロウ','語り部フクロウ','千夜の大梟'],['よみきかせ','夜の語り','千夜一夜'],'bat'],
];
D.CHARS = C.map(c => ({ id: c[0], name: c[1], rarity: c[2], attr: c[3], race: c[4], role: c[5], ult: c[6], forms: c[7], ultNames: c[8], shape: c[9] }));
// 攻撃の型（js/fx.js の FX.STYLES）。[進化1, 進化2, 最終, 最終の分岐B]。キャラを足すときは必ず書く
D.STYLE = {
  leo: ['smash', 'slash', 'slash', 'twin'], gaou: ['smash', 'slash', 'shield'], ririka: ['bomb', 'flame', 'flame'],
  poston: ['paper', 'paper', 'cannon'], harimaru: ['charge', 'ball', 'spike'], natsuki: ['sound', 'sound', 'sound'],
  mio: ['water', 'water', 'water', 'spear'], chloe: ['paper', 'time', 'time'], aegis: ['charge', 'shield', 'fist'],
  pukari: ['bubble', 'moon', 'star'], penta: ['charge', 'water', 'smash'], souta: ['fist', 'spear', 'spear'],
  moko: ['charge', 'charge', 'leaf', 'charge'], hisui: ['arrow', 'arrow', 'arrow'], tome: ['ball', 'potion', 'leaf'],
  sasamaru: ['smash', 'fist', 'fist'], mogu: ['claw', 'drill', 'drill'], kamere: ['claw', 'shuriken', 'beam'],
  fuku: ['bell', 'smash', 'light', 'leaf'], zero: ['fist', 'slash', 'cannon', 'beam'], seira: ['cross', 'slash', 'light'],
  kotaro: ['smash', 'slash', 'claw'], maneki: ['coin', 'coin', 'coin'], ken: ['charge', 'fist', 'thunder'],
  noir: ['claw', 'dark', 'scythe', 'slash'], yoru: ['orb', 'star', 'star'], guren: ['fist', 'scythe', 'chain'],
  batton: ['claw', 'spear', 'moon'], nui: ['smash', 'fist', 'light'], takosumi: ['ink', 'ink', 'ink'],
  kotoha: ['tag', 'tag', 'feather', 'dark'], mitsuru: ['flash', 'flash', 'flash'], genji: ['piece', 'piece', 'piece'],
  todoro: ['drum', 'drum', 'thunder'], ruru: ['bubble', 'sound', 'water'], rose: ['dance', 'dance', 'petal', 'feather'],
  chris: ['shard', 'slash', 'spear'], kero: ['charge', 'ball', 'ball'], mameru: ['leaf', 'vine', 'vine'], horo: ['paper', 'star', 'feather'],
};
D.styleOf = (id, stage, br) => D.STYLE[id][br === 1 && stage === 2 && D.STYLE[id][3] ? 3 : stage];
// ★3の最終進化の分岐B（分岐Aは forms[2]）
D.BRANCH = {
  leo: ['紅蓮の覇剣王', '覇王双牙'], mio: ['嵐の戦神', '神嵐の槍'], moko: ['悪夢の角獣', '悪夢の突進'],
  fuku: ['豊穣の大神', '五穀豊穣'], zero: ['守護天機', '天機の輪'], noir: ['夜明けの黒王', '夜明けの誓剣'],
  kotoha: ['忘れ守り', '忘却の抱擁'], rose: ['黒鳥の舞姫', '黒鳥の一刺し'],
};
D.BONDS = [
  { name: '勇者と魔王', need: ['leo', 'noir'], atk: 0.3, hp: 0 },
  { name: '雨とひつじ雲', need: ['mio', 'moko'], atk: 0, hp: 0.3 },
  { name: '郵便屋さん', need: ['poston', 'ken'], atk: 0.25, hp: 0.15 },
  { name: 'ぷかぷか海中隊', need: ['pukari', 'takosumi', 'penta'], atk: 0.3, hp: 0.3 },
  { name: '放課後クラブ', need: ['natsuki', 'souta'], atk: 0.25, hp: 0.15 },
  { name: 'もふもふ同盟', need: ['kotaro', 'maneki', 'sasamaru'], atk: 0.3, hp: 0.3 },
  { name: '夜の茶会', need: ['yoru', 'batton'], atk: 0.25, hp: 0.15 },
  { name: '思い出の記録', need: ['kotoha', 'mitsuru'], atk: 0.25, hp: 0.15 },
  { name: '祭りだわっしょい', need: ['todoro', 'natsuki'], atk: 0.3, hp: 0 },
  { name: 'おもちゃ箱の王宮', need: ['chris', 'kero'], atk: 0.15, hp: 0.25 },
  { name: '読み聞かせの時間', need: ['horo', 'chloe'], atk: 0, hp: 0.3 },
  { name: 'ゆっくり育つ', need: ['ruru', 'mameru'], atk: 0, hp: 0.3 },
];
// 改稿：敵の性質を書き換える。unlock は必要なクリア数
// regen 以降は第2部（51ステージ〜）で登場する
D.TRAITS = { hard: '硬い', fast: '速い', big: '大きい', sharp: '鋭い', regen: '治る', pack: '群れる', thorn: '痛い' };
D.REWRITES = [
  { id: 'fast', from: '速い', to: '遅い', unlock: 0, desc: '敵の攻撃が遅くなる' },
  { id: 'hard', from: '硬い', to: '脆い', unlock: 3, desc: '敵が受ける傷が増える' },
  { id: 'big', from: '大きい', to: '小さい', unlock: 7, desc: '敵の体力が減る' },
  { id: 'sharp', from: '鋭い', to: '鈍い', unlock: 12, desc: '敵の攻撃力が下がる' },
  { id: 'regen', from: '治る', to: '治らない', unlock: 54, desc: '敵が回復しなくなる' },
  { id: 'pack', from: '群れる', to: 'はぐれる', unlock: 64, desc: '敵が仲間の数で強くならない' },
  { id: 'thorn', from: '痛い', to: '痛くない', unlock: 74, desc: '攻撃しても反撃を受けない' },
];
D.HERO_RANKS = [
  { name: '一文字', at: 0, mult: 1, note: '敵の性質を1つ書き換える' },
  { name: '数値', at: 10, mult: 1.5, note: '味方の攻撃と体力が1.5倍' },
  { name: '性質', at: 20, mult: 2.5, note: '改稿を2つ同時に使える' },
  { name: '法則', at: 30, mult: 5, note: '味方の攻撃と体力が5倍' },
  { name: '世界', at: 45, mult: 12, note: '味方の攻撃と体力が12倍' },
];
// 章。enemies: [名前, 属性, 種族, 仮の見た目, 画像キー（あれば）]
D.CHAPTERS = [
  { id: 'gendai', name: '現代', sky: ['#9ed8ff', '#e9f7ff'], ground: '#8fcf7a',
    intro: ['駅前の看板の文字が、虫のように動いた。', '見えているのは、あなただけ。一文字なら、書き換えられる。', '電柱には、名前の欄が空白の「尋ね人」の貼り紙。'],
    outro: '貼り紙の写真の人を、誰も知らないという。……母親さえも。',
    enemies: [['誤植の自販機','beni','kijin','box','mob1_0'],['曲がった標識','kin','kijin','box','mob1_1'],['インク傘','sou','mamono','jelly','mob1_2'],['紙くず犬','sui','mamono','beast','mob1_3'],['割れ画面虫','shi','mamono','bat','mob1_4'],['貼り紙の幽霊','shi','mamono','bat','mob1_5']],
    boss: ['看板の主','kin','kijin','robot','boss1_0'] },
  { id: 'ikai', name: '異界', sky: ['#c9a9f0', '#ffe3f0'], ground: '#8aa0c8',
    intro: ['鳥居の向こうは、書きかけのまま放り出された街だった。', '白く塗られた人影が、誰かの名前を探している。'],
    outro: '司書は言った。「消したのではない。最初から居なかったことにしたのだ」',
    enemies: [['逆さ鳥居','beni','kijin','box','mob2_0'],['頁の蛾','sui','mamono','bat','mob2_1'],['インク沼の手','shi','mamono','jelly','mob2_2'],['歪み時計','kin','kijin','robot','mob2_3'],['白塗りの影','sou','hito','human','mob2_4']],
    boss: ['空白の司書','shi','jutsu','human','boss1_1'] },
  { id: 'makai', name: '魔界', sky: ['#5a2d4f', '#e0705a'], ground: '#6b4050',
    intro: ['赤インクの雨が降る。ここでは間違いは「処分」される。', '魔族たちもまた、消される側だった。'],
    outro: '校正の魔将の手帳に、あなたの名前があった。日付は、明日。',
    enemies: [['赤字の兵','beni','mazoku','human','mob3_0'],['削除の蝙蝠','shi','mazoku','bat','mob3_1'],['訂正鬼','sui','mazoku','human','mob3_2'],['溶けた原稿','sou','mamono','jelly','mob3_3'],['処分印の巨像','beni','kijin','robot','mob3_4']],
    boss: ['校正の魔将','beni','mazoku','human','boss1_2'] },
  { id: 'shinkai', name: '神界', sky: ['#ffe9a8', '#fffaf0'], ground: '#d9d2b8',
    intro: ['白く、静かで、誤りが一つもない場所。', '神は微笑む。「悲しい頁は、無いほうがいい」'],
    outro: '消された人々は、白紙の裏側にまだ残っている。',
    enemies: [['白の番兵','kin','kami','human','mob4_0'],['消し跡','sou','kami','jelly','mob4_1'],['整列する輪','sui','kijin','robot','mob4_2'],['清書の使い','shi','kami','bat','mob4_3'],['傾かぬ天秤','kin','kami','human','mob4_4'],['笑う仮面群','shi','kami','beast','mob4_5']],
    boss: ['白消しの神','kin','kami','human','boss1_3'] },
  { id: 'tajigen', name: '多次元', sky: ['#0d1030', '#3b2c6b'], ground: '#2a2450',
    intro: ['無数の「別の版」が星のように浮かんでいる。', 'そのうちの一つで、あなたは消されていた。'],
    outro: '白紙の化身がほどけ、消された名前がこぼれ落ちた。けれど、まだ足りない。残りは、紙の裏側だ。',
    enemies: [['下書きの影','shi','hito','human','mob5_0'],['星喰い虫','sou','mamono','bat','mob5_1'],['万年筆の兵','kin','kijin','robot','mob5_2'],['別版の獣','beni','mamono','beast','mob5_3'],['綴じ紐の蛇','sui','mamono','jelly','mob5_4'],['割れた鏡','sou','kami','box','mob5_5']],
    boss: ['白紙の化身','sou','kami','human','boss3_0'] },
  { id: 'hakushi', name: '白紙の裏側', sky: ['#d8d0e8', '#f6efe2'], ground: '#cbb79c',
    intro: ['頁の裏には、忘れられた物が静かに積もっていた。', '名札を下げた少女が言う。「ここの人はみんな、呼ばれるのを待ってる」', '誰も座っていない教室の机が、遠くで軋んだ。'],
    outro: '空席の王が崩れると、机の一つ一つに名前が戻った。あの尋ね人の席も、あった。',
    enemies: [['歩くブランコ','sui','kijin','box','mob6_0'],['砂嵐の画面','sou','kijin','box','mob6_1'],['覗き箪笥','shi','mamono','box','mob6_2'],['外れた木馬','kin','mamono','beast','mob6_3'],['首巡り人形','shi','mamono','human','mob6_4'],['靴の行列','beni','mamono','beast','mob6_5']],
    boss: ['空席の王','kin','kijin','robot','boss6_0'] },
  { id: 'dowa', name: '童話の版', sky: ['#ff8a9a', '#ffd1b0'], ground: '#9a7a5a',
    intro: ['絵本の森では、どの話も「めでたし」の頁で止まっている。', '笑ったまま動けない者たちが、続きを怖がっていた。'],
    outro: '女王蜘蛛の糸が切れ、物語がまた動き出した。幸せかどうかは、この先で決まる。つづく。',
    enemies: [['噛みつく菓子の家','beni','mamono','box','mob7_0'],['吊られた操り人形','shi','kijin','human','mob7_1'],['虫食いりんご','sui','mamono','jelly','mob7_2'],['時間切れの馬車','kin','kijin','box','mob7_3'],['茨の寝台','sui','mamono','box','mob7_4'],['笑う案山子','kin','mamono','human','mob7_5']],
    boss: ['めでたしの女王蜘蛛','beni','mazoku','beast','boss7_0'] },
];
D.STAGES_PER_CHAPTER = 10;
// 第1部の物語（章ごと：始め intro／中盤 mid（5の前）／ボス前 pre（10の前）／終わり outro）
// 語りと、最初からいる仲間（ナツキ・ポストン・ぷかり）だけを使う
[
{ intro: [
  '駅前の看板の文字が、虫のように動いた。',
  '見えているのは、あなただけ。そして一文字だけなら、書き換えられる。',
  '電柱には「尋ね人」の貼り紙。名前の欄だけが、白く抜けている。',
  'ナツキ「ねえ、その貼り紙、見てるの？　……よかった。わたし以外にも見える人がいた」',
  'ナツキ「昨日まで、隣の席に誰か座ってた気がするの。名前が、どうしても出てこない」',
], mid: [
  '壊れた文章の怪物は、倒すと短い切れ端を残した。',
  '切れ端には「この人は、はじめから」とだけ書かれ、先が破れている。',
  '足元で丸いポストが、口をぱくぱくさせた。投函口から、宛名のない手紙がのぞく。',
  'ナツキ「ポストンが運んでたの？　これ、あの子からあなた宛てだよ。名前のところ以外は」',
  '手紙には一行。「忘れないでいてくれる人を、探しています」',
], pre: [
  '手紙の消印は、駅前の大看板の真下だった。',
  '看板という看板が寄り集まり、巨大な影になって立ち上がる。',
  'どの看板も同じことを叫んでいる。「ここには誰もいなかった」',
  'ナツキ「いたよ。思い出せなくても、いたことは分かる。だから、どいて！」',
], outro: [
  '看板の主が崩れると、貼り紙の写真に色が戻った。笑っている、同い年くらいの子。',
  'けれど写真を見せて回っても、誰も知らないという。……母親さえも。',
  '貼り紙の裏には、鳥居の絵と、赤いしおりが一枚。あなたが持っているものと、同じ形だった。',
] },
{ intro: [
  '鳥居の向こうは、書きかけのまま放り出された街だった。',
  '窓は半分だけ描かれ、坂道は途中で白く途切れている。',
  'ぷかりが、ふわりと先を泳ぐ。行き先を知っているみたいに。',
  '白く塗られた人影が、誰かの名前を探して歩いていた。口はあるのに、声がない。',
], mid: [
  '人影の一つが、あなたのしおりを指さした。',
  '改稿で「無口」を一文字直すと、かすれた声がこぼれる。',
  '人影「図書室へ。あそこに、消した人の記録がある」',
  'ナツキ「消した人、って……誰かが、わざと消してるってこと？」',
  '人影はうなずく前に、また白くなった。直した一文字が、もう塗り戻されている。',
], pre: [
  '天井の見えない図書室。棚の本は、どれも背表紙が白い。',
  '顔のない司書が、何本もの腕で静かに頁をめくっていた。',
  '司書「閲覧は禁止です。思い出すと、悲しくなる人がいますから」',
  'ナツキ「悲しくなるかどうかは、思い出してから本人が決めるよ」',
], outro: [
  '司書の腕が止まる。一冊だけ、背表紙に色が残っていた。',
  '司書「消したのではありません。最初から居なかったことにしたのです」',
  '司書「命じたのは、ずっと上の方。……下の階には、命じられて消す者たちがいます」',
  '本の中の写真は、あの貼り紙の子だった。次の頁は、赤く塗りつぶされている。',
] },
{ intro: [
  '赤インクの雨が降る。ここでは、間違いは「処分」される。',
  '兵たちは額に赤い印を押され、同じ歩幅で行進していた。',
  '物陰で震える小さな魔族が言う。「ぼくは綴りを一つ間違えた。だから次の番なんだ」',
  '魔族たちもまた、消される側だった。',
], mid: [
  'あなたは魔族の額の「処分」を、一文字だけ書き換えた。',
  '赤い印が薄れ、兵の一人が足を止める。',
  '兵「……自分の名前を、いま思い出した。ずっと番号で呼ばれていた」',
  '兵「将軍の手帳に、消す順番が書いてある。あんたのような者は、いちばん先に載る」',
  'ぷかりが雨を避けて、あなたの肩に寄り添った。',
], pre: [
  '校正の魔将は、人の背丈より大きい赤い筆を引きずって現れた。',
  '魔将「直すとは、正しい形にすることだ。お前のそれは、ただの落書きだ」',
  'ナツキ「間違えたら消す、が正しいの？　直せばいいだけじゃない」',
  '魔将「直した跡は残る。上の方は、跡の残らない頁をお望みだ」',
], outro: [
  '赤い筆が折れ、雨が上がった。魔族たちが、自分の名前を呼び合っている。',
  '魔将の手帳が落ちる。最後の頁に、あなたの名前があった。',
  '日付は、明日。',
  '魔将「急げ。あの方は慈悲深い。だから、ためらわない」',
] },
{ intro: [
  '白く、静かで、誤りが一つもない場所。',
  '花はどれも同じ向きに咲き、誰も泣かず、誰も大声で笑わない。',
  '神は遠くから微笑む。「ようこそ。悲しい頁は、無いほうがいいでしょう」',
  '今日が、手帳に書かれた日だ。',
], mid: [
  '神殿の回廊に、消された日々が額縁に入って飾られていた。',
  'けんかして泣いた放課後。迷子になった夜。言えなかった「ごめん」。',
  'その隣には、仲直りした朝も、迎えに来た手のぬくもりもあった。',
  'ナツキ「悲しいところを抜いたら、こっちも一緒に消えちゃうんだ」',
], pre: [
  '神は両手に、白い立方体を持っていた。触れたものの角から、色が消えていく。',
  '神「あの子は毎晩、泣いていました。だから楽にしてあげたのです」',
  '神「あなたも、思い出せない痛みに苦しんでいる。消してあげましょう」',
  'あなたは自分のしおりを握りしめる。痛いままでも、覚えていたい。',
], outro: [
  '白い立方体が割れ、花がてんでばらばらの方を向いた。',
  '神「……消した者を、私は捨てられなかった」',
  '消された人々は、白紙の裏側にまだ残っている。',
  'ただし裏側への道は、無数の「別の版」を越えた先にある。手帳の日付は、いつの間にか空白になっていた。',
] },
{ intro: [
  '無数の「別の版」が、星のように浮かんでいる。',
  'そのうちの一つで、あなたは看板の文字に気づかず通り過ぎた。',
  '別の一つでは、ナツキが一人で貼り紙を見つめ続けていた。',
  'そしてある一つで、あなたは消されていた。誰も、母親さえも、覚えていない。',
], mid: [
  '消された版のあなたの机に、赤いしおりが一枚だけ残っていた。',
  '裏に小さな字。「覚えていてくれる人を、探しています」',
  'あの手紙は、あの子の字ではなかったのかもしれない。何人もの消された人が、同じ言葉を書いていた。',
  'ぷかりの体に星が映る。その一つ一つが、呼ばれるのを待つ誰かのようだった。',
], pre: [
  'すべての版の底で、巨大な本の鯨が口を開けた。',
  '白紙の化身。消してほしいと願われた悲しみを、飲み込み続けたもの。',
  'ナツキ「あんたも、苦しかったんだね。でも全部白くしたら、ありがとうも言えない」',
  'しおりが熱い。一文字を書くのは、あなただ。',
], outro: [
  '白紙の化身がほどけ、消された名前がこぼれ落ちた。',
  'その中の一つを拾い上げる。ナツキの目が、大きく開いた。',
  'ナツキ「……ユイ。そうだ、隣の席の子は、ユイっていうの！」',
  'けれど、まだ足りない。ほかの名前は、紙の裏側だ。',
] },
].forEach((st, i) => Object.assign(D.CHAPTERS[i], st));
// 拠点「余白堂」の改装。per は Lv ごとの伸び
D.SHOP = [
  { id: 'shelf', name: '書架', note: '全員の攻撃', per: 0.03 },
  { id: 'tea', name: '茶の間', note: '全員の体力', per: 0.03 },
  { id: 'desk', name: '帳場', note: '巡回のインクと紙', per: 0.08 },
  { id: 'box', name: 'しおり箱', note: '巡回のしおり', per: 0.1 },
];
D.SHOP_OPEN = 5; // このステージを読み終えると開く
// 頼まれごと。steps を過ぎたあとは every ごと
D.QUESTS = [
  { id: 'wins', name: '戦いに勝つ', unit: '回', steps: [10, 30, 60, 100], every: 50, shiori: 150 },
  { id: 'cleared', name: 'ステージを読み進める', unit: '', steps: [5], every: 5, shiori: 200 },
  { id: 'pulls', name: '仲間を呼ぶ', unit: '回', steps: [10, 30], every: 30, shiori: 150 },
  { id: 'evos', name: '仲間を進化させる', unit: '回', steps: [1, 3, 6, 10], every: 5, shiori: 200 },
  { id: 'taps', name: '町でインクを集める', unit: '回', steps: [30, 150, 400], every: 400, shiori: 100 },
];
// 部の区切り（at のステージを初めてクリアした後に読む）
D.PART_END = [{ at: 50, title: '第1部　幕', lines: [
  '帰り道の電柱に、貼り紙はもうなかった。',
  '翌朝、教室の隣の席は空いたまま。けれど机には、ちゃんと名札がある。「ユイ」。',
  'ナツキ「まだ帰ってきてない。でも、席がある。名前が呼べる」',
  '母親は朝食を二人分作ってから、どうしてだろう、と泣いたそうだ。',
  'あなたのしおりが風もないのにめくれ、紙の裏側を指した。',
  '第1部　了。次の頁は「白紙の裏側」へ。',
] }];
// 画像が用意できた姿は 'leo_0' のように足す（img/c/leo_0.webp を読む）
D.IMAGES = ['leo', 'mio', 'moko', 'fuku', 'zero', 'noir'].flatMap(id => [id + '_0', id + '_1', id + '_2', id + '_2b'])
  .concat(['gaou', 'ririka', 'chloe', 'aegis', 'hisui', 'tome', 'seira', 'kotaro', 'yoru', 'guren', 'poston', 'harimaru', 'natsuki', 'souta', 'pukari', 'penta', 'sasamaru', 'mogu', 'kamere', 'takosumi', 'maneki', 'ken', 'batton', 'nui', 'herom', 'herof'].flatMap(id => [id + '_0', id + '_1', id + '_2']))
  .concat(['mob1', 'mob2', 'mob3', 'mob4', 'mob5'].flatMap(id => [0, 1, 2, 3, 4, 5].map(n => id + '_' + n)))
  .concat([0, 1, 2, 3].map(n => 'boss1_' + n), 'boss3_0', 'boss2_0', 'boss2_1', 'boss2_2')
  .concat(['kotoha', 'mitsuru', 'genji', 'todoro', 'ruru', 'rose', 'chris', 'kero', 'mameru', 'horo'].flatMap(id => [id + '_0', id + '_1', id + '_2']), 'kotoha_2b', 'rose_2b')
  .concat(['mob6', 'mob7'].flatMap(id => [0, 1, 2, 3, 4, 5].map(n => id + '_' + n)), 'boss6_0', 'boss7_0')
  .filter(k => !['mob2_5', 'mob3_5'].includes(k));
// 背景（img/bg/）
D.BGS = ['town', 'gendai', 'ikai', 'makai', 'shinkai', 'tajigen', 'summon', 'title', 'inn', 'library', 'hakushi', 'dowa'];
// 裏ボス。stage は強さと報酬の目安、mult は体力の倍率
D.HIDDEN = [
  { id: 'draft', name: '捨てられた下書き', attr: 'shi', race: 'hito', img: 'boss2_0', bg: 'title', stage: 24, mult: 1.3, traits: ['fast'], clear: 20, chars: 0, shiori: 1000,
    hint: '異界を読み終える', intro: ['帰り道に、あなたとよく似た影が座っていた。', '「書き直される前の、ぼくのほうが良かった？」'], outro: '影は小さく笑った。「じゃあ、その続きは君が書いて」' },
  { id: 'dragon', name: '鎖の古竜', attr: 'sui', race: 'mamono', img: 'boss2_1', bg: 'makai', stage: 33, mult: 1.2, traits: ['hard', 'sharp'], clear: 30, chars: 15, shiori: 1500,
    hint: '魔界を読み終え、仲間を15人集める', intro: ['しおりの鎖が、地の底まで伸びている。', '竜は、読みかけのまま忘れられた物語の番人だった。'], outro: '鎖がほどけた。竜は、続きを覚えていてくれる者を待っていた。' },
  { id: 'giant', name: '万年筆の巨人', attr: 'kin', race: 'kijin', img: 'boss2_2', bg: 'tajigen', stage: 50, mult: 1.6, traits: ['big', 'hard'], clear: 50, chars: 0, shiori: 3000,
    hint: '多次元を読み終える', intro: ['すべての版を書いてきたペンが、立ち上がる。', '「書き換える者よ。書き手になる覚悟はあるか」'], outro: '巨人は膝をつき、インクの尽きない一本をあなたに向けた。' },
];
D.charById = id => D.CHARS.find(c => c.id === id);
g.D = D;
if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
