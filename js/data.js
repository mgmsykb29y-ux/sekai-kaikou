// ゲームのデータ。キャラ・属性・章を増やすときは、このファイルに足すだけでよい。
(function (g) {
const D = {};
D.VERSION = '1.1.3'; // 画面に出す版
D.BUILD = '1.1.3'; // キャッシュ更新用の通し番号（sw.js の VERSION と同じ値。公開のたびに上げる）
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
  multi: '敵をランダムに5連撃', execute: '最も弱った敵に大ダメージ（半分以下で1.8倍）', drain: '敵1体に大ダメージ＋与えた傷で味方全体を回復',
  freeze: '敵全体にダメージ＋動きを大きく止める', curse: '敵全体にダメージ＋敵の攻撃を弱める', charge: '敵全体にダメージ＋味方の必殺ゲージを大きく増やす',
  haste: '敵全体にダメージ＋味方の行動を速くする', revive: '倒れた味方を復活＋味方全体を回復',
};
// 必殺の型の短い呼び名（キャラ詳細用）。型を足したらここと core.js の useUlt、fx.js の FX.ULT_MARK、sfx.js の SFX.support を揃える
D.ULT_SHORT = { burst: '単体', nova: '全体', heal: '回復', guard: '守り', rally: '鼓舞', multi: '連撃', execute: '処刑', drain: '吸収', freeze: '凍結', curse: '呪い', charge: '充填', haste: '加速', revive: '蘇生' };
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
// ここから v0.10.0 で追加
['tetsu','テツ',3,'sou','hito','atk','burst',['駅員帽の少年','機関士','鉄道の闘神'],['しゅっぽ','車輪の守り','蒸気爆拳'],'human'],
['nagi','ナギ',3,'sui','hito','atk','nova',['釣り少年','大物釣りの漁師','海神釣り'],['ぽちゃん','一本釣り','大漁天昇'],'human'],
['piera','ピエラ',3,'shi','hito','sup','rally',['大玉の道化見習い','お手玉の道化師','大奇術の座長'],['ころころ','刃のお手玉','大奇術の終幕'],'human'],
['hyoga','ヒョウガ',3,'sou','jutsu','atk','burst',['氷彫りの少年','氷の彫刻師','氷城の匠'],['こつこつ','氷像の一撃','氷城落とし'],'human'],
['lyle','ライル',3,'beni','yusha','atk','nova',['絨毯の少年','砂漠の旅人','砂嵐の王子'],['ばさばさ','双刃の風','金砂の大嵐'],'human'],
['riko','リコ',3,'kin','hito','sup','rally',['探偵ごっこ','探偵','真実の名探偵'],['じーっ','推理の一手','真実はここに'],'human'],
['kanade','カナデ',3,'sui','jutsu','heal','heal',['紙の指揮棒の子','若き指揮者','万象の指揮者'],['ふりふり','小夜曲','万象交響'],'human'],
['hajime','ハジメ',3,'kin','kami','atk','nova',['子麒麟','若き麒麟','天駆ける瑞獣'],['ころん','瑞雲駆け','天翔ける光'],'beast'],
['homura','ホムラ',2,'beni','hito','def','guard',['消防団の見習い','火消し','大纏の頭'],['ほうすい','纏の守り','大纏一番'],'human'],
['pico','ピコ',2,'sui','hito','sup','rally',['発明っ子','工具の技師','からくり博士'],['びよーん','レンチ一発','百腕からくり'],'human'],
['karin','カリン',2,'beni','hito','atk','burst',['海賊帽の少女','鉤の女海賊','紅帆の大海賊'],['宝さがし','鉤爪斬り','紅帆の大砲撃'],'human'],
['valve','バルブ',2,'kin','kijin','def','guard',['潜水服の子','潜水兜の騎士','深海の重騎士'],['ぶくぶく','舷窓の盾','深海の重圧'],'robot'],
['sora','ソラ',2,'sou','hito','sup','rally',['風船の少年','風読みの旅人','雲海の航海者'],['ふわり','追い風','雲海の号令'],'human'],
['komugi','コムギ',2,'kin','hito','heal','heal',['生地こね職人','パン職人','黄金窯の匠'],['こねこね','焼きたてどうぞ','黄金の大窯'],'human'],
['tatara','タタラ',2,'beni','hito','atk','burst',['鍛冶屋の娘','鍛冶師','炎鍛の名匠'],['かんかん','鍛打','白熱の大槌'],'human'],
['yuno','ユノ',2,'sui','hito','def','guard',['登山見習い','岩壁の案内人','霊峰の守り手'],['よいしょ','命綱','霊峰の盾'],'human'],
['nefe','ネフェ',2,'kin','hito','sup','rally',['包帯っ子','包帯の舞手','王墓の女王'],['ぐるぐる','包帯の舞','王墓の戒め'],'human'],
['rock','ロック',2,'sui','hito','heal','heal',['発掘の手伝い','考古学者','遺跡の大賢者'],['はけはけ','古文書の知恵','石板の祝福'],'human'],
['daiya','ダイヤ',2,'beni','kijin','def','guard',['小さな金庫','金庫番','大宝物庫の守護機'],['がちゃん','鍵の守り','開かずの大扉'],'robot'],
['silue','シルエ',2,'shi','jutsu','sup','rally',['影絵の少年','影絵師','影絵の座主'],['うさぎの影','影獣召し','百獣の影絵'],'human'],
['type','タイプ',2,'kin','kijin','atk','nova',['小さな打鍵機','打鍵の機人','活字砲の機将'],['かたかた','連打印字','活字一斉射'],'robot'],
['seto','セト',2,'sou','hito','heal','heal',['陶芸見習い','陶工','青磁の名工'],['泥だんご','ろくろの妙技','青磁の清水'],'human'],
['hanabi','ハナビ',2,'beni','hito','atk','nova',['線香花火の子','花火職人','大輪の花火師'],['ぱちぱち','打ち上げ','大輪百連'],'human'],
['mizuki','ミズキ',2,'sou','kishi','atk','burst',['剣道の子','剣士','藍の剣聖'],['面あり','中段の一本','藍染一刀'],'human'],
['hanika','ハニカ',1,'kin','mamono','atk','burst',['子蜂','蜂の剣兵','蜂の女王将'],['ぶんぶん','針突き','女王の一刺し'],'beast'],
['chuta','チュータ',1,'shi','mamono','heal','heal',['油差しの子ネズミ','油差しの槍兵','大工房の長'],['ちゅう','さしあぶら','大工房の恵み'],'beast'],
['gabu','ガブ',1,'sou','mamono','atk','burst',['子ザメ','鮫の拳士','大顎の鮫将'],['がぶ','波拳','大顎砕き'],'beast'],
['shion','シオン',1,'shi','mamono','heal','heal',['子タツノオトシゴ','ひれの舞手','海馬の神獣'],['ぷく','ひれの調べ','珊瑚の祝福'],'beast'],
['kanizo','カニ蔵',1,'beni','mamono','def','guard',['子ガニ','盾鋏の武者','大鋏の関守'],['ちょきん','鋏の盾','関所封鎖'],'beast'],
['namakichi','ナマ吉',1,'sui','mamono','heal','heal',['子ナマケモノ','のんびり茶人','悠久の聖獣'],['ぐでー','葉茶一服','悠久の花枝'],'beast'],
['manmo','マンモ',1,'kin','mamono','def','guard',['子マンモス','牙の若者','黄金牙の戦象'],['ぱおん','牙の守り','黄金牙の突撃'],'beast'],
['goma','ゴマ',1,'shi','mamono','sup','rally',['子アザラシ','氷輪の芸達者','極光のアザラシ王'],['きゅう','輪まわし','極光の外套'],'beast'],
['oasi','オアシ',1,'sou','mamono','heal','heal',['子ラクダ','水瓶の旅ラクダ','泉を運ぶ聖獣'],['ごくん','旅の水','泉の恵み'],'beast'],
['koro','コロ',1,'shi','mamono','atk','nova',['丸まりっ子','車輪の伝令','鋼球の戦獣'],['ころりん','車輪駆け','鋼球大回転'],'beast'],
['hatomaru','ハト丸',1,'sou','mamono','atk','burst',['子鳩','鳩の剣士','疾翼の将'],['ぽっぽ','翼刃','疾翼連斬'],'beast'],
['kogane','コガネ',1,'sui','mamono','def','guard',['コガネムシ','甲虫騎士','翡翠の甲王'],['こつん','羽の盾','翡翠の甲殻'],'beast'],
['ruby','ルビー',1,'beni','mamono','sup','rally',['オウムのひな','羽扇の鼓舞鳥','極彩の霊鳥'],['まねっこ','羽扇の鼓舞','極彩の歌'],'beast'],
['saisuke','サイ助',1,'shi','mamono','def','guard',['子サイ','角の突撃兵','黒鉄角の守将'],['どすん','角の突撃','黒鉄の守り'],'beast'],
['haneto','ハネト',1,'sui','mamono','atk','burst',['子ウサギ','蹴り技ウサギ','月跳びの武闘獣'],['ぴょこ','回し蹴り','月跳び蹴り'],'beast'],
['mikoto','ミコト',1,'shi','hito','heal','heal',['巫女見習い','舞う巫女','大祓の巫女'],['さっさっ','神楽舞','大祓'],'human'],
['jihan','ジハン',1,'sui','mamono','heal','heal',['缶の子','缶お手玉','缶の滝の主'],['ころん','缶シャワー','あふれる滝'],'box'],
['chun','チュン',1,'kin','mamono','atk','nova',['子スズメ','どんぐり斥候','千羽の頭領'],['ちゅん','空の偵察','千羽の舞'],'beast'],
['kinosuke','キノ助',1,'beni','mamono','heal','heal',['芽出しキノコ','胞子の薬売り','大胞子の長老'],['ぽこ','胞子の薬','長老の胞子雲'],'beast'],
['ganta','ガンタ',1,'sui','mamono','def','guard',['小石の子','岩拳の力士','浮遊岩の巨兵'],['ごつん','岩の張り手','浮き岩の輪'],'beast'],
['pump','パンプ',1,'beni','mamono','sup','rally',['ころがる南瓜','蔓の番人','南瓜の大公'],['ごろん','蔓の鞭','南瓜の夜会'],'beast'],
['nyoro','ニョロ',1,'sui','mamono','atk','burst',['子蛇','翼の蛇','翠の大蛇神'],['にょろ','翼打ち','花鱗の大渦'],'beast'],
['ringon','リンゴン',1,'kin','kijin','def','guard',['よちよち小鐘','鐘つき','天楼の大鐘'],['ちりん','槌鳴らし','天楼の鐘声'],'robot'],
['swan','スワン',1,'kin','mamono','heal','heal',['灰羽の子','扇羽の舞手','天湖の白鳥王'],['ぐわ','羽扇の舞','天湖の波紋'],'beast'],
['cube','キューブ',1,'kin','mamono','atk','nova',['小さな賽','賽の勝負師','運命の大賽'],['ころり','丁半勝負','運命の出目'],'beast'],
['stella','ステラ',1,'shi','mamono','atk','burst',['小ヒトデ','ヒトデ忍者','星海の守り手'],['ぺたん','回転手裏剣','星海大輪'],'beast'],
['keshibo','ケシ坊',1,'shi','mamono','atk','burst',['新品の消しゴム','消し拳法家','大消去の番人'],['ごしごし','消し拳','大消去'],'beast'],
['orizuru','オリヅル',1,'shi','mamono','atk','nova',['折りかけ鶴','紙翼の剣士','千折の霊鳥'],['ぱたぱた','紙翼斬り','千羽折り'],'beast'],
['buta','ブータ',1,'beni','mamono','def','guard',['わらの子ぶた','板盾の大工','煉瓦城の主'],['ぶう','板の守り','煉瓦の城壁'],'beast'],
['tipo','ティポ',1,'sui','mamono','heal','heal',['茶わんの子','湯気の給仕','大茶会の主'],['ちゃぷん','おかわり','大茶会'],'beast'],
['jiri','ジリ',1,'beni','kijin','sup','rally',['目覚ましの子','起こし番','大時計の鬼軍曹'],['じりり','起床の合図','総員起床'],'robot'],
['kururu','クルル',1,'sou','kijin','atk','nova',['手のひら円盤','清掃兵','大掃討機'],['くるくる','ブラシ回転','大掃討'],'robot'],
['miu','ミウ',1,'sou','mamono','heal','heal',['小ウミウシ','ひだの帆乗り','瑠璃の海牛姫'],['もそもそ','帆走の波','瑠璃の衣'],'beast'],
['puku','プク',1,'sou','mamono','def','guard',['子フグ','ふくれ戦士','棘球の海将'],['ぷっくり','ふくれ当て','棘球の陣'],'beast'],
['baku','バクすけ',1,'shi','mamono','heal','heal',['枕のバク','夢泡の番人','夢喰いの聖獣'],['すやすや','夢の泡','夢喰い'],'beast'],
['tsumiki','ツミキ',1,'sui','kijin','def','guard',['積み木の子','積み木大工','積木城の巨人'],['ことん','木槌打ち','積木の城門'],'robot'],
['vanilla','バニラ',1,'sou','mamono','atk','burst',['棒つきの子','つらら騎士','氷菓の女王'],['ひんやり','つらら斬り','氷菓の吹雪'],'beast'],
['okoji','オコジ',1,'sou','mamono','atk','burst',['丸まりオコジョ','雪玉の狩人','雪嶺の大鼬'],['くるん','雪玉投げ','雪嶺の渦'],'beast'],
['meer','ミーア',1,'kin','mamono','sup','rally',['きょろきょろ子','砂の見張り兵','砂漠の物見大将'],['きょろり','敵発見','大角笛'],'beast'],
['dogu','ドグー',1,'beni','mamono','def','guard',['土の人形','勾玉の祈り手','大土偶の守護神'],['じーっと','勾玉まわし','土偶の守り'],'beast'],
['hanko','ハンコ',1,'shi','mamono','atk','burst',['判子の子','跳ねる書記','大印の裁き手'],['ぽん','連続捺印','大印の裁き'],'beast'],
['arai','アライ',1,'shi','mamono','sup','rally',['葉洗いの子','二刀の洗い屋','清めの大浣熊'],['じゃぶ','布さばき','清めの大渦'],'beast'],
['enpi','エンピ',1,'sui','mamono','atk','nova',['短い鉛筆','芯の槍兵','百色の大筆記官'],['かきかき','芯突き','百色一斉描き'],'beast'],
['chikyu','チキュ',1,'sou','kijin','sup','rally',['小さな球','羅針の旅人','天球儀の賢者'],['くるり','羅針の導き','天球の環'],'robot'],
['kamono','カモノ',1,'kin','mamono','def','guard',['小カモノハシ','川の番人','始まりの水獣'],['ぺちん','櫂の守り','始まりの大波'],'beast'],
['wata','ワタ',1,'sui','mamono','heal','heal',['綿毛の子','綿毛の舞手','種まきの精霊王'],['ふうっ','綿毛飛ばし','種まきの春'],'beast'],
['kusha','クシャ',1,'beni','mamono','atk','burst',['紙くずの子犬', '紙鎧の番犬', '純白の頁の聖獣'],['くしゃり', '紙吹雪の牙', '白頁の遠吠え'],'beast'],
['hirara','ヒララ',1,'sui','mamono','sup','rally',['頁の子蛾', '夜の使い', '暁の頁蛾'],['ひらり', '頁の鱗粉', '暁の羽ばたき'],'beast'],
['torori','トロリ',1,'sou','mamono','heal','heal',['原稿の水玉', '文字泳ぐ水精', '泉の大精霊'],['とろり', '言葉の流れ', '泉の祝福'],'beast'],
['hoshihami','ホシハミ',2,'shi','mamono','atk','burst',['星かじりの毛虫', '繭の騎士', '星降る光蝶の騎士'],['かじり星', '星糸の斬', '流星の羽ばたき'],'beast'],
['kemutori','ケムトリ',2,'kin','mamono','sup','rally',['煙の雛', '三声の歌い手', '朝霧の三頭鳳'],['ぽふん', '三重唱', '朝霧の大合唱'],'beast'],
['makuran','マクラン',2,'shi','mamono','def','guard',['牙の小枕', '眠りの番人', '安らぎの大守護'],['がじっ', '羽毛の盾', '安らぎの帳'],'beast'],
['tsurara','ツララ',1,'sou','mamono','atk','burst',['氷柱の雛', '氷翼の滑空鳥', '極光の氷鳳'],['つらら', '氷翼の滑空', '極光の吹雪'],'beast'],
['honeraku','ホネラク',1,'kin','mamono','def','guard',['骨模様の子駱駝', '骨鎧の隊商守', '黄金の大隊商長'],['こつ', '骨の守り', '黄金の隊商'],'beast'],
['garaka','ガラカ',1,'sui','mamono','heal','heal',['硝子の子蚊', '墨薬の蚊', '光硝子の大薬師'],['ちく', '墨の薬', '光の処方'],'beast'],
['hiruru','ヒルル',3,'kin','mamono','sup','rally',['白い子蛭', '虹染めの蛭', '虹の聖蛭'],['ぷにっ', '虹の染め', '虹架けの祝福'],'beast'],
['uta','ウタ',3,'sui','jutsu','sup','rally',['蓄音機の歌い子', '音盤の歌い手', '音盤の大歌姫'],['ららら', 'レコードの輪', '音盤大合唱'],'human'],
['ryuji','リュウジ',3,'beni','mamono','atk','nova',['子竜', '頁の若竜', '頁喰いの紅蓮竜王'],['がお', '頁ブレス', '紅蓮頁喰らい'],'beast'],
['minato','ミナト',2,'sou','kishi','def','guard',['迷子の船乗り見習い', '港の騎士', '大錨の守護騎士'],['どぼん', '錨の鎚', '大錨の守り'],'human'],
['kasumi','カスミ',2,'shi','jutsu','heal','heal',['湯気の茶道部員', '霧の茶師', '霧の大茶人'],['ふうふう', '霧の一服', '霧の大茶会'],'human'],
['poro','ポロ',1,'beni','mamono','atk','burst',['毛糸の子猫', '編み針の剣士猫', '毛糸の大虎'],['にゃん', '編み針の一閃', '毛糸大嵐'],'beast'],
['peta','ペタ',1,'sui','mamono','sup','rally',['切手の小蝶', '航空便の使者', '国境越えの大蝶'],['ぱたぱた', '速達便', '国境越え便'],'beast'],
['mochi','モチ',1,'kin','mamono','def','guard',['小さな臼の子', '杵の守り手', '福の鏡餅将'],['ぺったん', '杵の守り', '福の鏡餅'],'beast'],
['warashi','ワラシ',1,'shi','hito','sup','rally',['おかっぱの小さな子', '市松の福まき', '大屋敷の座敷主'],['ふふ', '福まき', '屋敷の福'],'human'],
['dial','ダイヤル',1,'sou','kijin','sup','rally',['小さな電話の子', '伝言の機兵', '大交換機の将'],['じりりん', '伝言結び', '大交換'],'robot'],
['yado','ヤド',1,'sou','mamono','def','guard',['本背負いの子ヤドカリ', '殻の隠れ守り', '大図書館の殻'],['きゅう', '殻ごもり', '書架の大殻'],'beast'],
['mikazuki','ミカヅキ',3,'shi','mamono','sup','rally',['三日月の子', '夜の見守り', '三日月の聖獣'],['にこっ', '月の欠片', '月光の祝福'],'beast'],
['sazanami','サザナミ',3,'sou','mamono','atk','burst',['透き骨の子魚', '泳ぎの若き騎士', '空泳ぐ光の大鯨'],['ぱくっ', '骨のさざ波', '天泳ぐ大波'],'beast'],
['mizore','ミゾレ',3,'kin','mamono','def','guard',['氷かぶりの子蛇', '氷鱗の蛇将', '氷河の守護大蛇'],['ちゅる', '氷鱗の鎧', '氷河の囲い'],'beast'],
['nuiba','ヌイバ',3,'beni','mamono','atk','burst',['糸巻きの子ミシン', '縫い針の仕立て屋', '光糸の大ミシン'],['ちくちく', '縫い針の連撃', '光糸の縫い上げ'],'robot'],
['mokuma','モクマ',2,'kin','mamono','def','guard',['小さな木馬', '鞍盾の木馬騎士', '黄金の大木馬'],['ぱかっ', '鞍の盾', '金の円舞'],'beast'],
['tsuriba','ツリバ',2,'sou','mamono','sup','rally',['フックの子起重機', '鎖腕の引き上げ手', '天の大起重機'],['ぎぃっ', '鎖の引き上げ', '天の吊り上げ'],'robot'],
['yurari','ユラリ',2,'sui','mamono','heal','heal',['ぷかぷかの湯船', '薬湯の癒し手', '大薬湯の泉'],['ぽちゃ', '薬湯', '癒しの泉'],'jelly'],
['sasora','サソラ',2,'beni','mamono','atk','burst',['石甲の子蠍', '石甲の鋏剣士', '金甲の大蠍将'],['かちっ', '石の鋏', '朱尾の一閃'],'beast'],
['hibiki','ヒビキ',1,'shi','mamono','sup','rally',['割れ画面の子蜘蛛', '合図の光画面', '虹画面の大通信蜘蛛'],['ぴこっ', '光の合図', '虹の通信網'],'beast'],
['burako','ブラコ',1,'sui','mamono','sup','rally',['小さなブランコ', '励ましの蔓ブランコ', '天空の大ブランコ'],['ゆらっ', '励ましの揺れ', '花の大揺れ'],'box'],
['mushirin','ムシリン',1,'beni','mamono','heal','heal',['かじられ林檎の子', '蜜集めの守り手', '黄金林檎の大樹精'],['しゃり', '蜜の雫', '黄金の恵み'],'beast'],
['saboro','サボロ',1,'kin','mamono','def','guard',['丸いサボテンの子', '花咲くトゲの盾', '砂漠の大輪守'],['ちくっ', 'トゲの盾', '大輪の花守'],'beast'],
['fudehime','フデヒメ',3,'beni','jutsu','atk','burst',['筆抱く書道の子', '文字書く見習い', '大書の巫女'],['ぷるん', '墨の一筆', '大書の一閃'],'human'],
['tojime','トジメ',3,'shi','kami','def','guard',['綴じ紐の本の精', '表紙の護り手', '裏表紙の大守護'],['ぱたん', '表紙の盾', '裏表紙の結界'],'human'],
['fusen','フセン',2,'kin','kishi','def','guard',['付箋まみれの迷子', '付箋盾の少年騎士', '付箋外套の守護騎士'],['ぺたっ', '付箋の盾', '付箋の大外套'],'human'],
['pota','ポタ',1,'sou','mamono','heal','heal',['インクの雫の子', '瓶マントの癒し手', 'インク泉の主'],['ぽたり', 'インクの癒し', '泉の恵み'],'jelly'],
['berna','ベルナ',3,'kin','kami','sup','rally',['鐘抱く聖歌隊の子', '鐘紐引く見習い', '日曜の大鐘守'],['りーん', '鐘の祝福', '大鐘の讃歌'],'human'],
['daiku','ダイク',3,'beni','hito','atk','burst',['釘箱の見習い', '工具ベルトの大工', '木組みの大匠'],['とんかち', '釘の連打', '大足場の一撃'],'human'],
['enikki','エニッキ',2,'sou','jutsu','sup','rally',['クレヨンの子', '絵を描く少年', '絵の具渦の大画家'],['ぬりぬり', '絵の実体化', '大画の祝福'],'human'],
['ami','アミ',2,'sui','jutsu','sup','rally',['蝶追う網の子','標本箱の採集少女','蝶舞う大標本家'],['そーっ','蝶の網','光蝶の標本'],'human'],
['yakitate','ヤキタテ',2,'sui','mamono','heal','heal',['丸パンの子','バゲットのパン騎士','焼きたての大丸パン'],['ほかほか','バゲットの一閃','焼きたての恵み'],'jelly'],
['hanami','ハナミ',3,'sui','kami','heal','heal',['花びら集めの巫女見習い','花冷えの巫女','満開の花神'],['ひらり','花冷えの祈り','万朶の恵み'],'human'],
['tsukushi','ツクシ',2,'beni','mamono','sup','rally',['土から顔を出す子','胞子の袋の世話係','春告げの大筆'],['ぽん','胞子の祝福','春告げの一筆'],'jelly'],
['fuurin','フウリン',3,'sou','kami','sup','rally',['風鈴を揺らす子','風鈴の杖の少女','涼風の神'],['ちりん','風鈴の輪唱','涼風の天蓋'],'human'],
['kingi','キンギ',2,'kin','mamono','atk','burst',['水の玉の子','尾びれの舞い手','金魚の姫君'],['ぽちゃん','水玉の投擲','尾びれの大波'],'human'],
['tsukimi','ツキミ',3,'shi','jutsu','sup','rally',['団子を捧げる子','ススキの杖の術師','満月の大術師'],['もぐもぐ','月見の祈り','満月の祝福'],'human'],
['kurio','クリオ',2,'beni','mamono','def','guard',['栗を抱える子栗鼠','栗のいがの守り手','実りの大盾'],['もぐ','いがの守り','秋の大盾'],'beast'],
['yukiha','ユキハ',3,'sou','hito','def','guard',['雪の庭の子','書庫の番人','白頁の書庫守'],['しん','雪の栞','白頁の結界'],'human'],
['kotatsu','コタツ',2,'beni','mamono','heal','heal',['みかんを抱える子猫','こたつ布団の癒し手','大こたつの主'],['ぬくぬく','布団のぬくもり','こたつの恵み'],'cat'],
['rejimaru','レジ丸',1,'beni','kijin','sup','rally',['小さなレシートの箱の子','釣り銭係の若者','看板レジの大将'],['ピッ','おつり配り','レシートの大翼'],'robot'],
['hakka','ハッカ',1,'sui','hito','heal','heal',['飴の瓶を抱えた見習い','薬包を配る薬剤師','ハッカの調剤長'],['すーっ','薬包の手当て','ハッカの薬棚'],'human'],
['touma','トーマ',2,'sou','yusha','atk','burst',['旗を握る一年生','登校班の班長','通学路の勇者'],['いってきます','旗の一閃','横断歩道の大旗'],'human'],
['kodama','コダマ',1,'sui','mamono','heal','heal',['切り株の洞の子','苗木抱く杖の精','古木の守り'],['ぴょこ','苗木の恵み','古木の抱擁'],'beast'],
['kasane','カサネ',1,'shi','mamono','sup','rally',['小さな傘の子','二本傘の跳ね子','千傘の主'],['ばさっ','傘の声援','千傘の大輪'],'jelly'],
['inari','ウチワ',2,'kin','kami','atk','burst',['団扇を抱く見習い','竜巻を呼ぶ修験者','大天狗の継ぎ手'],['ひゅう','団扇の疾風','大天狗の風神陣'],'human'],
['tsunomaru','カマタ',1,'beni','mazoku','atk','burst',['鎌を抱く見習い','鎌振る悪童','大鎌の若き死神'],['ざくっ','赤い刈り取り','朱月の大鎌'],'human'],
['inta','ナベ太',1,'shi','mazoku','def','guard',['鍋のふたを引く子','鍋ぶたの盾の給食係','魔界の大給食長'],['ぐつぐつ','鍋ぶたの盾','大鍋の湯気'],'human'],
['beruze','ベルゼ',2,'shi','mazoku','sup','rally',['指揮棒の小悪魔','燕尾服の指揮者','魔界の大指揮者'],['タクト','魔界の指揮','譜面の大合奏'],'human'],
['hanemaru','ハネマル',1,'kin','kami','heal','heal',['光輪のひよこ天使','傷を撫でる小天使','癒しの智天使'],['ぱたぱた','羽の手当て','三重光輪の癒し'],'beast'],
['tenbin','オジゾ',1,'sou','kami','def','guard',['前掛けの小さな地蔵','錫杖鳴らす地蔵','六体の大地蔵の長'],['ちーん','錫杖の守り','六地蔵の大結界'],'human'],
['mikaera','ミカエラ',3,'kin','kami','atk','burst',['剣を拭く見習い天使','光の剣の戦天使','神界の大天使長'],['きゅっ','光剣の一閃','天剣・十二翼'],'human'],
['hoshimi','ホシミ',1,'sui','mamono','sup','rally',['星の糸巻く子','望遠鏡の観測獣','多次元の星読み'],['きらっ','星観の導き','星盤の大号令'],'beast'],
['zureko','ズレコ',1,'shi','hito','def','guard',['鏡の破片拾う子','鏡の盾の少女','次元の隙間の番人'],['ずれっ','鏡の盾','隙間の大結界'],'human'],
['jigen','ジゲン',2,'shi','yusha','atk','burst',['剣を引きずる旅人','空間を裂く旅人','次元斬りの勇者'],['ずるっ','空間斬り','次元断・星空'],'human'],
['wasure','ワスレ',1,'sui','hito','heal','heal',['落とし物拾う子','忘れ物を返す少女','忘れ物の管理人'],['はい','落とし物の返却','忘れ物の大祝福'],'human'],
['uragae','ウラガエ',1,'sui','mamono','def','guard',['ひっくり返った亀の子','裏甲羅の盾亀','裏世界の大亀'],['ころん','裏甲羅の盾','裏庭の大結界'],'beast'],
['shirogane','シロガネ',2,'kin','kishi','def','guard',['盾によろめく新人','かばう白の騎士','白紙の守護騎士'],['よろっ','かばう盾','白頁の大盾'],'human'],
['kobito','コビト',1,'beni','hito','atk','burst',['靴抱く眠そうな子','金槌の靴職人','夜明けの靴匠'],['くー','金槌の一撃','大金槌の夜明け'],'human'],
['michishirube','ミチシルベ',1,'sui','yusha','sup','rally',['小石落とす子','小石の案内人','帰り道の導き手'],['ころん','道しるべ','帰り道の大号令'],'human'],
['rasuti','ラスティ',3,'sou','hito','atk','burst',['箒の掃除係','硝子の靴の舞い手','硝子の舞姫'],['さっさっ','硝子の舞','硝子靴・万華の刃'],'human'],
['nejimaki','ホカ丸',1,'kin','kijin','sup','rally',['湯気ぽこぽこの炊飯器','しゃもじ持ちの給仕係','大炊き出しの長'],['ほかほか','ごはんの号令','大釜のおかわり'],'robot'],
['boira','ハンダ',1,'beni','kijin','atk','burst',['はんだごて抱く見習い','基板を直す職人','大溶接の匠'],['ぱちっ','火花の溶接','六腕の大溶接'],'human'],
['daina','ダイナ',2,'kin','kijin','def','guard',['客車引く小汽車','汽笛の道守','大機関車'],['ぽっぽー','汽笛の守り','大線路の結界'],'robot'],
['fuda','フダ',1,'sui','mamono','heal','heal',['札くわえた魚','札泳がす群導き','索引の群長'],['ぱくっ','札の癒し','索引の大回遊'],'jelly'],
['hotate','ホタテ',1,'sou','mamono','def','guard',['貝を閉じる子','貝の盾の守り','索引の大貝'],['ぱたん','貝の盾','大貝の頁結界'],'box'],
['iroha','イロハ',2,'sou','jutsu','sup','rally',['札めくる見習い','札で導く術師','索引の大術師'],['ぺらっ','札の導き','索引の大輪'],'human'],
['mofu','モフ',1,'shi','mamono','heal','heal',['毛布にくるまる子','毛布広げる包み手','夢の大毛布'],['すやぁ','毛布の包み','星空の大毛布'],'jelly'],
['yumekai','モグサ',1,'beni','jutsu','heal','heal',['艾を丸める見習い','お灸の治療師','大灸の名医'],['ぽかぽか','灸の一点','大灸の湯気'],'human'],
['utsutsu','ウツツ',3,'shi','kami','heal','heal',['砂まく見習いの精','眠りを授ける女神','夢の大女神'],['さらっ','眠りの砂','夜空の大子守'],'human'],
['koori','コオリ',1,'sou','mamono','def','guard',['氷塊を抱える子セイウチ','氷の壁を築く牙持ち','氷庫の守り手'],['ふーっ','氷壁の積み上げ','氷庫の大結界'],'beast'],
['zeppan','ゼッパン',1,'shi','mamono','atk','burst',['活字をつつく小ドードー','活字を飛ばす突進鳥','最後の一羽の大ドードー'],['こつん','活字の連弾','絶版の大羽ばたき'],'beast'],
['dacho','ダチョ',1,'kin','mamono','def','guard',['砂から顔を出す子','羽で仲間をかばう','砂漠の大駝鳥'],['ぴょこ','羽の盾','砂丘の大羽根'],'beast'],
['botsu','ボツ',1,'beni','mamono','atk','burst',['小さな赤いホッチキスの子','紙束に噛みつく','大ホッチキスの怪物'],['ぱくっ','針の一噛み','大綴じの咆哮'],'box'],
['nurie','ヌリエ',2,'shi','jutsu','def','guard',['缶を抱える子','ローラーで壁を塗る','黒塗りの守り手'],['ぺたり','黒の壁塗り','墨黒の大防壁'],'human'],
['hakushi','ハクシ',3,'kin','kami','heal','heal',['白紙を抱える子','頁をめくる癒し手','最初の頁の主'],['ぺら','頁のいやし','白紙の大祝福'],'human'],
['keisen','ケイセン',2,'sou','mamono','def','guard',['縞のふぞろいな子','縞で立ちふさがる','罫線の大シマウマ'],['とことこ','縞の壁','罫線の大城壁'],'beast'],
['buriza','ブリザ',2,'sou','mazoku','atk','burst',['雪玉を投げる子','氷の鎌を振る','吹雪の魔姫'],['ぽいっ','氷鎌の一閃','吹雪の大輪'],'human'],
['goyaku','ゴヤク',2,'kin','hito','sup','rally',['辞書を抱えた新人','誤訳を直す翻訳師','砂漠の大翻訳師'],['えーと','正しい訳','頁の大号令'],'human'],
['shimei','シメイ',3,'beni','kishi','atk','burst',['黒い面の見習い','赤い名札の剣士','名を取り戻した騎士'],['すっ','名札の一閃','真名・赤斬'],'human'],
['pensaki','ペンサキ',2,'beni','yusha','atk','burst',['ペン先を磨く子','ペンを剣に構える','筆の剣士'],['きゅっ','インクの突き','黒翼の一筆'],'human'],
['dosukoi','ドスコイ',1,'beni','hito','def','guard',['四股を踏む幼子','化粧まわしの若手','土俵の大関'],['どすん','四股の地響き','大関の大土俵'],'human'],
['ninnin','ニンニン',1,'sui','hito','atk','burst',['襟巻きを引きずる見習い','屋根を跳ぶ忍び','影渡りの頭領'],['にん','巻物の一閃','影分身の大乱舞'],'human'],
['tsuruha','ツルハ',1,'kin','mazoku','atk','burst',['つるはしを引きずる新人','金を砕く炭鉱夫','坑道の大親方'],['えいっ','金砕きの一撃','大坑道の掘り抜き'],'human'],
['rakugo','ラクゴ',2,'sou','hito','sup','rally',['座布団を背負う前座','扇子を構える二ツ目','寄席の真打'],['ごほん','扇子の一席','大看板の大笑い'],'human'],
['biika','ビーカ',2,'shi','kijin','heal','heal',['フラスコの中の生まれたて','試験管の杖の癒し手','万能薬の錬成体'],['こぽ','薬液の手当て','七色の大錬成'],'human'],
['namakura','ナマクラ',3,'sou','kishi','atk','burst',['錆刀を杖にする若者','錆の剥げた青刃の浪人','名刀を抜いた剣豪'],['ふぁ……','錆落としの一閃','青刃・無銘斬'],'human'],
['tonari','トナリ',2,'sou','mamono','atk','burst',['雪道を引く子トナカイ','本を満載して駆ける','白夜の配達獣'],['ぴょん','雪道の疾走','白夜の大配達'],'beast'],
['hina','ヒナ',2,'kin','jutsu','sup','rally',['段飾りから降りた官女','桃の枝を振る官女','雛の大典侍'],['ことん','花びらの祝福','桃の大屏風'],'human'],
['himari','ヒマリ',2,'sui','kami','atk','burst',['双葉の髪飾りの精','光を集めて跳ぶ精','夏空の大輪の主'],['ぱあっ','日差しの一閃','日輪の大開花'],'human'],
['akane','アカネ',2,'beni','hito','atk','burst',['羽を震わせる子','夕空を切る先頭','茜空の飛翔長'],['ぶんっ','茜の急降下','夕焼けの大飛翔'],'human'],
['utage','ウタゲ',2,'kin','kami','sup','rally',['宴の見習い','蝋燭の杖の祝い手','大聖堂ケーキの女王'],['ぱちぱち','紙吹雪の祝い','大聖堂の大花火'],'human'],
['kurumi','クルミ',2,'sou','mazoku','def','guard',['新兵の胡桃割り','氷の軍刀の伍長','聖夜の大元帥'],['がちん','氷の行進','大元帥の号令'],'human'],
['hatsuyume','ハツユメ',2,'beni','kijin','atk','multi',['凧を引く子','凧に乗る子','初夢の凧龍'],['ぴゅー','福札の連投','凧龍の昇り'],'human'],
['koibumi','コイブミ',2,'shi','mamono','heal','heal',['手紙の雛','手紙の翼の癒し手','恋文の大白鳥'],['ぴよぴよ','恋文の癒し','ハートの大翼'],'human'],
['kaburi','カブリ',2,'beni','mamono','sup','nova',['シーツの子','お菓子を抱える子','仮装の大お化け王'],['ばあ','お菓子の雨','仮装の大行進'],'human'],
['tsumugi','ツムギ',3,'kin','kami','atk','nova',['糸車の織り手', '金糸の機の織り手', '物語の大機の女神'],['ひとすじ', '光の布を織る', '大機・金糸の滝'],'human'],
['sorakake','ソラカケ',3,'sui','yusha','atk','burst',['天馬の見習い', '雲を駆ける騎手', '天翔ける騎士王'],['ひひん', '星穿ちの槍', '天翔・流星突き'],'human'],
['minamo','ミナモ',3,'sou','mamono','heal','heal',['浅瀬の人魚', '貝の笛の歌い手', '大海の歌姫'],['ぽこぽこ', '泡の癒し', '大海の大合唱'],'human'],
['suisei','スイセイ',3,'shi','kishi','atk','multi',['流れ星を追う騎士', '光の尾の騎士', '彗星の大騎士'],['すたっ', '尾を引く連突', '彗星・夜空裂き'],'human'],
['karei','カレイ',3,'beni','jutsu','atk','nova',['万華鏡の見習い', '色ガラスの花の術師', '万華鏡の大魔導師'],['きらり', '色ガラスの花', '大円環・万華鏡'],'human'],
['guruli','グルリ',3,'sou','kijin','def','guard',['風車の機械の子', '風の壁の機械', '風車の大要塞'],['くるくる', '風の壁', '大風車・城壁'],'human'],
['orugo','オルゴ',3,'sou','kijin','sup','haste',['オルゴールの子', '音符舞う少女', '聖夜の大音箱'],['ちりん', '雪の音色', '大音箱・聖夜の調べ'],'human'],
['bonbo','ボンボ',3,'shi','hito','atk','burst',['湯煎の見習い', 'チョコ弾の菓子師', '甘味の大菓子匠'],['とろり', 'チョコの弾', '大噴水・甘味の洪水'],'human'],
['houtai','ホウタイ',3,'kin','mazoku','atk','curse',['目覚めの包帯の子', '包帯の鞭使い', '砂の大王'],['ぐるぐる', '包帯の鞭', '大王の棺'],'human'],
['yomite','ヨミテ',3,'shi','jutsu','atk','multi',['頁をのぞく小さな読者', '頁を舞わせる読み手', '頁の彼方の大読者'],['ぱらり', '頁の舞い', '大読者・頁の彼方'],'human'],
['tsuzuri','ツヅリ',3,'kin','kijin','def','guard',['綴じ紐の小さな守り手', '綴じ槍の盾持ち', '綴じ目の大守護'],['ぎゅっ', '綴じの盾', '大綴じ・不落の書架'],'human'],
['tsukima','ツキマ',3,'sou','kami','heal','heal',['欠け月を抱く子', '余白の月の導き手', '余白の大月の巫女'],['ぽつん', '月の導き', '大月・余白の祈り'],'human'],
];
D.CHARS = C.map(c => ({ id: c[0], name: c[1], rarity: c[2], attr: c[3], race: c[4], role: c[5], ult: c[6], forms: c[7], ultNames: c[8], shape: c[9] }));
// 必殺の型の振り分け：★3は元の型のまま。★1・★2は元の型ごとに順に新しい型へ回す（3人に1人が変わる）
(() => {
  const alt = { burst: ['multi', 'execute', 'drain'], nova: ['freeze', 'curse', 'haste'], rally: ['haste', 'charge'], heal: ['revive', 'heal', 'heal'], guard: ['guard', 'curse', 'guard'] }, n = {};
  D.CHARS.forEach(c => { if (c.rarity === 3 || !alt[c.ult]) return; const k = n[c.ult] = (n[c.ult] || 0) + 1; if (k % 3 === 1) return; c.ult = alt[c.ult][(k + (k >> 2)) % alt[c.ult].length]; });
})();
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
  tetsu: ['charge','shield','fist','slash'], nagi: ['line','line','line','spear'], piera: ['ball','shuriken','card','dark'],
  hyoga: ['smash','smash','shard','shard'], lyle: ['charge','twin','orb','twin'], riko: ['flash','paper','beam','flash'],
  kanade: ['sound','sound','sound','dark'], hajime: ['charge','charge','light','slash'], homura: ['water','spear','spear'],
  pico: ['charge','smash','drill'], karin: ['paper','claw','cannon'], valve: ['bubble','spear','drill'],
  sora: ['bubble','feather','feather'], komugi: ['smash','smash','flame'], tatara: ['smash','smash','flame'],
  yuno: ['smash','claw','shield'], nefe: ['ribbon','ribbon','ribbon'], rock: ['smash','paper','piece'],
  daiya: ['charge','smash','shield'], silue: ['dark','claw','dark'], type: ['paper','paper','cannon'],
  seto: ['ball','potion','water'], hanabi: ['firework','cannon','firework'], mizuki: ['smash','slash','slash'],
  hanika: ['charge','spear','spike'], chuta: ['potion','spear','time'], gabu: ['claw','fist','claw'],
  shion: ['bubble','water','petal'], kanizo: ['claw','shield','claw'], namakichi: ['claw','potion','petal'],
  manmo: ['charge','fist','charge'], goma: ['charge','shard','light'], oasi: ['water','potion','water'],
  koro: ['charge','charge','spike'], hatomaru: ['charge','slash','feather'], kogane: ['charge','shield','shard'],
  ruby: ['sound','sound','feather'], saisuke: ['charge','charge','spike'], haneto: ['charge','fist','fist'],
  mikoto: ['leaf','paper','light'], jihan: ['ball','ball','water'], chun: ['charge','feather','feather'], kinosuke: ['ball','potion','bubble'],
  ganta: ['charge','fist','piece'], pump: ['ball','vine','vine'], nyoro: ['claw','feather','petal'],
  ringon: ['bell','smash','bell'], swan: ['charge','feather','water'], cube: ['charge','piece','piece'],
  stella: ['charge','shuriken','star'], keshibo: ['charge','fist','smash'], orizuru: ['paper','slash','shard'],
  buta: ['charge','smash','shield'], tipo: ['water','potion','potion'], jiri: ['bell','bell','time'],
  kururu: ['charge','spike','drill'], miu: ['bubble','water','water'], puku: ['charge','charge','spike'],
  baku: ['smash','bubble','orb'], tsumiki: ['piece','smash','shield'], vanilla: ['charge','slash','shard'],
  okoji: ['claw','ball','shard'], meer: ['claw','sound','spear'], dogu: ['smash','orb','fist'],
  hanko: ['smash','paper','piece'], arai: ['water','ribbon','water'], enpi: ['spike','spear','beam'],
  chikyu: ['charge','time','star'], kamono: ['smash','smash','water'], wata: ['feather','feather','petal'],
  kusha: ['claw','claw','paper','dark'], hirara: ['feather','paper','light','dark'], torori: ['water','water','potion','bubble'], hoshihami: ['charge','star','star','shard'], kemutori: ['bubble','sound','feather','dark'], makuran: ['smash','shield','shield','dark'], tsurara: ['shard','feather','shard','spear'], honeraku: ['charge','spike','shield','claw'], garaka: ['potion','potion','light','dark'], hiruru: ['ball','ribbon','light','dark'],
  uta: ['sound','orb','sound','dark'], ryuji: ['charge','flame','flame','light'], minato: ['smash','smash','shield'], kasumi: ['water','potion','potion'], poro: ['claw','claw','ribbon'], peta: ['feather','paper','feather'], mochi: ['smash','smash','smash'], warashi: ['ball','petal','light'], dial: ['charge','spike','line'], yado: ['charge','shield','shield'],
  mikazuki: ['moon', 'moon', 'moon', 'dark'],
  sazanami: ['water', 'bubble', 'shard', 'dark'],
  mizore: ['shard', 'shard', 'shield', 'dark'],
  nuiba: ['spike', 'ribbon', 'ribbon', 'dark'],
  mokuma: ['charge', 'shield', 'shield', 'dark'],
  tsuriba: ['chain', 'chain', 'chain', 'dark'],
  yurari: ['bubble', 'potion', 'water', 'dark'],
  sasora: ['claw', 'spike', 'flame', 'dark'],
  hibiki: ['sound', 'beam', 'beam', 'dark'],
  burako: ['vine', 'petal', 'petal', 'dark'],
  mushirin: ['potion', 'petal', 'light', 'dark'],
  saboro: ['spike', 'shield', 'petal', 'dark'],
  fudehime: ['ink', 'ink', 'ink', 'light'],
  tojime: ['paper', 'shield', 'card', 'dark'],
  fusen: ['tag', 'tag', 'shield'],
  pota: ['ink', 'potion', 'water'],
  berna: ['bell', 'bell', 'bell', 'light'],
  daiku: ['smash', 'smash', 'smash', 'smash'],
  enikki: ['ribbon', 'orb', 'petal'],
  ami: ['petal', 'feather', 'feather'],
  yakitate: ['potion', 'spear', 'petal'],
  hanami: ['petal', 'petal', 'petal'], tsukushi: ['orb', 'petal', 'feather'], fuurin: ['bell', 'bell', 'light'], kingi: ['potion', 'orb', 'orb'],
  tsukimi: ['orb', 'light', 'light'], kurio: ['smash', 'smash', 'smash'], yukiha: ['light', 'orb', 'light'], kotatsu: ['potion', 'petal', 'light'],
};
Object.assign(D.STYLE, {
  rejimaru: ['coin','coin','paper'],
  hakka: ['potion','potion','petal'],
  touma: ['smash','spear','slash'],
  kodama: ['leaf','vine','vine'],
  kasane: ['ball','shield','star'],
  inari: ['feather','feather','light'],
  tsunomaru: ['smash','spear','dark'],
  inta: ['smash','shield','shield'],
  beruze: ['sound','star','sound'],
  hanemaru: ['feather','light','light'],
  tenbin: ['smash','shield','light'],
  mikaera: ['slash','beam','light'],
  hoshimi: ['ball','star','star'],
  zureko: ['shard','shield','shard'],
  jigen: ['slash','flash','beam'],
  wasure: ['ball','paper','card'],
  uragae: ['charge','shield','water'],
  shirogane: ['smash','shield','cross'],
  kobito: ['smash','smash','drum'],
  michishirube: ['ball','arrow','line'],
  rasuti: ['smash','dance','shard'],
  nejimaki: ['spike','smash','time'],
  boira: ['smash','flame','cannon'],
  daina: ['charge','sound','cannon'],
  fuda: ['card','water','card'],
  hotate: ['shield','bubble','water'],
  iroha: ['card','card','orb'],
  mofu: ['bubble','star','moon'],
  yumekai: ['potion','potion','star'],
  utsutsu: ['star','moon','moon'],
});
Object.assign(D.STYLE, {
  koori: ['charge','smash','shield'],
  zeppan: ['ball','drum','paper'],
  dacho: ['charge','shield','shield'],
  botsu: ['claw','spike','cannon'],
  nurie: ['ink','ink','shield'],
  hakushi: ['paper','light','light'],
  keisen: ['charge','shield','shield'],
  buriza: ['ball','scythe','beam'],
  goyaku: ['paper','card','paper'],
  shimei: ['slash','tag','slash'],
  pensaki: ['slash','ink','ink'],
});
// 新しい攻撃の型を、属性ごとに★1・★2の一部へ割り当てる（見た目のばらつきを増やす）
(() => {
  const set = { sou: ['ice', 'rain', 'snow'], sui: ['wind', 'whip'], shi: ['curse', 'eye'], kin: ['comet', 'heart'], beni: ['rock', 'quake', 'whip'] }, n = {};
  D.CHARS.forEach(c => { if (c.rarity === 3 || !D.STYLE[c.id] || !set[c.attr]) return; const k = n[c.attr] = (n[c.attr] || 0) + 1; if (k % 3 !== 0) return; const st = set[c.attr][(k / 3 - 1) % set[c.attr].length]; D.STYLE[c.id][1] = st; D.STYLE[c.id][2] = st; });
})();
Object.assign(D.STYLE, {
  dosukoi: ['charge','smash','shield'],
  ninnin: ['shuriken','wind','shuriken'],
  tsuruha: ['smash','smash','quake'],
  rakugo: ['paper','card','star'],
  biika: ['potion','potion','potion'],
  namakura: ['slash','slash','beam'],
  tonari: ['charge','charge','comet'],
  hina: ['petal','petal','light'],
  himari: ['light','vine','light'],
  akane: ['wind','wind','flame'],
  utage: ['firework','card','firework'],
  kurumi: ['ice','shield','snow'],
  hatsuyume: ['wind','tag','thunder'],
  koibumi: ['heart','feather','heart'],
  kaburi: ['star','bomb','moon'],
  tsumugi: ['ribbon', 'ribbon', 'light'],
  sorakake: ['arrow', 'spear', 'comet'],
  minamo: ['bubble', 'water', 'water'],
  suisei: ['spear', 'comet', 'comet'],
  karei: ['star', 'shard', 'orb'],
  guruli: ['wind', 'shield', 'cannon'],
  orugo: ['bell', 'sound', 'snow'],
  bonbo: ['heart', 'potion', 'heart'],
  houtai: ['ribbon', 'whip', 'dark'],
  yomite: ['paper', 'paper', 'eye'],
  tsuzuri: ['shield', 'spear', 'shield'],
  tsukima: ['moon', 'orb', 'moon'],
});
D.styleOf = (id, stage, br) => D.STYLE[id][br === 1 && stage === 2 && D.STYLE[id][3] ? 3 : stage];
// ★3の最終進化の分岐B（分岐Aは forms[2]）
D.BRANCH = {
  leo: ['紅蓮の覇剣王', '覇王双牙'], mio: ['嵐の戦神', '神嵐の槍'], moko: ['悪夢の角獣', '悪夢の突進'],
  fuku: ['豊穣の大神', '五穀豊穣'], zero: ['守護天機', '天機の輪'], noir: ['夜明けの黒王', '夜明けの誓剣'],
  kotoha: ['忘れ守り', '忘却の抱擁'], rose: ['黒鳥の舞姫', '黒鳥の一刺し'],
  tetsu: ['夜行の車掌長','星切りの大鋏'], nagi: ['大魚乗り','銛打ちの大波'],
  piera: ['泣き笑いの影道化','影の抱擁'], hyoga: ['凍刃の彫刻鬼','凍刃乱舞'],
  lyle: ['蜃気楼の盗賊王','蜃気楼斬り'], riko: ['影追いの捜査官','逆光の眼差し'],
  kanade: ['沈黙の指揮者','静寂の一拍'], hajime: ['麒麟の若王','麒麟薙ぎ'],
  kusha: ['紙屑の大魔狼', '紙屑の遠吠え'],
  hirara: ['文字撒く大蛾', '頁の鱗雨'],
  torori: ['墨海のトロリ', '墨の大波'],
  hoshihami: ['夜蝶ホシハミ', '星喰いの夜'],
  kemutori: ['黒煙ケムトリ', '黒煙の合唱'],
  makuran: ['寝具巨兵マクラン', '悪夢の寝具陣'],
  tsurara: ['吹雪ツララ', '吹雪の逆吊り'],
  honeraku: ['骨隊長ホネラク', '骨の城門'],
  garaka: ['墨薬師ガラカ', '墨の特効薬'],
  hiruru: ['色喰いの王', '色喰いの大渦'],
  uta: ['静寂の賢者', '静寂のレコード'],
  ryuji: ['栞の守護竜', '栞の護り'],
  mikazuki: ['嗤う三日月', '嗤い月の呪歌'],
  sazanami: ['透き骨の大魚', '骨の大渦'],
  mizore: ['氷中の長蛇', '氷中の凍結'],
  nuiba: ['縫い刃の蟷螂', '縫い刃の連撃'],
  mokuma: ['外れ木馬', '止まらぬ円舞'],
  tsuriba: ['逆さの起重機', '逆吊りの大鉤'],
  yurari: ['手招く湯船', '湯底の手招き'],
  sasora: ['石甲の大蠍', '毒尾の遅効'],
  hibiki: ['割れ画面の大蜘蛛', '砂嵐の通信'],
  burako: ['歩く大ブランコ', '錆びた揺れ'],
  mushirin: ['虫食いの大林檎', '腐蜜の雫'],
  saboro: ['目玉の大仙人掌', '千の瞳'],
  fudehime: ['余白の絵師', '余白の光'],
  tojime: ['閉ざされた物語の番人', '閉じた物語'],
  berna: ['黄昏の鐘守', '黄昏の鐘'],
  daiku: ['解体の巨匠', '大槌の解体'],
};
// 版ごとの趣向：改訂版の敵に、版の数に応じた性質が加わる
// 難易度：敵の強さと、ごほうび（インク・紙）の倍率。HARDは読み終えたステージ、VERY HARDはHARDで読み終えたステージに挑める
D.DIFFS = [{ id: 'normal', name: 'NORMAL', mult: 1, reward: 1 }, { id: 'hard', name: 'HARD', mult: 6, reward: 2, first: 60, firstBoss: 200 }, { id: 'vhard', name: 'VERY HARD', mult: 40, reward: 4, first: 150, firstBoss: 500 }, { id: 'nm', name: 'NIGHTMARE', mult: 200, reward: 8, first: 1200, firstBoss: 3000 }];
D.THEMES = [{ id: 'thorn', name: '棘の版', trait: 'thorn' }, { id: 'regen', name: '再生の版', trait: 'regen' }, { id: 'fast', name: '疾風の版', trait: 'fast' }, { id: 'sharp', name: '刃の版', trait: 'sharp' }, { id: 'pack', name: '群れの版', trait: 'pack' }];
// 誓約：改訂版を始めるときに選べる縛り。重いほど朱墨が増える
D.VOWS = [
  { id: 'few', name: '三冊の誓い', text: '出撃は編成の左から3体だけ', sumi: 0.5 },
  { id: 'norw', name: '無改稿の誓い', text: '改稿が使えない', sumi: 0.4 },
  { id: 'noheal', name: '無傷の誓い', text: '回復がまったく効かない', sumi: 0.3 },
  { id: 'brittle', name: '薄氷の誓い', text: '味方の体力が6割になる', sumi: 0.3 },
];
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
  { name: '夏の夜空', need: ['hanabi', 'sora'], atk: 0.25, hp: 0.15 },
  { name: '職人横丁', need: ['tatara', 'komugi', 'seto'], atk: 0.3, hp: 0.3 },
  { name: '大海原の仲間', need: ['karin', 'nagi', 'gabu'], atk: 0.3, hp: 0.3 },
  { name: '朝を告げる', need: ['jiri', 'ringon'], atk: 0.3, hp: 0 },
  { name: 'お茶の時間', need: ['tipo', 'namakichi'], atk: 0, hp: 0.3 },
  { name: '森の散歩道', need: ['kinosuke', 'ganta'], atk: 0.15, hp: 0.25 },
  // ひみつの組み合わせ：初めて組むまで、名前も効果も伏せられている
  { name: 'ひみつの冒険団', need: ['lyle', 'riko', 'tetsu'], atk: 0.4, hp: 0.2, secret: '砂と探偵と汽車' },
  { name: '氷と炎', need: ['hyoga', 'homura'], atk: 0.35, hp: 0.1, secret: '凍てつく少年と火消し' },
  { name: '大舞台', need: ['piera', 'rose', 'kanade'], atk: 0.3, hp: 0.3, secret: '道化と舞姫と指揮者' },
  { name: '海の約束', need: ['nagi', 'penta'], atk: 0.3, hp: 0.2, secret: '釣り少年と波乗りペンギン' },
  { name: '名無しの王', need: ['kotoha', 'noir'], atk: 0.35, hp: 0.15, secret: '名を呼ぶ少女と夜の王' },
];
// 改稿：敵の性質を書き換える。unlock は必要なクリア数
// regen 以降は第2部（51ステージ〜）で登場する
D.TRAITS = { hard: '硬い', fast: '速い', big: '大きい', sharp: '鋭い', regen: '治る', pack: '群れる', thorn: '痛い', veil: '覆われる', rage: '怒る' };
D.REWRITES = [
  { id: 'fast', from: '速い', to: '遅い', unlock: 0, desc: '敵の攻撃が遅くなる' },
  { id: 'hard', from: '硬い', to: '脆い', unlock: 3, desc: '敵が受ける傷が増える' },
  { id: 'big', from: '大きい', to: '小さい', unlock: 7, desc: '敵の体力が減る' },
  { id: 'sharp', from: '鋭い', to: '鈍い', unlock: 12, desc: '敵の攻撃力が下がる' },
  { id: 'regen', from: '治る', to: '治らない', unlock: 54, desc: '敵が回復しなくなる' },
  { id: 'pack', from: '群れる', to: 'はぐれる', unlock: 64, desc: '敵が仲間の数で強くならない' },
  { id: 'thorn', from: '痛い', to: '痛くない', unlock: 74, desc: '攻撃しても反撃を受けない' },
  // 隠し改稿語：裏の頁の主を初めて倒すと使えるようになる（性質に関係なく効く）
  { id: 'hush', from: '轟く', to: '静まる', unlock: 0, secret: 'giant', desc: '特別な敵の大技の威力が半分になる' },
  { id: 'blank', from: '埋まる', to: '白紙', unlock: 0, secret: 'draft', desc: '敵の体力が15%減る' },
  { id: 'rush', from: '遅れる', to: '間に合う', unlock: 0, secret: 'dragon', desc: '味方の必殺が3割たまった状態で始まる' },
  // ここから下は改訂版だけ
  { id: 'veil', from: '覆われる', to: 'むき出し', unlock: 0, rev: true, desc: '敵の覆いがはがれ、通常攻撃が通る' },
  { id: 'rage', from: '怒る', to: 'なだめる', unlock: 0, rev: true, desc: '敵が追いつめられても怒らない' },
];
D.HERO_RANKS = [
  { name: '一文字', at: 0, mult: 1, note: '敵の性質を1つ書き換える' },
  { name: '数値', at: 10, mult: 1.5, note: '味方の攻撃と体力が1.5倍' },
  { name: '性質', at: 20, mult: 2.5, note: '改稿を2つ同時に使える' },
  { name: '法則', at: 30, mult: 5, note: '味方の攻撃と体力が5倍' },
  { name: '世界', at: 45, mult: 12, note: '味方の攻撃と体力が12倍' },
  { name: '物語', at: 70, mult: 25, note: '改稿を3つ同時に使える。味方が25倍' },
  { name: '余白', at: 110, mult: 50, note: '戦闘中に一度、「書き換え」で敵を止め味方を癒やせる。味方が50倍' },
  { name: '白紙', at: 150, mult: 100, note: '戦闘中の「書き換え」を二度使える。味方が100倍' },
];
// 章。enemies: [名前, 属性, 種族, 仮の見た目, 画像キー（あれば）]
D.CHAPTERS = [
  { id: 'gendai', name: '現代', sky: ['#9ed8ff', '#e9f7ff'], ground: '#8fcf7a',
    intro: ['或夕暮、駅前の看板の文字が、虫のように這い出した。', '見えているのは、あなただけ。一文字なら、書き換えられる。', '電柱には、名前の欄が空白の「尋ね人」の貼り紙。'],
    outro: '貼り紙の写真の人を、誰も知らないという。……母親さえも。',
    enemies: [['誤植の自販機','beni','kijin','box','mob1_0'],['曲がった標識','kin','kijin','box','mob1_1'],['インク傘','sou','mamono','jelly','mob1_2'],['紙くず犬','sui','mamono','beast','mob1_3'],['割れ画面虫','shi','mamono','bat','mob1_4'],['貼り紙の幽霊','shi','mamono','bat','mob1_5'],['垂れ下がる影の列','shi','mamono','human','mob1_6'],['積まれた空き缶','kin','mamono','human','mob1_7']],
    boss: ['看板の主','kin','kijin','robot','boss1_0'] },
  { id: 'ikai', name: '異界', sky: ['#c9a9f0', '#ffe3f0'], ground: '#8aa0c8',
    intro: ['鳥居の向うは、書きかけのまま打ち棄てられた街であった。', '白く塗られた人影が、誰かの名前を探している。'],
    outro: '司書は言った。「消したのではない。最初から居なかったことにしたのだ」',
    enemies: [['逆さ鳥居','beni','kijin','box','mob2_0'],['頁の蛾','sui','mamono','bat','mob2_1'],['インク沼の手','shi','mamono','jelly','mob2_2'],['歪み時計','kin','kijin','robot','mob2_3'],['白塗りの影','sou','hito','human','mob2_4'],['絵馬の下の逆さ狐','beni','mamono','beast','mob2_6'],['頁の海の大魚','sou','mamono','beast','mob2_7']],
    boss: ['空白の司書','shi','jutsu','human','boss1_1'] },
  { id: 'makai', name: '魔界', sky: ['#5a2d4f', '#e0705a'], ground: '#6b4050',
    intro: ['赤インクの雨が降る。ここでは間違いは「処分」される。', '消す側と思われた魔族もまた、消される側だったのである。'],
    outro: '校正の魔将の手帳に、あなたの名前があった。日付は、明日。',
    enemies: [['赤字の兵','beni','mazoku','human','mob3_0'],['削除の蝙蝠','shi','mazoku','bat','mob3_1'],['訂正鬼','sui','mazoku','human','mob3_2'],['溶けた原稿','sou','mamono','jelly','mob3_3'],['処分印の巨像','beni','kijin','robot','mob3_4'],['檻曳きの猿','shi','mamono','beast','mob3_6'],['墨判の小鬼','sou','mazoku','beast','mob3_7']],
    boss: ['校正の魔将','beni','mazoku','human','boss1_2'] },
  { id: 'shinkai', name: '神界', sky: ['#ffe9a8', '#fffaf0'], ground: '#d9d2b8',
    intro: ['白く、静かで、誤りというものの一つもない場所である。', '神は微笑む。「悲しい頁は、無いほうがいい」'],
    outro: '消された人々は、白紙の裏側に、まだ残っているのである。',
    enemies: [['白の番兵','kin','kami','human','mob4_0'],['消し跡','sou','kami','jelly','mob4_1'],['整列する輪','sui','kijin','robot','mob4_2'],['清書の使い','shi','kami','bat','mob4_3'],['傾かぬ天秤','kin','kami','human','mob4_4'],['笑う仮面群','shi','kami','beast','mob4_5'],['頭を抱く白像','kin','kami','human','mob4_6'],['踊り子の箱','shi','kijin','box','mob4_7']],
    boss: ['白消しの神','kin','kami','human','boss1_3'] },
  { id: 'tajigen', name: '多次元', sky: ['#0d1030', '#3b2c6b'], ground: '#2a2450',
    intro: ['無数の「別の版」が星のように浮かんでいる。', 'そのうちの一つで、あなたは消されていた。'],
    outro: '白紙の化身がほどけ、消された名前がこぼれ落ちた。けれど、まだ足りない。残りは、紙の裏側だ。',
    enemies: [['下書きの影','shi','hito','human','mob5_0'],['星喰い虫','sou','mamono','bat','mob5_1'],['万年筆の兵','kin','kijin','robot','mob5_2'],['別版の獣','beni','mamono','beast','mob5_3'],['綴じ紐の蛇','sui','mamono','jelly','mob5_4'],['割れた鏡','sou','kami','box','mob5_5'],['星座の甲殻','sou','mamono','beast','mob5_6'],['貼り合わせの影','shi','mamono','human','mob5_7']],
    boss: ['白紙の化身','sou','kami','human','boss3_0'] },
  { id: 'hakushi', name: '白紙の裏側', sky: ['#d8d0e8', '#f6efe2'], ground: '#cbb79c',
    intro: [
      '頁の裏には、忘れられた品が、ひっそりと積っていた。片方の手袋、返しそびれた消しゴム、宛てのない日直の札。',
      '人のいない教室の机が、列を作って、遙か向うまで続いている。時々、椅子だけがかすかに引かれる。',
      '名札を下げた少女が言った。「ここの人は皆、呼ばれるのを待っているの」',
      'ナツキ「ユイって子を知らない？　席は戻ったのに、本人が帰って来ないの」',
      '少女は答えず、奥を指さした。指の先で、机が一つ、ぎいと鳴った。',
    ],
    mid: [
      '黒板の隅に、日直の名が二つ並んでいた。一方は読める。他方は、幾度も消された痕で灰色であった。',
      'ポストンが、机の中から古い連絡帳を吸い出した。日毎の欄に、同じ小さな丸が記してある。',
      'ナツキ「これ、ユイの丸だ。『今日は誰かと話せた』っていう印なんだって、前に言ってた」',
      '丸は中途から、一つも付いていなかった。',
      '名札の少女「あの子は、待つ事をやめたの。もっと奥へ、自分の足で行ってしまった」',
    ],
    pre: [
      '積み重なった机の頂に、冠を戴いた大きな影が坐っていた。膝には、名のない出席簿がある。',
      '空席の王「呼ばれぬ席は、悉く余の領土である。空であれば、誰も傷つかぬ」',
      'ナツキ「空いた席を見て、泣いた人がいたよ。訳も分からないまま」',
      '王は出席簿を閉じようとした。閉じ切らぬうちなら、一字は書き換えられる。',
    ],
    outro: [
      '空席の王が崩れると、机の一つ一つに名が戻った。あの尋ね人の席も、そこにあった。',
      '名札の少女は、己の名札を裏返して、初めて笑った。裏にも、ちゃんと名はあったのである。',
      'ナツキ「ユイは奥へ行ったんだよね。どこへ？」',
      '少女「悲しくならないお話を、探しに行くって」',
      '足もとの机に、絵本が一冊。表紙には鉛筆の小さな丸。次は、童話の版である。',
    ],
    enemies: [['歩くブランコ','sui','kijin','box','mob6_0'],['砂嵐の画面','sou','kijin','box','mob6_1'],['覗き箪笥','shi','mamono','box','mob6_2'],['外れた木馬','kin','mamono','beast','mob6_3'],['首巡り人形','shi','mamono','human','mob6_4'],['靴の行列','beni','mamono','beast','mob6_5'],['忘れ物の束','sui','mamono','box','mob6_6'],['空気の抜けたプール','sou','mamono','jelly','mob6_7']],
    boss: ['空席の王','kin','kijin','robot','boss6_0'] },
  { id: 'dowa', name: '童話の版', sky: ['#ff8a9a', '#ffd1b0'], ground: '#9a7a5a',
    intro: [
      '絵本の森では、どの話も「めでたし」の頁で止まっていた。',
      '王子と姫は手を取り合ったまま動かない。祝いの鐘は、振り上げた形で固まっている。',
      '笑った顔のまま、彼等は眼だけで、続きを恐れていた。',
      'ぷかりが光を寄せると、固まった頬を、涙が一粒だけ伝った。',
      'ナツキ「笑ってるのに、泣いてる。……みんな、出られなくなってるんだ」',
    ],
    mid: [
      '森の奥の小さな家に、読みさしの絵本が幾冊も重ねてあった。栞はどれも、最後の頁に挟まれている。',
      '貸出券の名前の欄に、薄い字で「ユイ」。返却の日付は、記されていない。',
      'ナツキ「悲しくなる手前で止めれば、ずっと幸せ。……ユイは、そう考えたのかな」',
      'ポストンは首をかしげるように揺れ、手紙を一通落とした。「つづきを読むのが、こわいのです」',
      'ナツキはそれを胸の衣嚢に納めた。「じゃあ、一緒に読もうって、言いに行くよ」',
    ],
    pre: [
      '木々の間に白い糸が張り渡され、森そのものが一つの大きな巣であった。',
      '女王蜘蛛「わらわは約束を違えぬ。めでたしの後へは、別れも病も寄せつけぬ」',
      'ナツキ「その代り、おはようも来ないじゃない」',
      '女王蜘蛛「おはようの次に、さようならが来てもか」',
      'ナツキは暫く黙り、それから頷いた。糸を断つ一字は、あなたが選ぶのである。',
    ],
    outro: [
      '女王蜘蛛の糸が切れ、鐘が鳴った。固まっていた者たちは、覚束ない足で次の一歩を踏み出した。',
      '或者は泣き、或者は詫び、或者は腹が減ったと言った。',
      '女王蜘蛛「幸か不幸かは、この先で決まる。……要らぬ世話を、焼いたのかも知れぬ」',
      '最後の絵本の余白に、歯車の絵と走り書きがあった。「毎日が同じなら、こわくない」',
      'ナツキ「ユイ、そっちへ行ったんだ」　次は、機械の版である。',
    ],
    enemies: [['噛みつく菓子の家','beni','mamono','box','mob7_0'],['吊られた操り人形','shi','kijin','human','mob7_1'],['虫食いりんご','sui','mamono','jelly','mob7_2'],['時間切れの馬車','kin','kijin','box','mob7_3'],['茨の寝台','sui','mamono','box','mob7_4'],['笑う案山子','kin','mamono','human','mob7_5'],['赤頭巾の大口','beni','mamono','beast','mob7_6'],['片目の熊','kin','mamono','human','mob7_7']],
    boss: ['めでたしの女王蜘蛛','beni','mazoku','beast','boss7_0'] },
  { id: 'kikai', name: '機械の版', sky: ['#8a7aa8', '#f2c79a'], ground: '#8a6a58',
    intro: [
      '鉄の町では、昼夜の別なく輪転機が廻っていた。',
      '刷り上る紙は、どれも同じ一行である。「本日モ何事モアリマセンデシタ」',
      '往来の人々は、その一行の通りに、同じ朝を繰り返していた。',
      'ポストンが一枚吐き出した。刷り損じの隅に、手書きの細かい字がある。「ここにいるよ」',
      'ナツキ「……これ、ユイの字だ。丸の閉じ方で分かる」',
    ],
    mid: [
      '工場の裏には、刷り損じが山を成していた。滲んだ紙、曲った紙、涙で波打った紙。',
      '輪転機は、同じになれなかった一枚を、残らずここへ棄てるのである。',
      'ぷかりが山の中から一枚を引き出した。日記の頁である。「隣の子が消しゴムを貸してくれた。うれしかった」',
      'ナツキ「それ、わたしの事だ。……わたしは忘れてたのに、覚えててくれたんだ」',
    ],
    pre: [
      '鉄の節を連ねた大百足が、塔のように身をもたげた。',
      '大百足「同じ版を刷り続ければ、何人も失われぬ。昨日と違う頁が、別れを運んで来るのだ」',
      'ナツキ「会えないままの昨日を何万枚刷ったって、会えないよ」',
      '一字を選ぶのは、あなたである。機械を止める為ではない。次の頁をめくる為であった。',
    ],
    outro: [
      '歯車が止まり、最後の一枚が刷り上った。その一枚だけ、日付が一日進んでいた。',
      '町の人が空を仰いだ。「おや。今日は、降りそうですな」',
      '紙の裏には、ユイの字が続いていた。「海の目録に、わたしの名前の頁があります。閉じられる前に来てください」',
      '次は、索引の海である。',
    ],
    enemies: [['食いつく印刷機','kin','kijin','box','mob8_0'],['三つ首の煙鳥','sou','mamono','bat','mob8_1'],['車輪の骨影','shi','mamono','human','mob8_2'],['逆さの起重機','sui','kijin','box','mob8_3'],['縫い刃の蟷螂','beni','mamono','beast','mob8_4'],['割れ計器の釜男','beni','kijin','robot','mob8_5'],['歯車喰いの鼠','kin','kijin','beast','mob8_6'],['煙突背負いの蝸牛','sui','kijin','beast','mob8_7']],
    boss: ['輪転の大百足','kin','kijin','beast','boss8_0'] },
  { id: 'sakuin', name: '索引の海', sky: ['#2f6fb0', '#a8e0e8'], ground: '#6a4a5a',
    intro: [
      '青い海の上に、抽斗の塔が幾本も立っていた。波が寄せる度に、目録の札がかたかたと鳴る。',
      '札には一枚ずつ名が記してある。呼ばれなくなった名ほど、字は薄い。',
      '帆の代りに頁を張った船が、行先も告げずに過ぎて行った。',
      'ポストンが口を鳴らした。波間から拾ったのは、宛名の欄ばかりが濡れた手紙である。',
      'ナツキ「『閉じる前に』って、ユイは書いてた。急ごう。抽斗が端から閉まっていく」',
    ],
    mid: [
      '桟橋の端に、開いたままの抽斗があった。中の札は、どれも白くなりかけている。',
      'ぷかりが一枚ずつ照らすと、光の落ちた所だけ、字が蘇った。',
      'ナツキ「覚えてる人が読めば、消えないんだ」',
      'あなたは見も知らぬ名を、一つずつ声に出して読んだ。抽斗の軋みが、少しばかり静まった。',
    ],
    pre: [
      '海が盛り上り、抽斗を鎧った大魚が頭をもたげた。口の奥に、沈んだ帆柱が見える。',
      '甲冑魚「呼ばれぬ名は沈める。それが、この海の掟である」',
      'ナツキ「じゃあ呼ぶよ。ユイ。ユイ！　……ほら、沈ませない」',
      '鎧の中で、抽斗が一段だけ震えた。一字を書き換えるのは、今であった。',
    ],
    outro: [
      '鎧の抽斗が一斉に開き、沈んでいた名が、泡となって昇って行った。',
      '最後の一段に、ユイの札があった。裏には鉛筆で、「起きたら、また忘れられそうで、こわい」',
      'ナツキ「ユイは眠ってるんだ。……自分から」',
      '潮が引いた。海の向うに、逆さの町と、大きな三日月が見えた。',
      '次は、夢の余白である。',
    ],
    enemies: [['藻の潜水服','sui','mamono','human','mob9_0'],['三重顎の深海魚','beni','mamono','beast','mob9_1'],['牙の古書','kin','mamono','box','mob9_2'],['這う船首像','shi','kijin','human','mob9_3'],['ペン先の黒雲丹','shi','mamono','jelly','mob9_4'],['透き骨の大魚','sou','mamono','beast','mob9_5'],['札鱗の大蛸','sou','mamono','jelly','mob9_6'],['閉じた貝の本','shi','mamono','box','mob9_7']],
    boss: ['目録の甲冑魚','sou','mamono','beast','boss9_0'] },
  { id: 'yume', name: '夢の余白', sky: ['#a99be0', '#fbe6f0'], ground: '#d8c8e0',
    intro: [
      '雲の上に、白い頁が飛石のように敷いてあった。空には逆さの町。大きな三日月が、瞬きもせず見下ろしている。',
      '扉はみな開いたままで、階段はどこへも着かない。ここでは、続きを書かずとも、誰も困らないのである。',
      '遠くで寝息がする。すると頁は、寝息の方へ一枚ずつ並び直した。',
      'ぷかりが大きな欠伸をした。光がいつもより物憂げに揺れる。',
      'ナツキ「寝ちゃ駄目。ここで眠ったら、起しに来た訳まで忘れそう」',
    ],
    mid: [
      '扉の一つを覗くと、放課後の教室があった。ユイが、隣の席のナツキと笑っている。',
      '同じ場面が、幾度となく繰り返された。「また明日」の手前で、必ず初めに戻るのである。',
      'ナツキ「……いい夢だね。わたしだって、ここならずっと見ていたい」',
      'ポストンが、扉の隙間へ手紙を差し入れた。第一部の折に預かった、あの一通である。',
      '夢の中のユイが手を止め、こちらを見た。「あなたは明日、わたしを覚えている？」',
    ],
    pre: [
      '逆さの町を根に抱いた大樹が、徐に眼を開いた。枝には、白い繭が幾つも垂れている。',
      '大樹「覚めれば忘れられる。眠れば、一番良い日は終らぬ。何が不足か」',
      '一番低い繭の中に、ユイは身を丸めて眠っていた。',
      'ナツキ「明日が足りないよ。約束なんか出来ない。でも、忘れたら何度でも聞きに行く」',
      '栞が震える。書き換える一字は、「また」の次に来る言葉を開く為のものであった。',
    ],
    outro: [
      '根がほどけ、繭は一つずつ開いた。眠っていた人々が、眩しそうに眼をこする。',
      'ユイ「……ナツキちゃん。わたし、起きるのがこわかった」',
      'ナツキ「うん。こわいままでいいから、一緒に帰ろう」',
      'ユイは少し躊躇ってから、差し出された手を取った。「じゃあ……また、あした」',
      '三日月は薄れ、空は朝の色になった。',
    ],
    enemies: [['牙の枕','beni','mamono','box','mob10_0'],['歩く迷い階段','kin','kijin','box','mob10_1'],['瞳の扉','shi','mamono','box','mob10_2'],['風船頭の骨腕','sou','mamono','human','mob10_3'],['嗤う三日月','kin','mamono','beast','mob10_4'],['手招く湯船','sui','mamono','jelly','mob10_5'],['歩く傾きベッド','shi','mamono','box','mob10_6'],['壁生えの耳','kin','mamono','box','mob10_7']],
    boss: ['覚めない夢の大樹','shi','kami','box','boss10_0'] },
  { id: 'hyoko', name: '絶版の氷庫', sky: ['#7fb4e8', '#e8f6ff'], ground: '#c4dcec',
    intro: [
      '栞の霜を辿ると、地の下へ続く書庫があった。棚の本は、一冊残らず氷に鎖されている。',
      '背には小さな判が捺してあった。「絶版」。二度と刷らぬ、という意味である。',
      '耳を澄ますと、氷の奥で声がする。誰かが、己の名を繰り返し稽古していた。',
      'ポストンの投函口に霜が降りた。手紙は凍えぬよう、一番奥へ仕舞われた。',
      'ナツキ「ユイが聞いたのは、この声だね。……行こう。呼んで欲しいって言ってる」',
    ],
    mid: [
      '一枚の氷の中に、小さな男の子が、挿絵の姿のまま立っていた。吹き出しは空である。',
      'その足もとに、読者の葉書が一枚。宛名は作者で、切手は貼ってない。',
      'ナツキ「出せなかったんだ。好きでした、って」',
      'ぷかりが氷に身を寄せた。淡い光に、文字が一つ解け出した。',
      '「……僕の話は、つまらなかったですか」　声は、返事を聞くのを恐れているようであった。',
    ],
    pre: [
      '最下層の扉の前に、二つの頭を持つ狼が身を起した。体は氷の刃で出来ている。',
      '右の頭「忘れられる位なら、凍ったままがよい」',
      '左の頭「解ければ、又捨てられる」',
      'ナツキ「又捨てる人も、いるかも知れない。でも、拾う人だっているよ。今ここに、二人」',
      'あなたは栞を握った。書き換えるのは、「絶」の一字である。',
    ],
    outro: [
      '狼はうずくまり、氷に罅が走った。本は一冊ずつ、雫を落しながら開いて行く。',
      '男の子は、吹き出しに最初の言葉を入れた。「おはよう」。',
      'ポストンが葉書をそっと呑み込んだ。届け先は、これから探すのである。',
      '解けた水は一筋の流れとなり、乾いた砂の匂いのする方へ下って行った。',
    ],
    enemies: [['背負い書の氷虫','sou','mamono','beast','mob11_0'],['氷牙の雪だるま','sui','mamono','human','mob11_1'],['手の覗く冷蔵庫','kin','kijin','box','mob11_2'],['氷中の長蛇','sou','mamono','beast','mob11_3'],['主なき凍て外套','shi','mazoku','human','mob11_4'],['逆吊りの氷柱鳥','sou','mamono','beast','mob11_5'],['氷棺の子','sou','mamono','human','mob11_6'],['吹雪の大口','sou','mamono','jelly','mob11_7']],
    boss: ['氷庫の双頭狼','sou','mamono','beast','boss11_0'] },
  { id: 'sabaku', name: '誤訳の砂漠', sky: ['#f0a95c', '#ffe9b8'], ground: '#d9ad6c',
    intro: [
      '水の筋は砂に吸われて消えた。空には太陽が二つ。どちらも、自分こそ本物だという顔をしている。',
      '立札には「此ノ先、泉」とあった。裏には「此ノ先、墓場」。同じ一語を訳したものらしい。',
      '砂の下には石板が重なっている。言葉を取り違えられた物語は、形を失って埋もれていた。',
      'ぷかりが「水」と読める石の上で止まった。掘ってみると、出て来たのは古い鍵であった。',
      'ナツキ「ここでは、聞いた通りに信じちゃ駄目みたい。顔を見て確かめよう」',
    ],
    mid: [
      '顔の欠けた旅人たちが、車座になって言い争っていた。「別れの言葉だ」「いや、礼の言葉だ」',
      '一通の手紙を、幾人もが別々に訳したのである。元の文を持つ者は、もはや一人もない。',
      'ナツキ「書いた子に聞けばいいのに」　旅人「その子が居ないから、訳しているのだ」',
      'ポストンが胸を叩いた。氷の書庫で預かった、あの葉書がある。',
      '切手のない一行は、元の字のまま残っていた。「好きでした」。旅人たちは黙った。',
    ],
    pre: [
      '三つの顔を持つ石の獅子が、遺跡の門を塞いでいた。顔は各々、違う表情をしている。',
      '獅子「問う。我は怒っているか。泣いているか。笑っているか」',
      '一つを答えれば、残る二つは嘘になる。',
      'ナツキ「全部じゃないの？　わたし、帰り道で全部やった事があるよ」',
      '獅子の三つの顔が、一斉にこちらを向いた。あなたは「誤」の一字に指をかけた。',
    ],
    outro: [
      '石の顔は崩れ、中から小さな本が現れた。訳される前の、最初の言葉で記されている。',
      '読める字は僅かであった。それでもナツキは、分る所だけを声に出して読んだ。',
      '二つの太陽が重なり、一つになった。',
      '門の向うは夜である。黒い建物の影が、地平を塗り潰していた。',
    ],
    enemies: [['石甲の毒蠍','beni','mamono','beast','mob12_0'],['目玉の仙人掌','sui','mamono','box','mob12_1'],['壺這いの石蛇','kin','mamono','beast','mob12_2'],['歩く巨像の片足','kin','kijin','box','mob12_3'],['垂れ骨の駱駝','shi','mamono','beast','mob12_4'],['誤字の石板腕','beni','kijin','human','mob12_5'],['石碑背負いの蟻','kin','mamono','beast','mob12_6'],['砂に沈む仮面','kin','kami','human','mob12_7']],
    boss: ['誤訳の人面獅子','kin','kami','box','boss12_0'] },
  { id: 'sumi', name: '墨塗りの都', sky: ['#4a4658', '#a8a2b4'], ground: '#6c6678',
    intro: [
      'どの窓にも黒い帯が引かれていた。看板も、表札も、町の名も塗ってある。',
      '住人は声をひそめて話す。口にしてはならぬ言葉が毎朝殖え、しかも目録を知る者はない。',
      '壁に貼紙があった。名前の欄が黒い。あの町の貼紙は白かった。これは、消し忘れではない。',
      'ポストンは道の中ほどで立ち止った。この都では、手紙を出す事も禁じられているのである。',
      'ナツキ「白く抜けたんじゃない。誰かが、わざと塗ったんだ」',
    ],
    mid: [
      '裏町の地下で、子供たちが指で黒板に字を書いては、直ぐに消していた。',
      '「消されるのは厭だから、自分で消すの」　一番年嵩の子が、そう教えた。',
      'ナツキは少し考え、それから大声で自分の名を言った。声は地下に響き渡った。',
      '長い沈黙の後、小さな声が一つ返った。それから又、一つ。',
      'ぷかりの光が、黒い帯の下の字を、ぼんやりと浮かび上らせた。',
    ],
    pre: [
      '都で一番高い塔に、幾つもの鍵を下げた大鴉が止っていた。翼の裏の眼が開く。',
      '大鴉「読ませなければ、傷つく者はない。私は守っているのだ」',
      'その足もとには、塗られた原稿の山がある。どれにも、書いた人の震える字が残っていた。',
      'ナツキ「痛い話だってあるよ。でも、読むかどうかは、わたしが決めたい」',
      'あなたの栞が熱を持つ。「塗」の一字を、別の一字へ。',
    ],
    outro: [
      '鍵が雨のように落ち、窓の帯は剥がれて行った。部屋に差したのは、燈ではなく朝焼けであった。',
      '貼紙の黒が滲み、下の文字が現れた。そこにあったのは、人の名ではなかった。',
      '「作者」。',
      'ナツキ「……塗られてたのは、書いた人の方だったんだ」',
      '黒い墨は一筋の道となり、星空の中の大きな机へと伸びて行った。',
    ],
    enemies: [['目隠しの監視塔','shi','kijin','box','mob13_0'],['口縫いの拡声器','kin','kijin','jelly','mob13_1'],['断裁の鉄顎','beni','kijin','beast','mob13_2'],['鎖の虎挟み','shi','kijin','beast','mob13_3'],['封蝋の群れ飛脚','sui','mamono','jelly','mob13_4'],['錠まみれの扉','sou','mamono','box','mob13_5'],['黒塗りの行列','shi','mamono','human','mob13_6'],['検閲印の腕','beni','mamono','box','mob13_7']],
    boss: ['検閲の大鴉','shi','mamono','beast','boss13_0'] },
  { id: 'shosai', name: '作者の書斎', sky: ['#1c1848', '#b9a27a'], ground: '#3a4a38',
    intro: [
      '星々の中に、途方もなく大きな机が浮かんでいた。インキ壺は倒れ、鵞筆は乾いている。',
      '丸めて棄てた原稿が、丘をなしている。広げれば、見覚えのある町の話であった。',
      '余白堂、駅前の看板、教室の隣の席。どれも一度は書かれ、そうして線を引かれていた。',
      'ポストンが椅子を見上げた。坐った跡はある。が、人はいない。',
      'ナツキ「わたしたちの話を書いてた人が、途中でいなくなったの？」',
    ],
    mid: [
      '或原稿の束には、ナツキによく似た子がいた。応援団にも入らず、最後の頁まで独りであった。',
      '次の束では、ポストンは只の郵便箱で、ぷかりは一度も出て来ない。',
      'ナツキは長い事、黙って読んでいた。「……こっちのわたしも、頑張ってる」',
      '棄てられた方を笑いもせず、彼女は紙の皺を丁寧に伸ばした。',
      '机の端に走り書きがある。「如何に結んでも、誰かが泣く。もう書けない」',
    ],
    pre: [
      '没にされた原稿が絡み合い、幾つもの首を持つ蛇となって立ち上った。',
      '首等は口々に言った。「私を選べ」「私こそ正しい結末だ」「あの子は消える筈だった」',
      'あの子。ユイの事だと知れた刹那、ナツキの顔色が変った。',
      'ナツキ「書き直した話でも、今隣にいるのは本当だよ。ユイは学校にいる」',
      'あなたは「没」の一字を見つめた。棄てる為ではない。続ける為に、書き換えるのである。',
    ],
    outro: [
      '首はほどけ、原稿は一枚ずつ机へ戻った。順序は乱れていたが、棄てられたものは一枚もない。',
      '一番下から、白い紙が現れた。隅に小さく、「一」と記してある。',
      'ポストンは、久しく預かっていた手紙の宛名を改めた。滲んだ字は「作者へ」と読めた。',
      'ナツキ「まだ、最初の頁があるんだね。じゃあ、会いに行こう」',
      '栞は、物語の一番初めを指した。',
    ],
    enemies: [['紙束の大口','beni','mamono','box','mob14_0'],['墨吸いの硝子蚊','shi','mamono','beast','mob14_1'],['破れ頁の長虫','sui','mamono','beast','mob14_2'],['零れる欠け茶杯','kin','mamono','jelly','mob14_3'],['腕這う額縁','sou','mamono','box','mob14_4'],['瞳の水晶球','shi','kami','jelly','mob14_5'],['没原稿の山','kin','mamono','box','mob14_6'],['羽根ペンのうずくまり','shi','mamono','human','mob14_7']],
    boss: ['没稿の多頭蛇','kin','mamono','beast','boss14_0'] },
  { id: 'hajime', name: '最初の頁', sky: ['#f0c46a', '#fff6d8'], ground: '#e8d8b0',
    intro: [
      '墨の道の尽きる所に、金色の夜明けが展けていた。大地は、まだ何も刷られぬ紙である。',
      '遠くに一行だけ、文章が立っている。「あるところに、一人の子がいました」。その先は、ない。',
      '行の前に、机も椅子もなく、何者かが膝を抱えて坐っていた。見えるのは背中ばかりである。',
      'ポストンが、胸の奥から預かりの手紙を出した。宛名は「作者へ」。',
      'ナツキ「あの人だね。……渡そう。でもその前に、ここを通して貰わなきゃ」',
    ],
    mid: [
      '作者は振り向かずに語った。「ユイという子を、消える役にした。この私がだ」',
      '「悲しい話の方が、読まれると思った。……書き上げてから、あの子の声が聞こえた」',
      'ナツキの手が震えた。長い間、彼女は一言も発しなかった。',
      'ナツキ「怒ってるよ。物凄く。……でも、ユイはもう帰って来た。あなたの知らない所で」',
      '作者の肩が動いた。「知らない所で……？　私が書かずとも？」',
    ],
    pre: [
      '白い大地が割れ、書物の頭を戴く巨神が立ち上った。胸の奥には、世界が一つ廻っている。',
      '巨神「終止符を打てば、誰も傷つかぬ。続きがなければ、誰も消えぬ」',
      '作者が呟いた。「あれは私だ。もう終りにしたいと思った、私なのだ」',
      'ナツキ「終りにしたい日があったっていい。でも、勝手に全部は終らせないで」',
      'あなたは「終」の一字を見つめた。今までの改稿は、悉くこの一字の為にあったらしい。',
    ],
    outro: [
      '巨神の書物は閉じかけて、止った。挟まっていたのは、古い栞が一枚である。',
      '胸の中の世界は、静かに廻り続けた。巨神は膝を折り、紙の山へと還って行った。',
      '作者は手紙を読んだ。「好きでした」の一行を、幾度も指でなぞった。',
      '作者「私の手は、まだ震える。……君は、一字ずつ直して来たのだね」',
      '差し出されたのは、乾いた鵞筆であった。「続きは、君が書いてくれないか」',
    ],
    enemies: [['走り書きの黒獣','shi','mamono','beast','mob15_0'],['色喰いの白蛭','kin','mamono','beast','mob15_1'],['読点の大群','sou','mamono','jelly','mob15_2'],['欠けゆく白像','kin','kami','human','mob15_3'],['逆巻く砂時計','beni','kijin','box','mob15_4'],['手の籠る黒卵','sui','mamono','box','mob15_5'],['空の鳥籠獣','kin','mamono','beast','mob15_6'],['巻き戻る文字の影','sou','mamono','human','mob15_7']],
    boss: ['終止の巨神','shi','kami','box','boss15_0'] },
];
D.STAGES_PER_CHAPTER = 10;
// 第1部の物語（章ごと：始め intro／中盤 mid（5の前）／ボス前 pre（10の前）／終わり outro）
// 語りと、最初からいる仲間（ナツキ・ポストン・ぷかり）だけを使う
[
{ intro: [
  '駅前の看板の文字が、虫のように動いた。',
  '往来の人は誰も気づかない。気づいたのは、あなた一人である。しかもその一字だけなら、書き換えることが出来るらしい。',
  '電柱には「尋ね人」の貼紙があった。名前の欄ばかりが、妙に白い。',
  'ナツキ「ねえ、その貼紙、見えてるの？　……よかった。わたしのほかにも、いたんだ」',
  'ナツキ「昨日まで、隣の席に誰かがいた気がするの。名前だけが、どうしても出て来ない」',
], mid: [
  '壊れた文章の怪物は、倒れると、短い紙片を一枚残した。',
  '紙片には「この人は、はじめから」とある。その先は、無慈悲にも破れていた。',
  '足もとの丸い郵便箱が、しきりに口を開閉している。中から、宛名のない手紙がのぞいた。',
  'ナツキ「ポストンが運んでたの？　これ、あの子からあなたへだよ。名前の所だけ、ないけど」',
  '手紙はただ一行であった。「忘れないでいてくれる人を、探しています」',
], pre: [
  '手紙の消印は、駅前の大看板の真下を示していた。',
  '看板という看板が寄り集まり、一個の巨大な影となって立ち上がる。',
  '影は口々に同じ事を叫んだ。「ここには誰もいなかった」',
  'ナツキ「いたよ。思い出せなくたって、いた事は分かる。だから、そこをどいて！」',
], outro: [
  '看板の主が崩れると、貼紙の写真に色が戻った。笑っているのは、同じ年頃の子である。',
  'しかし写真を見せて廻っても、知る者は一人もなかった。……その母親さえ、首を振った。',
  '貼紙の裏には鳥居の絵と、赤い栞が一枚。栞は、あなたの持っているものと寸分違わなかった。',
] },
{ intro: [
  '鳥居の向こうは、書きかけのまま放り出された街だった。',
  '窓は半分しか描かれていない。坂道は中途で、ふつりと白くなっている。',
  'ぷかりが先に立って泳いで行く。まるで道順を心得ているような顔つきである。',
  '白く塗られた人影が、誰かの名を探して歩いていた。口はある。が、声がない。',
], mid: [
  '人影の一つが、あなたの栞を指さした。',
  '「無口」の一字を直してやると、しわがれた声が漏れた。',
  '人影「図書室へ。……消した者の記録は、あそこにある」',
  'ナツキ「消した者って……誰かが、わざと消してるの？」',
  '人影は頷きかけて、そのまま白くなった。直した一字は、もう塗り戻されていたのである。',
], pre: [
  '天井の知れぬ図書室であった。棚の本は、どれも背が白い。',
  '顔のない司書が、何本もの腕で、音もなく頁をめくっている。',
  '司書「閲覧は禁じられています。思い出せば、悲しむ方がありますから」',
  'ナツキ「悲しむかどうかは、思い出した本人が決める事だよ」',
], outro: [
  '司書の腕が止まった。ただ一冊、背に色の残った本がある。',
  '司書「消したのではありません。初めから居なかった事に、したのです」',
  '司書「お命じになったのは、ずっと上の方です。……下の階には、命じられて消す者たちがおります」',
  '本の中の写真は、あの貼紙の子であった。次の頁は、赤く塗り潰されていた。',
] },
{ intro: [
  '赤インキの雨が降っている。この国では、誤りは「処分」される定めであった。',
  '兵はみな額に赤い印を捺され、同じ歩幅で行進して行く。',
  '物蔭に震えていた小さな魔族が言った。「綴りを一つ間違えました。次は、私の番です」',
  '魔族たちもまた、消される側だった。',
], mid: [
  'あなたは魔族の額の「処分」を、一字だけ書き換えた。',
  '赤い印が薄れる。兵の一人が、ふと足を止めた。',
  '兵「……今、自分の名を思い出した。長いこと、番号で呼ばれていたのだ」',
  '兵「将軍の手帳には、消す順番が記してある。あんたのような者は、真先に載る」',
  'ぷかりは雨を厭うように、あなたの肩へ身を寄せた。',
], pre: [
  '校正の魔将は、人の丈ほどもある朱筆を引きずって現れた。',
  '魔将「直すとは、正しい形にする事だ。貴様のそれは、落書に過ぎん」',
  'ナツキ「間違えたら消すのが、正しいの？　直せば済むじゃない」',
  '魔将「直せば痕が残る。上の方は、痕のない頁を御所望だ」',
], outro: [
  '朱筆が折れ、雨は上がった。魔族たちは、互いの名を呼び合っている。',
  '魔将の手帳が落ちた。最後の頁にあったのは、あなたの名である。',
  '日付は、明日であった。',
  '魔将「急げ。あの御方は慈悲深い。それ故、少しも躊躇わぬ」',
] },
{ intro: [
  '白く、静かで、誤りが一つもない場所。',
  '花はことごとく同じ向きに咲いていた。泣く者もなければ、声を上げて笑う者もない。',
  '神は遠くから微笑した。「よく来ました。悲しい頁など、無い方がよいでしょう」',
  '手帳に記された日は、今日である。',
], mid: [
  '神殿の廻廊には、消された日々が額に入れて掛けてあった。',
  '喧嘩をして泣いた放課後。道に迷った晩。とうとう言えなかった「ごめん」。',
  'その隣には、仲直りした朝や、迎えに来た手の温かさも並んでいる。',
  'ナツキ「悲しい所だけ抜いたら、こっちまで一緒に無くなるんだね」',
], pre: [
  '神は両手に白い立方体を捧げていた。それに触れた物は、角から色を失って行く。',
  '神「あの子は夜ごと泣いていました。だから、楽にしてやったのです」',
  '神「あなたも、思い出せぬ痛みに苦しんでいる。消して上げましょう」',
  'あなたは栞を握りしめた。痛くとも、覚えていたい。――それは理窟ではなかった。',
], outro: [
  '白い立方体が割れ、花はてんでに勝手な方を向いた。',
  '神「……消した者を、私は捨てる事が出来なかった」',
  '消された人々は、白紙の裏側にまだ残っている。',
  '但し裏側へは、無数の「別の版」を越えねばならない。手帳の日付は、いつか白くなっていた。',
] },
{ intro: [
  '無数の「別の版」が、星のように浮かんでいる。',
  'その一つで、あなたは看板の文字に気づかず、通り過ぎた。',
  '別の一つでは、ナツキが独り、いつまでも貼紙を見上げていた。',
  '又ある一つで、あなたは消されていた。誰一人、母親でさえ、覚えていなかった。',
], mid: [
  '消されたあなたの机には、赤い栞が一枚だけ残っていた。',
  '裏に細かい字がある。「覚えていてくれる人を、探しています」',
  'してみると、あの手紙は、あの子一人の物ではなかったらしい。消された幾人もが、同じ言葉を書いていた。',
  'ぷかりの体に星が映った。その一つ一つが、呼ばれるのを待つ誰かのように見えた。',
], pre: [
  'すべての版の底で、本で出来た巨鯨が口を開いた。',
  '白紙の化身である。消してくれと願われた悲しみを、残らず呑み込んで来た物であった。',
  'ナツキ「あんたも苦しかったんだね。でも、みんな白くしたら、有難うも言えないんだよ」',
  '栞が熱い。最後の一字を書く者は、あなたの外にはなかった。',
], outro: [
  '白紙の化身はほどけ、消された名が、ばらばらとこぼれ落ちた。',
  'その一つを拾い上げる。ナツキの眼が、大きく見開かれた。',
  'ナツキ「……ユイ。そうだ、隣の席の子は、ユイっていうの！」',
  'しかし、まだ足りない。外の名前は、みな紙の裏側にある。',
] },
].forEach((st, i) => Object.assign(D.CHAPTERS[i], st));
// 拠点「余白堂」の改装。per は Lv ごとの伸び
D.SHOP = [
  { id: 'shelf', name: '書架', note: '全員の攻撃', per: 0.03 },
  { id: 'tea', name: '茶の間', note: '全員の体力', per: 0.03 },
  { id: 'desk', name: '帳場', note: '巡回のインクと紙', per: 0.08 },
  { id: 'box', name: 'しおり箱', note: '巡回のしおり', per: 0.1 },
  // ここから下は後半の施設。open は必要なクリア数
  { id: 'dojo', name: '訓練場', note: '控えの仲間が、巡回のあいだに育つ', per: 0, open: 20, text: lv => `1時間ごとに控え全員がLv+${(lv * 0.6).toFixed(1)}` },
  { id: 'lab', name: '研究室', note: '改稿の効果が強くなる', per: 0, open: 40, text: lv => `合う改稿の効きが +${lv * 6}%` },
  { id: 'expl', name: '探索所', note: '控えの仲間を探索に送り出せる', per: 0, open: 30, text: lv => `${K_EXPL_SLOTS(lv)}人まで派遣` },
];
const K_EXPL_SLOTS = lv => lv ? 1 + Math.floor(lv / 3) : 0;
D.SHOP_OPEN = 5; // このステージを読み終えると開く
// 頼まれごと。steps を過ぎたあとは every ごと。at は読み進めた章の目安（K.reach がこれ以上で現れる）、max は目標の上限（超えたら「すべて達成」）
// chr：[達成の段, 仲間のid] ＝その段を受け取ると仲間が加わる（召喚には出ない仲間 D.QUEST_ONLY）
D.QUESTS = [
  { id: 'wins', name: '戦いに勝つ', unit: '回', steps: [10, 30, 60, 100], every: 50, shiori: 150 },
  { id: 'cleared', name: 'ステージを読み進める', unit: '', steps: [5], every: 5, shiori: 200 },
  { id: 'pulls', name: '仲間を呼ぶ', unit: '回', steps: [10, 30], every: 30, shiori: 150 },
  { id: 'evos', name: '仲間を進化させる', unit: '回', steps: [1, 3, 6, 10], every: 5, shiori: 200 },
  { id: 'taps', name: '町でインクを集める', unit: '回', steps: [30, 150, 400], every: 400, shiori: 100, chr: [[1, 'pota']] },
  { id: 'own', name: '仲間をそろえる', unit: '体', steps: [6, 10, 20, 40, 70, 100], every: 10, shiori: 250, max: 150, at: 3, chr: [[4, 'fusen']] },
  { id: 'lv', name: '仲間を育てる（いちばん高いLv）', unit: '', steps: [10, 25, 50, 80], every: 40, shiori: 200, at: 5 },
  { id: 'st3', name: '最後の姿まで進化させる', unit: '体', steps: [1, 3, 6, 12, 20], every: 8, shiori: 300, max: 150, at: 30, chr: [[3, 'fudehime']] },
  { id: 'lb', name: '重なりを積む（限界突破）', unit: '段', steps: [3, 10, 30, 60], every: 40, shiori: 200, at: 5 },
  { id: 'aw', name: '仲間を目覚めさせる', unit: '回', steps: [1, 5, 15, 30], every: 20, shiori: 250, at: 20 },
  { id: 'shopl', name: '余白堂を改装する', unit: '段', steps: [3, 8, 15, 30], every: 15, shiori: 200, at: 5 },
  { id: 'charm', name: 'しおり飾りを集める', unit: '種', steps: [1, 3, 6, 10, 13], every: 1, shiori: 300, max: 13, at: 10 },
  { id: 'trial', name: '特別な頁を読む', unit: '頁', steps: [1, 3, 6, 10, 13], every: 1, shiori: 300, max: 13, at: 10, chr: [[2, 'ami']] },
  { id: 'boss', name: '裏ボスを倒す', unit: '体', steps: [1, 3, 6, 9], every: 1, shiori: 400, max: 9, at: 30, chr: [[2, 'tojime']] },
  { id: 'secret', name: '秘密の絆を見つける', unit: '', steps: [1, 3, 6, 10], every: 5, shiori: 250, at: 20 },
  { id: 'hard', name: 'HARDで読み進める（ステージ）', unit: '', steps: [10, 30, 60, 100, 150], every: 10, shiori: 400, max: 150, at: 30 },
  { id: 'vhard', name: 'VERY HARDで読み進める（ステージ）', unit: '', steps: [10, 30, 60, 100, 150], every: 10, shiori: 600, max: 150, at: 100 },
  { id: 'nm', name: 'NIGHTMAREで読み進める（ステージ）', unit: '', steps: [10, 30, 60, 100, 150], every: 10, shiori: 1000, max: 150, at: 150 },
  { id: 'rev', name: '版を重ねる', unit: '版', steps: [1, 2, 3, 5], every: 5, shiori: 600, at: 150 },
  { id: 'shu', name: '朱を入れる', unit: '体', steps: [1, 3, 6, 12, 24, 36], every: 1, shiori: 500, max: 36, at: 150 },
  { id: 'tower', name: '果てなき書庫を登る（階）', unit: '', steps: [5, 20, 50, 100], every: 50, shiori: 500, at: 150 },
];
// 部の区切り（at のステージを初めてクリアした後に読む）
D.PART_END = [{ at: 50, title: '第1部　幕', lines: [
  '帰り途の電柱に、あの貼紙はもうなかった。',
  '翌朝、教室の隣の席は空いたままである。けれども机には、ちゃんと名札があった。「ユイ」。',
  'ナツキ「まだ帰って来ない。でも席がある。名前が、呼べる」',
  'ある母親は、朝飯を二人分こしらえてから、何故だろうと言って泣いたそうである。',
  '風もないのに、あなたの栞がめくれ、紙の裏側を指した。',
  '第一部　了。次の頁は「白紙の裏側」へ。',
] }, { at: 100, title: '第2部　幕', lines: [
  '月曜の朝、隣の席にユイが坐っていた。髪には少し寝癖がついている。',
  '先生は出席を取りながら、一度だけ言い淀み、それから確かに呼んだ。「ユイさん」。',
  'ユイ「はい」',
  '級の誰かが「久し振りだったかな」と首をかしげた。ユイは俯きかけて、ナツキを見た。',
  'ナツキ「忘れられてたら、又話せばいいよ。何度でも」',
  '放課後、ユイは小声で打ち明けた。「眠っている時に聞こえたの。氷の中から、呼んで欲しいって」',
  '「もう刷られない」「もう読まれない」。そう定められた子等がいるのである。',
  'あなたの栞に、うっすらと霜が降りた。',
  '第二部　了。次の頁は「絶版の氷庫」へ。',
] }, { at: 150, title: '終幕', lines: [
  '朝の教室である。窓が開いていて、窓掛けが紙のようにめくれていた。',
  'ユイは隣の席で、寝癖を気にしている。ナツキは応援の稽古で、声を嗄らしていた。',
  'ポストンは返事の手紙を一通預かった。差出人は、まだ自分の名を稽古中だという。',
  'ぷかりは机の上で丸くなった。町の看板の文字は、もう勝手に這い出さない。',
  'ユイ「ねえ、このお話は、これからどうなるの？」',
  'ナツキは笑って、あなたを見た。「それは、書く人に聞かなくちゃ」',
  'あなたの手には、鵞筆と、白い頁が一枚ある。',
  'もう書き換えるのではない。ここから先は、あなたが書くのである。',
] }];
// 画像が用意できた姿は 'leo_0' のように足す（img/c/leo_0.webp を読む）
D.IMAGES = ['leo', 'mio', 'moko', 'fuku', 'zero', 'noir'].flatMap(id => [id + '_0', id + '_1', id + '_2', id + '_2b'])
  .concat(['gaou', 'ririka', 'chloe', 'aegis', 'hisui', 'tome', 'seira', 'kotaro', 'yoru', 'guren', 'poston', 'harimaru', 'natsuki', 'souta', 'pukari', 'penta', 'sasamaru', 'mogu', 'kamere', 'takosumi', 'maneki', 'ken', 'batton', 'nui', 'herom', 'herof'].flatMap(id => [id + '_0', id + '_1', id + '_2']))
  .concat(['mob1', 'mob2', 'mob3', 'mob4', 'mob5'].flatMap(id => [0, 1, 2, 3, 4, 5].map(n => id + '_' + n)))
  .concat([0, 1, 2, 3].map(n => 'boss1_' + n), 'boss3_0', 'boss2_0', 'boss2_1', 'boss2_2')
  .concat(['kotoha', 'mitsuru', 'genji', 'todoro', 'ruru', 'rose', 'chris', 'kero', 'mameru', 'horo'].flatMap(id => [id + '_0', id + '_1', id + '_2']), 'kotoha_2b', 'rose_2b')
  .concat(['mob6', 'mob7'].flatMap(id => [0, 1, 2, 3, 4, 5].map(n => id + '_' + n)), 'boss6_0', 'boss7_0')
  .concat([0, 1, 2, 3, 4, 5].map(n => 'mob8_' + n), 'boss8_0')
  .concat([0, 1, 2, 3, 4, 5].map(n => 'mob9_' + n), 'boss9_0')
  .concat([0, 1, 2, 3, 4, 5].map(n => 'mob10_' + n), 'boss10_0')
  .concat(['11', '12', '13', '14'].flatMap(c => [0, 1, 2, 3, 4, 5].map(n => 'mob' + c + '_' + n).concat('boss' + c + '_0')))
  .concat('mob15_0', 'mob15_1', 'mob15_2', 'mob15_3', 'mob15_4', 'mob15_5', 'boss15_0', 'hid3_0', 'hid3_1', 'hid3_2')
  .concat('hid2_0', 'hid2_1', 'hid2_2')
  .filter(k => !['mob2_5', 'mob3_5'].includes(k));
D.IMAGES = D.IMAGES.concat(['homura', 'pico', 'karin', 'valve', 'sora', 'komugi', 'tatara', 'yuno', 'nefe', 'rock', 'daiya', 'silue', 'type', 'seto', 'hanabi', 'mizuki', 'hanika', 'chuta', 'gabu', 'shion', 'kanizo', 'namakichi', 'manmo', 'goma', 'oasi', 'koro', 'hatomaru', 'kogane', 'ruby', 'saisuke', 'haneto', 'mikoto', 'jihan', 'chun', 'kinosuke', 'ganta', 'pump', 'nyoro', 'ringon', 'swan', 'cube', 'stella', 'keshibo', 'orizuru', 'buta', 'tipo', 'jiri', 'kururu', 'miu', 'puku', 'baku', 'tsumiki', 'vanilla', 'okoji', 'meer', 'dogu', 'hanko', 'arai', 'enpi', 'chikyu', 'kamono', 'wata'].flatMap(id => [id + '_0', id + '_1', id + '_2']),
  ['tetsu', 'nagi', 'piera', 'hyoga', 'lyle', 'riko', 'kanade', 'hajime'].flatMap(id => [id + '_0', id + '_1', id + '_2', id + '_2b']));
// 背景（img/bg/）
D.BGS = ['town', 'gendai', 'ikai', 'makai', 'shinkai', 'tajigen', 'summon', 'title', 'inn', 'library', 'hakushi', 'dowa', 'kikai', 'sakuin', 'yohaku', 'yume', 'hyoko', 'sabaku', 'sumi', 'shosai', 'hajime', 'asa'];
// 裏ボス。stage は強さと報酬の目安、mult は体力の倍率
D.HIDDEN = [
  { id: 'draft', name: '捨てられた下書き', attr: 'shi', race: 'hito', img: 'boss2_0', bg: 'title', stage: 24, mult: 1.3, traits: ['fast'], clear: 20, chars: 0, shiori: 1000,
    hint: '異界を読み終える', intro: ['帰り途に、あなたによく似た影が、蹲っていた。', '「書き直される前の僕の方が、良かったのかい」'], outro: '影は薄く笑った。「それなら、その続きは君が書き給え」' },
  { id: 'dragon', name: '鎖の古竜', attr: 'sui', race: 'mamono', img: 'boss2_1', bg: 'makai', stage: 33, mult: 1.2, traits: ['hard', 'sharp'], clear: 30, chars: 15, shiori: 1500,
    hint: '魔界を読み終え、仲間を15人集める', intro: ['栞を繋いだ鎖が、地の底まで垂れていた。', '竜は、読みさしのまま忘れられた物語の、番人なのであった。'], outro: '鎖がほどけた。竜が待っていたのは、続きを覚えていてくれる者だったらしい。' },
  { id: 'giant', name: '万年筆の巨人', attr: 'kin', race: 'kijin', img: 'boss2_2', bg: 'tajigen', stage: 50, mult: 1.6, traits: ['big', 'hard'], clear: 50, chars: 0, shiori: 3000,
    hint: '多次元を読み終える', intro: ['すべての版を書いて来た筆が、立ち上った。', '「書き換える者よ。書く者となる覚悟はあるか」'], outro: '巨人は膝を折り、墨の尽きぬ一本を、あなたの方へ差し向けた。' },
  { id: 'musicbox', name: '鳴りやまぬ自鳴琴', attr: 'kin', race: 'kijin', img: 'hid2_0', bg: 'dowa', stage: 74, mult: 1, traits: ['fast', 'regen'], clear: 70, chars: 0, shiori: 4000,
    hint: '童話の版を読み終える', intro: ['同じ八小節が、森の奥で、いつまでも鳴っていた。', '「曲が終れば、皆帰ってしまいます。だから、終らせないのです」'], outro: 'ぜんまいが徐に止った。最後の一音は、思いの外、優しく残った。' },
  { id: 'ship', name: '忘れられた幽霊船', attr: 'sui', race: 'mazoku', img: 'hid2_1', bg: 'sakuin', stage: 93, mult: 1, traits: ['hard', 'regen'], clear: 90, chars: 40, shiori: 5000,
    hint: '索引の海を読み終え、仲間を40人集める', intro: ['抽斗の塔の蔭から、帆の破れた船が現れた。', '「迎えに来る人の名を、もう思い出せぬ。それでも港を探しているのだ」'], outro: '船は錨を下ろした。そうして誰かの名を一つ呼び、静かに霧へ融けて行った。' },
  { id: 'chimera', name: '継ぎ書きの合成獣', attr: 'shi', race: 'mamono', img: 'hid2_2', bg: 'yume', stage: 100, mult: 1, traits: ['big', 'sharp'], clear: 100, chars: 0, shiori: 8000,
    hint: '夢の余白を読み終える', intro: ['夢の果てに、書き損じを縫い合せた獣が立っていた。', '「どれも中途で棄てられた。皆を合せれば、一篇になれるだろうか」'], outro: '縫目がほどけ、各々は小さな物語に戻った。どれにも、続きを書くだけの余白があった。' },
  { id: 'shiorimushi', name: '栞喰いの大顎虫', attr: 'beni', race: 'mamono', img: 'hid3_0', bg: 'sabaku', stage: 120, mult: 1, traits: ['fast', 'thorn'], clear: 120, chars: 0, shiori: 8000,
    hint: '誤訳の砂漠を読み終える', intro: ['砂の下で、何物かが栞ばかりを食っていた。', 'どこまで読まれたかを失った物語が、渦の中で途方に暮れている。'], outro: '大顎の吐き出した栞は、各々の頁へ帰って行った。' },
  { id: 'bull', name: '活字鎧の闘牛', attr: 'kin', race: 'kijin', img: 'hid3_1', bg: 'sumi', stage: 135, mult: 1, traits: ['hard', 'regen'], clear: 135, chars: 50, shiori: 9000,
    hint: '墨塗りの都を越えた先まで読み、仲間を50人集める', intro: ['刷られずに終った活字が積り積って、牛の形で息をしていた。', '「並べてくれる手を、久しく待っていた」'], outro: '鎧は崩れ、活字は一列に並んだ。読める言葉は、「またね」であった。' },
  { id: 'namazu', name: '白黒の大鯰', attr: 'sou', race: 'mamono', img: 'hid3_2', bg: 'shosai', stage: 150, mult: 1, traits: ['big', 'pack'], clear: 150, chars: 0, shiori: 12000,
    hint: '最初の頁を読み終える', intro: ['書斎の机の下に、白と黒の海があった。', '書かれた事も、書かれなかった事も、大鯰は残らず呑んで眠っている。'], outro: '大鯰は背の町を一揺りして、又眠った。町の窓から、誰かが手を振っていた。' },
];
// 特別なボス（章の区切りの主と裏の頁）の大技と曲。fx は js/sig.js の演出の名前
D.SIGS = {
  part1: { name: '白紙の大津波', fx: 'tide', bgm: 'nushi1', title: '第1部の主' },
  part2: { name: '醒めない子守歌', fx: 'roots', bgm: 'nushi2', title: '第2部の主' },
  final: { name: '終止符', fx: 'period', bgm: 'saigo', title: '最終決戦' },
  draft: { name: '書き損じの嵐', fx: 'storm', bgm: 'ura1', title: '裏の頁の主' },
  dragon: { name: '鎖縛の咆哮', fx: 'chains', bgm: 'ura1', title: '裏の頁の主' },
  giant: { name: '万年の一筆', fx: 'stroke', bgm: 'ura1', title: '裏の頁の主' },
  musicbox: { name: '終わらない旋律', fx: 'rings', bgm: 'ura2', title: '裏の頁の主' },
  ship: { name: '忘却の一斉砲撃', fx: 'barrage', bgm: 'ura2', title: '裏の頁の主' },
  chimera: { name: '継ぎ接ぎの大顎', fx: 'fangs', bgm: 'ura2', title: '裏の頁の主' },
  shiorimushi: { name: '栞喰いの大渦', fx: 'vortex', bgm: 'ura3', title: '裏の頁の主' },
  ev_moth: { name: '鱗粉の頁嵐', fx: 'moth', bgm: 'ura3', title: '今週の限定ボス' },
  ev_flood: { name: '溢れ墨の大波', fx: 'flood', bgm: 'ura3', title: '今週の限定ボス' },
  ev_typo: { name: '誤植の置き換え', fx: 'typo', bgm: 'ura3', title: '今週の限定ボス' },
  ev_gate: { name: '白紙の閉門', fx: 'gate', bgm: 'ura3', title: '今週の限定ボス' },
  ev_moth2: { name: '朽頁の鱗粉', fx: 'moth', bgm: 'ura3', title: '今週の限定ボス' },
  ev_flood2: { name: '朱墨の大波', fx: 'flood', bgm: 'ura3', title: '今週の限定ボス' },
  ds_reader: { name: '視線の頁めくり', fx: 'reader', bgm: 'ura3', title: '降臨' },
  ds_king: { name: '綴じ糸の大締め', fx: 'king', bgm: 'ura3', title: '降臨' },
  ds_moon: { name: '余白の月蝕', fx: 'moon', bgm: 'ura3', title: '降臨' },
  ss_haru: { name: '花冷えの吹雪', fx: 'sakura', bgm: 'ura3', title: '季節の限定ボス' },
  ss_natsu: { name: '墨流しの涼風', fx: 'tanzaku', bgm: 'ura3', title: '季節の限定ボス' },
  ss_aki: { name: '稲穂の大薙ぎ', fx: 'inaho', bgm: 'ura3', title: '季節の限定ボス' },
  ss_fuyu: { name: '白頁の雪崩', fx: 'yuki', bgm: 'ura3', title: '季節の限定ボス' },
  bull: { name: '活字雪崩', fx: 'blocks', bgm: 'ura3', title: '裏の頁の主' },
  namazu: { name: '白黒の大地鳴り', fx: 'quake', bgm: 'ura3', title: '裏の頁の主' },
};
// 週替わりイベント（6週で一巡）。ボスの絵は img/c/ev_*.webp、演出は D.SIGS と js/sig.js
D.EVENTS = [
  { id: 'moth', week: '頁喰らいの週', name: '破れ栞の蛾', attr: 'beni', race: 'mamono', img: 'ev_moth', bg: 'sakuin', sig: 'ev_moth', traits: ['fast', 'regen'],
    intro: ['蔵書の背から、破れた栞を翅にした蛾が湧き出した。', '蛾は頁を食み、食まれた所から言葉が抜け落ちて行く。'], text: '本の背から頁を食い荒らす、栞の翅の蛾。' },
  { id: 'flood', week: '墨あふれの週', name: '溢れ墨の主', attr: 'sou', race: 'mazoku', img: 'ev_flood', bg: 'yohaku', sig: 'ev_flood', traits: ['hard', 'regen'],
    intro: ['余白の底から墨が溢れ、無数の腕が何かを掴もうとしている。', '液面には、歪んだ笑みだけが映っていた。'], text: '天井まで溢れた墨だまり。腕が無数に伸びる。' },
  { id: 'typo', week: '誤植祭りの週', name: '誤植の道化', attr: 'kin', race: 'kijin', img: 'ev_typo', bg: 'dowa', sig: 'ev_typo', traits: ['fast', 'sharp'],
    intro: ['誤字だらけの看板を貼った道化が、関節を逆に曲げて踊っている。', '「ここは、正しい国でございます。——ただし、字だけは」'], text: '誤字の看板を体に貼った、関節の逆さな道化。' },
  { id: 'gate', week: '白紙の門の週', name: '白紙の門番', attr: 'shi', race: 'kishi', img: 'ev_gate', bg: 'hakushi', sig: 'ev_gate', traits: ['hard', 'big'],
    intro: ['何も書かれていない頁を扉のように抱えた、顔のない甲冑が立っている。', '足元から罫線が伸び、地面を縛りはじめた。'], text: '白紙の頁を扉に構える、顔のない甲冑。' },
  { id: 'moth2', week: '朽ち頁の週', name: '朽頁の蛾', attr: 'sui', race: 'mamono', img: 'ev_moth2', bg: 'sakuin', sig: 'ev_moth2', traits: ['fast', 'sharp'],
    intro: ['古びて緑に朽ちた頁の翅を、あの蛾がまた広げた。', '前よりも、ずっと腹を空かせているらしい。'], text: '前に倒した蛾の、朽ちた姿。色違いで強い。' },
  { id: 'flood2', week: '朱の墨あふれの週', name: '朱溢れの主', attr: 'beni', race: 'mazoku', img: 'ev_flood2', bg: 'yohaku', sig: 'ev_flood2', traits: ['hard', 'thorn'],
    intro: ['溢れた墨が朱に染まり、再び腕を伸ばしている。', '今度は、誰かの名を呼ぶ笑い声が聞こえた。'], text: '朱に染まった溢れ墨。色違いで強い。' },
];
// 降臨クエスト（常設の高難度ボス。ステージを進めると順に開く）
D.DESCENTS = [
  { id: 'reader', gold: 'c_greader', avatar: 'yomite', name: '頁を覗く読者', no: '一の降臨', attr: 'shi', race: 'kami', img: 'ds_reader', bg: 'hakushi', sig: 'ds_reader', traits: ['veil', 'sharp'], charm: 'c_kami',
    intro: ['頁の向こうから、巨大な手が降りてきた。', '手の甲に開いた一つ目が、こちらを読んでいる。', '読まれた者は、物語から一行ずつ、ほどけていく。'], text: '本の外から降りてくる、巨大な読者の手。' },
  { id: 'king', gold: 'c_gking', avatar: 'tsuzuri', name: '綴じ目の王', no: '二の降臨', attr: 'kin', race: 'kijin', img: 'ds_king', bg: 'sakuin', sig: 'ds_king', traits: ['hard', 'big'], charm: 'c_kijin',
    intro: ['頁を綴じる糸でできた巨人が、書庫の天井を見上げている。', '綴じ目の王は、すべての頁を一冊に閉じるつもりだ。', '閉じられれば、もう誰も開けない。'], text: '頁を束ねる糸と革の巨人。綴じれば終わる。' },
  { id: 'moon', gold: 'c_gmoon', avatar: 'tsukima', name: '余白の月', no: '三の降臨', attr: 'sou', race: 'kami', img: 'ds_moon', bg: 'yohaku', sig: 'ds_moon', traits: ['regen', 'rage'], charm: 'c_kami',
    intro: ['余白の空に、ひび割れた月が昇った。', '割れ目の奥で、金の瞳が静かに開く。', '月が満ちるとき、書かれたものは白に還る。'], text: '割れ目に瞳を宿した、余白の月。' },
];
// 季節イベント（年4回。期間の間だけ限定ボスと限定の仲間2体）。start/end は [月, 日]
D.SEASONS = [
  { id: 'fuyu', name: '白頁の冬', label: '冬', start: [12, 1], end: [1, 10], chars: ['yukiha', 'kotatsu', 'tonari'],
    boss: { name: '白頁の雪守', attr: 'sou', race: 'kami', img: 'ss_fuyu', bg: 'hyoko', sig: 'ss_fuyu', traits: ['hard', 'rage'] },
    intro: ['雪が降りはじめた書庫の奥で、頁を重ねた白い巨人が立ち上がった。', '顔はなく、雪の結晶の形をした穴だけが、こちらを見ている。', '足元の雪が渦を巻き、本たちが静かに閉じていく。'], text: '頁を重ねて作られた、顔のない白い巨人。' },
  { id: 'haru', name: '花冷えの春', label: '春', start: [3, 15], end: [4, 10], chars: ['hanami', 'tsukushi', 'hina'],
    boss: { name: '花冷えの主', attr: 'sui', race: 'kami', img: 'ss_haru', bg: 'asa', sig: 'ss_haru', traits: ['regen', 'veil'] },
    intro: ['満開の桜の根元に、顔のない白い人影が立っている。', '枝が腕のように伸び、花びらが吹雪になって降りはじめた。', '花は美しいほど、何かを隠している。'], text: '満開の桜の巨木に取り込まれた、白い人影。' },
  { id: 'natsu', name: '墨流しの夏', label: '夏', start: [7, 1], end: [8, 10], chars: ['fuurin', 'kingi', 'himari'],
    boss: { name: '墨流しの大海月', attr: 'sou', race: 'mamono', img: 'ss_natsu', bg: 'shinkai', sig: 'ss_natsu', traits: ['fast', 'regen'] },
    intro: ['涼しい風が吹いたかと思うと、頁の海に墨の海月が浮かんだ。', '傘には金魚の影、触手には風鈴の紐が揺れている。', '涼しさは、すべてを流して消す音だった。'], text: '墨でできた巨大な海月。傘に金魚が泳ぐ。' },
  { id: 'aki', name: '実りの秋', label: '秋', start: [9, 15], end: [10, 31], chars: ['tsukimi', 'kurio', 'akane'],
    boss: { name: '実りの案山子', attr: 'kin', race: 'mamono', img: 'ss_aki', bg: 'sabaku', sig: 'ss_aki', traits: ['hard', 'thorn'] },
    intro: ['月の出た野に、紙でできた案山子が一本立っている。', '稲穂の腕を広げ、月のような一つ目でこちらを見下ろす。', '実りは刈り取られるためにある、と案山子は言った。'], text: '紙でできた巨大な案山子。稲穂の腕を持つ。' },
];
// 年版ボス（季節の3段階をすべて倒すと現れる、二年目の姿。色違いの絵・新しい大技・約3倍の強さ）
D.SS_YEAR = {
  fuyu: { name: '白頁の雪守・二年目', sig: { name: '紫電の大雪崩', fx: 'yuki_y' }, text: '去年よりも深く積もった雪。頁の底から紫の光が漏れている。' },
  haru: { name: '花冷えの主・二年目', sig: { name: '紅蓮の花吹雪', fx: 'sakura_y' }, text: '散りきれなかった花が、紅に染まって咲き直した。' },
  natsu: { name: '墨流しの大海月・二年目', sig: { name: '夕焼けの大潮', fx: 'tanzaku_y' }, text: '夏の終わりの夕焼けを飲み込んだ、朱い海月。' },
  aki: { name: '実りの案山子・二年目', sig: { name: '宵闇の大刈り入れ', fx: 'inaho_y' }, text: '刈られなかった稲穂が、宵闇の紫に変わって揺れる。' },
};
D.SEASONS.forEach(x => { const y = D.SS_YEAR[x.id]; x.year = { name: y.name, img: x.boss.img + '_y', text: y.text }; D.SIGS['ss_' + x.id + '_y'] = { name: y.sig.name, fx: y.sig.fx, bgm: 'ura3', title: '季節の限定ボス・二年目', year: true }; });
D.SS_TITLES = { fuyu: '冬を越えた者', haru: '春を迎えた者', natsu: '夏を流した者', aki: '秋を実らせた者' };
// 季節の幕間（季節ごと三話。一話目＝どれか一度勝つ、二話目＝3段階すべて、三話目＝年版を倒す）
D.SSINTER = {
  fuyu: ['雪の降る書庫', '雪の夜、書庫の窓がすべて白く曇った。誰もいないはずの閲覧席に、積もった雪だけが、頁のかたちをして並んでいた。', '勝ったあとも、雪は止まなかった。だが不思議と寒くはない。雪守が最後に残した頁には、「おやすみ」とだけ書いてあった。', '二年目の雪守は、去年より深く眠っていた。起こしてしまった詫びに、読者は一冊だけ、白紙の頁を足していった。来年の雪が、そこに降る。'],
  haru: ['花冷えの夜', '満開の桜の下で、寒さだけが戻ってきた。花は美しく咲いているのに、枝の奥で、誰かが肩をすくめている気配がした。', '花冷えの主は、散るのを恐れていたのだと分かった。散った花は、地面でもう一度、淡い色の絨毯になる。それを見て、主は少しだけ笑った。', '二年目の主は、紅い花を咲かせて待っていた。散ることを恐れなくなった花は、風に乗って遠くの頁まで春を運んでいく。'],
  natsu: ['涼風のゆくえ', '風鈴の音が、頁の海から聞こえてきた。涼しいはずの音なのに、どこか帰り道を急かされるようで、足が早くなった。', '海月の傘に映った金魚が、一匹だけ外へ泳ぎだした。夏はいつも、誰かの手のひらの中で、終わるまでが一番きれいなのだ。', '二年目の海月は、夕焼けを抱いて浮かんでいた。「夏の終わりは、さびしくない」と言うように、傘がゆっくり明滅した。'],
  aki: ['月夜の案山子', '月の出た野に、案山子が一本だけ立っていた。誰かが置いていった帽子が、風に回って、少し笑っているように見えた。', '刈り取りが終わると、案山子は肩の力を抜いた。実りは奪うものではなく、渡すものだと、稲穂が教えてくれた。', '二年目の案山子は、宵の色をまとって立っていた。来年も立っていると約束するように、足元に新しい種が一粒、落ちていた。'],
};
D.IMAGES = D.IMAGES.concat(['ss_haru', 'ss_natsu', 'ss_aki', 'ss_fuyu', 'ss_haru_y', 'ss_natsu_y', 'ss_aki_y', 'ss_fuyu_y'], ['hanami', 'tsukushi', 'fuurin', 'kingi', 'tsukimi', 'kurio', 'yukiha', 'kotatsu'].flatMap(id => [id + '_0', id + '_1', id + '_2']));
D.IMAGES = D.IMAGES.concat(['rejimaru', 'hakka', 'touma', 'kodama', 'kasane', 'inari', 'tsunomaru', 'inta', 'beruze', 'hanemaru', 'tenbin', 'mikaera', 'hoshimi', 'zureko', 'jigen', 'wasure', 'uragae', 'shirogane', 'kobito', 'michishirube', 'rasuti', 'nejimaki', 'boira', 'daina', 'fuda', 'hotate', 'iroha', 'mofu', 'yumekai', 'utsutsu'].flatMap(id => [id + '_0', id + '_1', id + '_2']));
D.IMAGES = D.IMAGES.concat(['koori', 'zeppan', 'dacho', 'botsu', 'nurie', 'hakushi', 'keisen', 'buriza', 'goyaku', 'shimei', 'pensaki'].flatMap(id => [id + '_0', id + '_1', id + '_2']));
D.IMAGES = D.IMAGES.concat(['ds_reader', 'ds_king', 'ds_moon']);
D.IMAGES = D.IMAGES.concat(['dosukoi', 'ninnin', 'tsuruha', 'rakugo', 'biika', 'namakura', 'tonari', 'hina', 'himari', 'akane', 'utage', 'kurumi', 'hatsuyume', 'koibumi', 'kaburi', 'tsumugi', 'sorakake', 'minamo', 'suisei', 'karei', 'guruli', 'orugo', 'bonbo', 'houtai', 'yomite', 'tsuzuri', 'tsukima'].flatMap(id => [id + '_0', id + '_1', id + '_2']));
D.IMAGES = D.IMAGES.concat(['ev_moth', 'ev_flood', 'ev_typo', 'ev_gate', 'ev_moth2', 'ev_flood2']);
// しおり飾り（1人1枠）。eff の値は base + step×(Lv-1)。同じ飾りは1つだけで、集めて重ねると Lv が上がる
D.CHARMS = [
  { id: 'c_beni', kind: 'attr', key: 'beni', mark: '紅', name: '紅蓮のしおり', eff: 'atk', base: 0.12, step: 0.042, text: '攻撃が上がる', bg: 'makai', trait: 'sharp' },
  { id: 'c_sui', kind: 'attr', key: 'sui', mark: '翠', name: '若葉のしおり', eff: 'regen', base: 0.006, step: 0.0016, text: '毎秒、体力が回復する', bg: 'ikai', trait: 'regen' },
  { id: 'c_sou', kind: 'attr', key: 'sou', mark: '蒼', name: '潮騒のしおり', eff: 'hp', base: 0.15, step: 0.05, text: '体力が上がる', bg: 'sakuin', trait: 'hard' },
  { id: 'c_kin', kind: 'attr', key: 'kin', mark: '金', name: '黄金のしおり', eff: 'start', base: 20, step: 7, text: '必殺ゲージがたまった状態で始まる', bg: 'shinkai', trait: 'big' },
  { id: 'c_shi', kind: 'attr', key: 'shi', mark: '紫', name: '宵闇のしおり', eff: 'crit', base: 0.06, step: 0.021, text: '会心が出やすくなる', bg: 'tajigen', trait: 'fast' },
  { id: 'c_hito', kind: 'race', key: 'hito', mark: '人', name: '手習いのしおり', eff: 'loot', base: 0.05, step: 0.017, text: '勝ったときのインクと紙が増える', bg: 'gendai', trait: 'pack' },
  { id: 'c_kishi', kind: 'race', key: 'kishi', mark: '騎', name: '盾紋のしおり', eff: 'ward', base: 0.07, step: 0.022, text: '受ける傷が減る', bg: 'dowa', trait: 'sharp' },
  { id: 'c_jutsu', kind: 'race', key: 'jutsu', mark: '術', name: '呪文のしおり', eff: 'ult', base: 0.12, step: 0.042, text: '必殺技が強くなる', bg: 'hakushi', trait: 'thorn' },
  { id: 'c_yusha', kind: 'race', key: 'yusha', mark: '勇', name: '旗印のしおり', eff: 'boss', base: 0.15, step: 0.055, text: 'ボスに与える傷が増える', bg: 'makai', trait: 'big' },
  { id: 'c_mazoku', kind: 'race', key: 'mazoku', mark: '魔', name: '角冠のしおり', eff: 'weak', base: 0.14, step: 0.048, text: '弱点を突いた傷が増える', bg: 'tajigen', trait: 'hard' },
  { id: 'c_kami', kind: 'race', key: 'kami', mark: '神', name: '光輪のしおり', eff: 'gauge', base: 0.1, step: 0.033, text: '必殺ゲージが早くたまる', bg: 'shinkai', trait: 'regen' },
  { id: 'c_mamono', kind: 'race', key: 'mamono', mark: '獣', name: '爪跡のしおり', eff: 'speed', base: 0.07, step: 0.022, text: '攻撃の間隔が短くなる', bg: 'ikai', trait: 'fast' },
  { id: 'c_kijin', kind: 'race', key: 'kijin', mark: '機', name: '歯車のしおり', eff: 'both', base: 0.07, step: 0.025, text: '攻撃と体力が上がる', bg: 'kikai', trait: 'pack' },
  { id: 'c_fuyu', kind: 'season', key: 'fuyu', mark: '冬', name: '雪華のしおり', eff: 'ward', base: 0.09, step: 0.028, text: '受ける傷が減る', bg: 'hyoko', trait: 'hard' },
  { id: 'c_haru', kind: 'season', key: 'haru', mark: '春', name: '桜花のしおり', eff: 'regen', base: 0.008, step: 0.002, text: '毎秒、体力が回復する', bg: 'asa', trait: 'regen' },
  { id: 'c_natsu', kind: 'season', key: 'natsu', mark: '夏', name: '金魚玉のしおり', eff: 'speed', base: 0.09, step: 0.028, text: '攻撃の間隔が短くなる', bg: 'shinkai', trait: 'fast' },
  { id: 'c_greader', kind: 'gold', key: 'greader', mark: '読', name: '読者の金しおり', eff: 'ult', base: 0.2, step: 0.06, text: '必殺技がとても強くなる', bg: 'hakushi', trait: 'thorn' },
  { id: 'c_gking', kind: 'gold', key: 'gking', mark: '綴', name: '綴じ目の金しおり', eff: 'both', base: 0.12, step: 0.036, text: '攻撃と体力がとても上がる', bg: 'sakuin', trait: 'hard' },
  { id: 'c_gmoon', kind: 'gold', key: 'gmoon', mark: '月', name: '余白の金しおり', eff: 'gauge', base: 0.2, step: 0.055, text: '必殺ゲージがとても早くたまる', bg: 'yohaku', trait: 'regen' },
  { id: 'c_aki', kind: 'season', key: 'aki', mark: '秋', name: '紅葉のしおり', eff: 'loot', base: 0.08, step: 0.026, text: '勝ったときのインクと紙が増える', bg: 'sabaku', trait: 'pack' },
];
// ---- 改訂版（転生） ----
// ---- 読者ランク（勝つほど上がる。上がるたびにしおり） ----
D.READER_MAX = 100;
D.READER_TITLES = ['新米読者', '常連読者', '熟練読者', '古参読者', '書庫の友', '書庫の賓客', '物語の同伴者', '頁の守り手', '稀代の読者', '伝説の読者'];
D.TITLES = ['推敲者', '校閲者', '編集長', '大作家'];
D.REV_INTRO = [
  '白い頁に記した一行が、朝の光にじんだ。',
  'ユイ「ねえ、最初のお話、もっと良く出来たと思わない？」',
  '栞は独りでに表紙へ戻った。題の脇に、小さく「改訂版」の三字がある。',
  '仲間は覚えている。歩いた道も、呼んだ名も、残らず抱えたままであった。',
  '敵の方も、多少は書き直して来るらしい。色を変え、新しい性質を身にまとって。',
  'あなたは朱墨を磨り、最初の頁を今一度ひらいた。',
];
// 朱入れ（改訂版でたどり着く、その先の姿）：[姿の名, 必殺の名, ひとこと, 生い立ち]。絵ができたら D.IMAGES に id_3 を足す
D.SHU = {
  leo: ['暁を継ぐ王', '暁天・百代斬', '「次の版でも、いちばん先に行く」', '王になった道をもう一度歩き直した。今度は、後ろから来る子に剣の持ち方を教えている。'],
  mio: ['虹を架ける海母神', '虹の大潮', '「やんだあとの空も、見せてあげる」', '雨を降らせるだけでなく、上げ方も覚えた。待っていた子の頭の上に、いつも虹を一本残していく。'],
  moko: ['星を抱く眠りの王', '星抱きの子守唄', '「いい夢の続きは、起きてからだよ」', '夢の中の世界を一度閉じて、描き直した。目覚めを怖がる子には、朝の匂いを先に届ける。'],
  fuku: ['万福の大天秤', '万福はかり分け', '「足すことにした。引くのはやめじゃ」', '幸せを分けるより、増やすほうが早いと気づいた。天秤の皿には、最初の一粒が今ものっている。'],
  zero: ['銀河帰還機', '帰還航路・全開', '「ただいま。録画は三千時間です」', '星の海から戻り、持ち主に一部始終を話した。次の航行には、もう一人ぶんの座席がある。'],
  noir: ['月を従える黒帝', '朔月の勅命', '「版が変わろうと、膝は我の場所だ」', '世界を取り戻す機会が二度目も来た。迷わず、拾い主の帰る時間を先に確かめた。'],
  kotoha: ['名を紡ぐ原初の語り手', '最初の呼び声', '「今度は、消える前に呼びます」', '失われた名を拾う側から、失わせない側になった。自分の名札には、自分の字で一つ書き足した。'],
  rose: ['不滅の緋鳳', '緋鳳・終わらぬ喝采', '「幕は下ろさない。踊りきるまで」', '一度舞い終えた演目を、振り付けから組み直した。客席の昔の自分は、もう立ち上がって拍手している。'],
  tetsu: ['銀河鉄道の覇者', '終点なき爆走拳', '「線路は、書けばどこまでも伸びる」', '地上の路線をすべて通し、空へ枕木を並べはじめた。汽笛は今も、大事な発車にだけ鳴らす。'],
  nagi: ['七海を釣る者', '七海一本釣り', '「じいちゃん、続きの話ができたよ」', '海の主と二度目の顔合わせをした。今度は釣り糸を垂らさず、隣で朝まで話しこんだ。'],
  piera: ['万雷の大座長', '千秋楽の大喝采', '「泣き顔のお客様、特等席へどうぞ」', '一座は版をまたいで巡業するようになった。幕が下りたあと、帰り道の分の手品を一つ残していく。'],
  hyoga: ['永久氷晶の巨匠', '千年氷の大伽藍', '「同じ城は二度彫らん」', '溶けた城を覚えている手で、溶けない一点を彫り込んだ。夏になると、そこだけを見に戻ってくる。'],
  lyle: ['天地図の砂帝', '地図なき果ての嵐', '「端まで行った。だから端を描き足す」', '自分の地図が一周した。余白に「次」とだけ書いて、絨毯をもう一度広げた。'],
  riko: ['全版を解く大探偵', '全章解決編', '「前の版の伏線、回収します」', '一度解いた事件を読み返し、見落としを三つ見つけた。報告書の最後には、会えた人の笑顔を描く。'],
  kanade: ['森羅の大楽聖', '天地大合唱', '「二度目の演奏は、もっと優しく」', '同じ譜面に、前は聞こえなかった小さな音を書き足した。敵の叫びにも、休符を用意している。'],
  hajime: ['万象を開く麒麟帝', '開闢の一駆け', '「何度始まっても、立ち会います」', '版の始まりを空から見届ける役になった。卵の殻のかけらは、今も枕元にある。'],
  natsuki: ['暁の大歌姫', '世界へ届け', '「声、前の版よりずっと遠くまで出るよ」', '忘れられた名前を呼び終え、次は忘れそうな人の名前を先に呼ぶ。麦茶は二人分持ってくる。'],
  poston: ['天空郵便の大城', '全版一斉配達', '「（鐘のような音。翼の切手が光った）」', '宛先の分からなかった最後の一通に、返事が来た。今は版と版の間も配達区域に入っている。'],
  pukari: ['天の川の揺りかご', '銀河の子守り', '「……おかえり、って、言える」', '星の海から道を照らす役になった。覚えた言葉は二つに増えた。'],
  aegis: ['暁光の守護城', '常夜明けの城壁', '「再起動。今度は、お茶の時間も守ります」', '見張りを交代できる仲間ができた。巡回記録に、はじめて「昼寝」と書いた。'],
  hisui: ['神弓の森羅王', '一射万象', '「迷いも一緒に、つがえます」', '一度極めた射を、基本から引き直した。的の向こうに、守った人たちの朝が見える。'],
  kotaro: ['日輪の神犬', '日輪の遠吠え', '「何周でも、お迎えに行きます！」', '町じゅうの帰り道に、版が変わっても迷わない匂いをつけた。しっぽは相変わらず正直だ。'],
  guren: ['冥府の大獄王', '帰り道の大門', '「また来たのか。……今度も通してやる」', '門の裏に、現世へ戻る近道を勝手に作った。しるこの空き缶が目印だ。'],
  mameru: ['天蓋の世界樹', '雲上の大枝', '「上の版の空も、晴れだよ」', '枝が次の版の空まで届いた。落とす葉には、あの子の知らない天気も書いてある。'],
  chloe: ['刻を綴じる大司書', '終架・全頁返却', '「返却期限は、次の版の最後の日です」', '貸し出し簿は、とうとう時間そのものの帳面になった。延滞した子には、赤い栞を一枚そっと挟んでおく。'],
  seira: ['暁を呼ぶ聖女', '夜明けの大癒剣', '「痛みの先に、朝を連れてきます」', '傷の手当てから、傷の跡の手当てまで広がった。剣の鞘には、救えた人の数だけ小さな結び目がある。'],
  yoru: ['星糸を紡ぐ夜の織り手', '星座大織り', '「今夜の運勢、書き換え済みです」', '占いを当てる側から、織り直す側になった。水晶を抱えるのをやめた手は、星の糸でいっぱいである。'],
  tome: ['薬草の森の大魔女', '常若の花薬', '「若返ったんじゃないよ。元気になっただけさ」', '飴玉と薬草の花で庭を一つ作った。縁側に来た子には、まず湯呑みを、それから薬を出す。'],
  ririka: ['紅蓮の戴冠者', '紅蓮・百炎の勅', '「見下ろしてるんじゃないの。見守ってるの」', '家出の理由はとうに忘れた。かんしゃくの炎は、いまは城の灯りを一つずつ点す火になっている。'],
  gaou: ['城塞そのものの大将軍', '不落・全城門開放', '「通行止めだ。……ただし、君以外はな」', '体が城壁になっても、赤い誘導灯だけは手放さない。旗が揺れるたび、迷った人が道を見つける。'],
  mitsuru: ['追憶を映す大映写師', '全記憶・大上映', '「はい、チーズ。最後の一枚です」', '撮った写真が膨らみ、一本の長い映画になった。上映のあと、客席の灯りを最初に点けるのは彼の役目だ。'],
  genji: ['盤上を統べる大名人', '大詰め・王手の詰み', '「まった、は無し。……いや、一回だけ待つ」', '将棋盤が大きくなりすぎて、駒の兵が住み着いた。勝ち負けより、指した後の茶を楽しんでいる。'],
  tatara: ['炎を鍛える大鍛冶', '炎鍛・万象の大槌', '「かんかんかん！ 今日はいい音がする！」', '鍛冶場は城ほどの大きさになった。それでも最後の仕上げは、娘のころと同じ小さな金槌で打つ。'],
  yuno: ['霊峰を背負う導き手', '霊峰・頂への引き上げ', '「手を出して。引き上げるから」', '登山の道が、いつしか誰かを引き上げる道になった。朱の命綱は、仲間の腰に回ったままだ。'],
  silue: ['百の影を従える座主', '百獣影絵・大行進', '「影は怖くない。見ててごらん」', '指で作った影が、空いっぱいの獣になった。眼鏡の奥の目は、影が笑うところだけをしっかり見ている。'],
  nefe: ['王墓に咲く包帯の女王', '包帯の柱・永遠の戒め', '「ぐるぐる……ほどけない。大丈夫」', '包帯は翼になり、柱になった。静かに目を閉じて立つだけで、墓所の迷い子は道を思い出す。'],
  tsumugi: ['朱糸の原初機織り', '朱金・原初の大織り', '「物語は、織り上げたあとも、ほどけず、続いていく」', '朱と金の糸を織り合わせた。巨大な織機が頁を織り出し、長い髪は糸の滝となって、物語の幕を広げる。'],
  suisei: ['朱尾の彗星騎士王', '朱彗・天穿ちの大流星', '「追いついた星は、今は、私の尾になった」', '槍の穂先が朱い彗星となった。幾重もの星の輪を背に、長い髪が尾となって、夜空にたなびく。'],
  ryuji: ['終焉を灯す紅蓮頁竜', '紅蓮・終頁の咆哮', '「最後の頁まで、燃やさずに読む」', '翼が四枚に増え、頁の縁を朱の炎が縁取った。炎は焼くためでなく、読み終えた頁を温めるために灯す。'],
  uta: ['万盤を巡らす大歌姫', '万盤・朱金の大合唱', '「針は落ちた。ここから先は、全員の拍子」', '周りを巡る音盤が、朱金の輪になった。聴いてくれた人の数だけ、輪は今も増えている。'],
  hakushi: ['原初の頁を継ぐ朱の主', '朱罫・最初の一行', '「ここに、最初の一行を書こう」', '白紙の翼に朱の罫が引かれ、金の文字が浮かびはじめた。まだ誰も読んだことのない物語が、そこから始まる。'],
  nuiba: ['世界を縫い合わす大仕立て屋', '朱金の縫い目・万象', '「縫えないものはない。時間なら、あげる」', '朱と金の光糸で、ほどけた世界を一針ずつ繕う。糸の先には、縫い針の槍が静かに浮かぶ。'],
  karei: ['色硝子を統べる万華鏡の女王', '朱硝子・三重の円環', '「世界は、回すたびに、もっときれいになる」', '円環が三重に回り、外套は色ガラスの窓になった。朱の花が開くたび、新しい模様が一つ生まれる。'],
  sorakake: ['朱の星座を駆る天馬の騎士王', '朱星・流星穿ち', '「星座が、道を教えてくれる」', '天馬の翼が朱と金の星の羽根に変わった。槍は流星の光となり、夜空に新しい星座を描いていく。'],
  mikaera: ['朱き十二翼の戦大天使', '朱焔・十二翼の大断罪', '「剣は、守る者の前でだけ、朱く燃える」', '光の剣に、朱い炎を宿した。翼は十二枚。いちばん後ろの一枚は、今も見習いの頃の白のままである。'],
  rasuti: ['朱の薔薇窓に舞う硝子姫', '朱薔薇・硝子の大舞踏', '「靴が割れても、拍手は鳴りやまない」', '舞台が薔薇窓になり、裳裾に朱い糸が編まれた。高く蹴り上げた足の先で、割れた靴がもう一度きらめく。'],
  utsutsu: ['朱き暁を迎える夢の女神', '暁砂・夜明けの大子守', '「夜は明けるものよ。安心して、目を開けて」', '夜空の髪に、朱い暁が差した。夢の砂は砂時計となり、眠る者を、やさしく朝へ送り出す。'],
  shimei: ['朱名札を舞わす真名の騎士', '朱札・真名の大斬り', '「名を呼ぶ。それが、いちばん強い斬り方だ」', '割れた面から、朱い名札が無数に舞った。呼ばれた名は、もう二度と黒く塗られない。'],
  fudehime: ['万巻を踊らす朱の大書家', '朱墨・万巻の大一筆', '「書けないものは、まだ読まれていないだけ」', '筆の穂先が朱に染まり、広げた巻物は部屋の端まで届いた。最初の一字は、今も袖の裏に隠している。'],
  namakura: ['朱月を斬る無銘の剣豪', '朱月・無銘大断ち', '「錆は落ちた。斬るのは、迷いだけでいい」', '背に朱い月を負い、抜いた刃は光ごと研ぎ澄まされた。名のない一振りが、いまは誰より名を呼ばれている。'],
  mizore: ['朱の氷柱を纏う白頁の大蛇', '朱氷・氷河の大巻き', '「冷たいのは、守っているだけだよ」', '氷の鱗に朱の結晶が咲き、とぐろはひと回り深くなった。凍えた子はみな、この輪の中で眠る。'],
  tojime: ['朱の大書庫を抱く綴じ手', '朱綴じ・万冊の結界', '「閉じるのは、守りたい頁があるから」', '朱の背表紙が棚をなし、小さな体の後ろに書庫が建った。閉じた表紙の内側で、頁はいつも温かい。'],
  tsukimi: ['朱き満月を仰ぐ宵の大術師', '朱月・宵闇の大祈り', '「お月さま、今夜は少し紅いですね」', '杖の先に紅い月が昇り、長い髪が星の粉をこぼした。団子の数は変わらないが、願いはずいぶん増えた。'],
  hanami: ['朱の万朶を咲かす花の大神', '朱花・万朶の大恵み', '「散るのも咲くのも、同じ花のことです」', '両の袖を広げると、足もとから花が咲きのぼった。散った花びらは、一枚も無駄にしないと決めている。'],
};
D.IMAGES = D.IMAGES.concat(['kusha', 'hirara', 'torori', 'hoshihami', 'kemutori', 'makuran', 'tsurara', 'honeraku', 'garaka', 'hiruru'].flatMap(id => [id + '_0', id + '_1', id + '_2', id + '_2b']));
D.IMAGES = D.IMAGES.concat(['mikazuki', 'sazanami', 'mizore', 'nuiba', 'mokuma', 'tsuriba', 'yurari', 'sasora', 'hibiki', 'burako', 'mushirin', 'saboro'].flatMap(id => [id + '_0', id + '_1', id + '_2', id + '_2b']), ['fudehime', 'tojime', 'berna', 'daiku'].flatMap(id => [id + '_0', id + '_1', id + '_2', id + '_2b']), ['fusen', 'pota', 'enikki', 'ami', 'yakitate'].flatMap(id => [id + '_0', id + '_1', id + '_2']));
D.IMAGES = D.IMAGES.concat(['uta', 'ryuji', 'minato', 'kasumi', 'poro', 'peta', 'mochi', 'warashi', 'dial', 'yado'].flatMap(id => [id + '_0', id + '_1', id + '_2']), ['uta_2b', 'ryuji_2b']);
D.IMAGES = D.IMAGES.concat(['mob1_6', 'mob1_7', 'mob2_6', 'mob2_7', 'mob3_6', 'mob3_7', 'mob4_6', 'mob4_7', 'mob5_6', 'mob5_7', 'mob6_6', 'mob6_7', 'mob7_6', 'mob7_7', 'mob8_6', 'mob8_7', 'mob9_6', 'mob9_7', 'mob10_6', 'mob10_7', 'mob11_6', 'mob11_7', 'mob12_6', 'mob12_7', 'mob13_6', 'mob13_7', 'mob14_6', 'mob14_7', 'mob15_6', 'mob15_7']);
D.IMAGES = D.IMAGES.concat(Object.keys(D.SHU).map(id => id + '_3'));
// ---- 祭りの暦（季節とは別枠。期間だけ現れる限定ボス。色違いの絵・専用の大技名・2段階） ----
// 周年の中心日（公開日）。前後5日が周年祭。公開日が決まったらここだけ直す
D.LAUNCH = { date: [2026, 12, 11], days: 14 }; // 配信日（2026-12-11 に決定）。配信記念は配信日から14日、周年は翌年から
D.ANNIV_DAY = [D.LAUNCH.date[1], D.LAUNCH.date[2]];
D.LAUNCH_LOGIN = [300, 300, 400, 400, 500, 500, 1500, 500, 500, 600, 600, 700, 700, 3000];
const annivEdge = k => { const d = new Date(2024, D.ANNIV_DAY[0] - 1, D.ANNIV_DAY[1] + k); return [d.getMonth() + 1, d.getDate()]; };
D.FESTS = [
  { id: 'anniv', mook: { name: '祝いのケーキ塔', attr: 'kin', race: 'kami', img: 'fm_anniv' }, ally: 'utage', name: '周年祭', label: '周年', start: annivEdge(-5), end: annivEdge(5), boss: { name: '祝いの大聖堂ケーキ', attr: 'kin', race: 'kami', img: 'fs_anniv', bg: 'tajigen', sig: 'fs_anniv', traits: ['hard', 'regen'] },
    intro: ['書庫の中央に、本を積んだ三段の大ケーキがそびえた。', '金の蝋燭の火が、読者を見つけて、ゆっくりと瞬いた。', 'これまでの頁を祝う、にぎやかな宴の始まりである。'], text: '一年の歩みを祝って現れた、本を積んだ金の大ケーキ。' },
  { id: 'xmas', mook: { name: '胡桃割りの兵隊', attr: 'sou', race: 'mazoku', img: 'fm_xmas' }, ally: 'kurumi', name: '聖夜の胡桃割り祭', label: 'クリスマス', start: [12, 20], end: [12, 26], boss: { name: '聖夜の胡桃割り大元帥', attr: 'sui', race: 'mazoku', img: 'fs_xmas', bg: 'hyoko', sig: 'fs_xmas', traits: ['fast', 'rage'] },
    intro: ['雪の降る書庫に、鈴の音が転がってきた。', '緑の軍服の大きな人形が、からくり仕掛けの顎を鳴らしている。', '割るのは胡桃か、それとも読者の頁か。'], text: '顎を鳴らして行進する、聖夜の胡桃割り人形の大将。' },
  { id: 'shogatsu', mook: { name: '福の大凧', attr: 'beni', race: 'kijin', img: 'fm_shogatsu' }, ally: 'hatsuyume', name: '初夢の大凧祭', label: '正月', start: [1, 1], end: [1, 7], boss: { name: '初夢の大凧龍', attr: 'beni', race: 'kijin', img: 'fs_shogatsu', bg: 'asa', sig: 'fs_shogatsu', traits: ['hard', 'thorn'] },
    intro: ['新しい年の朝、書庫の空に、大きな凧が揚がっていた。', '長い尾に、福の札と巻物が風にたなびいている。', '糸を握れば、よい夢が見られるという。ただし、凧に勝てれば。'], text: '福の札を長い尾に結んだ、新年の大凧。' },
  { id: 'valen', mook: { name: '恋文の白鳥', attr: 'shi', race: 'mamono', img: 'fm_valen' }, ally: 'koibumi', name: '甘い恋文祭', label: 'バレンタイン', start: [2, 10], end: [2, 16], boss: { name: '恋文の大白鳥', attr: 'shi', race: 'mamono', img: 'fs_valen', bg: 'sakuin', sig: 'fs_valen', traits: ['regen', 'veil'] },
    intro: ['書庫の水面に、甘い匂いのする白鳥が浮かんでいた。', '翼は、折りたたんだ恋文の束でできている。', '受け取るのか、受け取られるのか、それが問題である。'], text: '翼が恋文でできた、甘墨の大白鳥。' },
  { id: 'halloween', mook: { name: '仮装のお化け', attr: 'beni', race: 'mamono', img: 'fm_halloween' }, ally: 'kaburi', name: '仮装のお化け祭', label: 'ハロウィン', start: [10, 24], end: [10, 31], boss: { name: '仮装の大お化け王', attr: 'beni', race: 'mamono', img: 'fs_halloween', bg: 'makai', sig: 'fs_halloween', traits: ['fast', 'regen'] },
    intro: ['十月の終わり、頁たちが、おのおの仮装を始めた。', '白いシーツの大きなお化けが、帽子や飾りを山ほどかぶっている。', 'お菓子をくれなければ、頁を食べてしまうぞ。'], text: '帽子と飾りを山ほどかぶった、シーツの大お化け。' },
];
D.SIGS.fs_anniv = { name: '祝砲の紙吹雪', fx: 'moon', bgm: 'ura3', title: '祭りの限定ボス' };
D.SIGS.fs_xmas = { name: '雪鈴の大行進', fx: 'yuki', bgm: 'ura3', title: '祭りの限定ボス' };
D.SIGS.fs_shogatsu = { name: '福引きの大乱舞', fx: 'inaho', bgm: 'ura3', title: '祭りの限定ボス' };
D.SIGS.fs_valen = { name: '甘い大吹雪', fx: 'sakura', bgm: 'ura3', title: '祭りの限定ボス' };
D.SIGS.fs_halloween = { name: '仮装の大乱舞', fx: 'moth', bgm: 'ura3', title: '祭りの限定ボス' };
D.IMAGES = D.IMAGES.concat(D.FESTS.map(x => x.boss.img), D.FESTS.map(x => x.mook.img));
// ---- 極の頁（降臨ボスを、条件つきで、さらに強くして再び挑む。常設） ----
// ---- 限定ガチャ（期間だけ。限定の仲間は、このガチャでしか出ない。chars は絵が届いたら入れる） ----
D.GACHAS = [
  { id: 'anniv', name: '周年超祭', tier: 3, start: annivEdge(-5), end: annivEdge(5), r3: 0.10, pick: 0.75, ceil: 50, chars: ['tsumugi', 'sorakake', 'minamo'] },
  { id: 'newyear', name: '超・新春祭', tier: 3, start: [12, 27], end: [1, 7], r3: 0.09, pick: 0.65, ceil: 60, chars: ['suisei', 'karei', 'guruli'] },
  { id: 'xmas', name: '聖夜の限定召喚', tier: 2, start: [12, 20], end: [12, 26], r3: 0.06, pick: 0.5, ceil: 100, chars: ['orugo'] },
  { id: 'valen', name: '恋文の限定召喚', tier: 2, start: [2, 10], end: [2, 16], r3: 0.06, pick: 0.5, ceil: 100, chars: ['bonbo'] },
  { id: 'halloween', name: '仮装の限定召喚', tier: 2, start: [10, 24], end: [10, 31], r3: 0.06, pick: 0.5, ceil: 100, chars: ['houtai'] },
];
// ---- 降臨の難度（通常・激・極・絶）の限定報酬 ----
D.EMBLEMS = [
  { id: 'em_reader', ds: 0, name: '読者の刻印', atk: [0.04, 0.08, 0.14], hp: [0, 0, 0], text: '全員の攻撃が上がる' },
  { id: 'em_king', ds: 1, name: '綴じ目の刻印', atk: [0, 0, 0], hp: [0.06, 0.12, 0.2], text: '全員の体力が上がる' },
  { id: 'em_moon', ds: 2, name: '余白の月の刻印', atk: [0.03, 0.06, 0.1], hp: [0.03, 0.06, 0.1], text: '全員の攻撃と体力が上がる' },
];
D.DS_TITLES = [['読み返す者', '読み解く者', '読み尽くす者'], ['綴じ目を解く者', '綴じ目を破る者', '綴じ目の主'], ['月を欠く者', '月を割る者', '月を継ぐ者']];
D.XTREME = [
  { ds: 0, cond: 'three', name: '極・三人の頁', text: '出撃できるのは先頭の3人だけ。' },
  { ds: 1, cond: 'noheal', name: '極・無傷の頁', text: '回復がいっさい効かない。' },
  { ds: 2, cond: 'sand', name: '極・砂時計の頁', text: '制限時間は60秒。' },
];
// ---- はじめの七日（新しく始めた人の導入ミッション。数え方は実績と同じ） ----
D.INTRO = [
  [1, 'i1a', 'ステージを5まで読み進める', 'reach', 5, 200], [1, 'i1b', '召喚を3回する', 'pulls', 3, 300], [1, 'i1c', '仲間を5体そろえる', 'own', 5, 200],
  [2, 'i2a', 'ステージを15まで読み進める', 'reach', 15, 300], [2, 'i2b', '戦いに20回勝つ', 'wins', 20, 200], [2, 'i2c', '2日ログインする', 'login', 2, 200],
  [3, 'i3a', '最後の姿まで進化させる（1体）', 'final', 1, 400], [3, 'i3b', 'ステージを30まで読み進める', 'reach', 30, 300], [3, 'i3c', '仲間を10体そろえる', 'own', 10, 300],
  [4, 'i4a', 'ステージを50まで読み進める', 'reach', 50, 500], [4, 'i4b', '戦いに100回勝つ', 'wins', 100, 300], [4, 'i4c', '召喚を30回する', 'pulls', 30, 400],
  [5, 'i5a', 'ステージを70まで読み進める', 'reach', 70, 500], [5, 'i5b', '最後の姿まで進化させる（3体）', 'final', 3, 500], [5, 'i5c', '仲間を20体そろえる', 'own', 20, 400],
  [6, 'i6a', 'ステージを90まで読み進める', 'reach', 90, 600], [6, 'i6b', '★3の仲間を3体そろえる', 'star3', 3, 600], [6, 'i6c', '5日ログインする', 'login', 5, 300],
  [7, 'i7a', 'ステージを100まで読み進める', 'reach', 100, 800], [7, 'i7b', '最後の姿まで進化させる（5体）', 'final', 5, 600], [7, 'i7c', '7日ログインする', 'login', 7, 400],
];
D.INTRO_BONUS = { shiori: 5000, ink: 3000 };

// ---- 果てなき書庫 ----
// 10階ごとに条件が替わる（8種を順に）。k は敵の強さの調整（条件の重さを打ち消す）
// 進化で名前そのものが変わる魔物。[進化1, 進化2]。人や神・機人は「異名＋名前」（K.nameAt）
D.EVO_NAMES = {
  poston: ['ポストマン', 'キャッスルポスト'],
  harimaru: ['ハリボール', 'ハリマルス'],
  pukari: ['ぷかルナ', 'ぷかステラ'],
  penta: ['ペンタロウ', 'ペンタグラン'],
  moko: ['モコモコ', 'ユメモコス'],
  sasamaru: ['ササ拳', 'ササ仙'],
  mogu: ['モグドリ', 'モグガイア'],
  kamere: ['カメ蔵', 'カメレインボー'],
  maneki: ['マネ吉', '大判マネキ'],
  batton: ['バッティ', 'バット伯'],
  nui: ['ヌイパッチ', 'ヌイガーディ'],
  takosumi: ['タコ絵師', 'タコ画伯'],
  ruru: ['ルルハープ', 'ルルスパイラル'],
  mameru: ['マメツル', 'マメタワー'],
  horo: ['ホロかたり', 'ホロ千夜'],
  hanika: ['ハニーカ', 'ハニクイーン'],
  chuta: ['チュータロウ', 'チュータ棟梁'],
  gabu: ['ガブリン', 'ガブゴン'],
  shion: ['シオ舞', 'シオン神'],
  kanizo: ['カニ武者', 'カニ関守'],
  namakichi: ['ナマ茶吉', 'ナマ吉仙'],
  manmo: ['マンモン', 'マンモ戦象'],
  goma: ['ゴマ太夫', 'ゴマオーロラ'],
  oasi: ['オアシ旅', 'オアシス'],
  koro: ['コロリン', 'コロガン'],
  hatomaru: ['ハト剣丸', 'ハト疾将'],
  kogane: ['コガネ騎', 'ヒスイコガネ'],
  ruby: ['ルビーナ', 'ルビフェニ'],
  saisuke: ['サイ突助', 'サイ黒鉄'],
  haneto: ['ハネ蹴', '月ハネト'],
  jihan: ['カンジャグ', '滝のジハン'],
  chun: ['チュン斥候', 'チュン頭'],
  kinosuke: ['キノ薬師', 'キノ長'],
  ganta: ['ガン拳', 'ガンタイタン'],
  pump: ['パンプ蔓番', 'パンプ公'],
  nyoro: ['ニョロリン', 'ニョロチ'],
  swan: ['スワ舞', 'スワン王'],
  cube: ['キュー勝師', 'ダイキューブ'],
  stella: ['ステ忍', 'ステラリオ'],
  keshibo: ['ケシ拳士', 'ケシ番人'],
  orizuru: ['オリツバ', 'センオリヅル'],
  buta: ['ブー大工', 'ブー城主'],
  tipo: ['ティポット', 'ティポ会主'],
  miu: ['ミウ帆乗り', 'ミウルリ'],
  puku: ['プクファイ', 'プクスパイク'],
  baku: ['バクあわ', 'バクドリーム'],
  vanilla: ['バニラ騎士', 'バニラ女王'],
  okoji: ['オコ雪狩', 'オコジ大鼬'],
  meer: ['ミーア兵', 'ミーア大将'],
  dogu: ['ドグー祈師', 'ダイドグー'],
  hanko: ['ハン書記', 'ハンコ裁'],
  arai: ['アライ洗', '大アライ'],
  enpi: ['エン槍', 'エンピツ官'],
  kamono: ['カモ川番', 'ハジマリカモ'],
  wata: ['ワタ舞', 'ワタ精王'],
  kusha: ['クシャ番犬', 'ハクシャ聖獣'],
  hirara: ['ヒララ夜使', 'ヒラヒカリ'],
  torori: ['トロ水精', 'イズミトロリ'],
  hoshihami: ['ホシ繭騎士', 'ホシハミ光蝶'],
  kemutori: ['ケム歌鳥', 'アサギリ鳳'],
  makuran: ['マク番人', 'ヤスラギマクラ'],
  tsurara: ['ツラ滑空', 'キョクコウ鳳'],
  honeraku: ['ホネ隊守', 'オウゴン隊長'],
  garaka: ['ガラ薬蚊', 'ヒカリ薬師'],
  hiruru: ['ヒル虹染', 'ニジ聖蛭'],
  ryuji: ['リュウジ若竜', '頁喰い竜王'],
  poro: ['ポロ剣士', 'ケイトラ'],
  peta: ['ペタ使者', 'ペタ大蝶'],
  mochi: ['モチ守手', 'カガミモチ将'],
  yado: ['ヤド殻守', 'ヤド図書殻'],
  mikazuki: ['ミカ夜守', 'ツキ聖獣'],
  sazanami: ['サザ若魚', 'ソラ大鯨'],
  mizore: ['ミゾ氷将', 'コオリ守蛇'],
  nuiba: ['ヌイ仕立て', 'ヒカリ大ミシン'],
  mokuma: ['モク騎士', 'コガネ大木馬'],
  tsuriba: ['ツリ鎖手', 'ソラ起重機'],
  yurari: ['ユラ薬湯', 'イズミ湯'],
  sasora: ['サソ鋏士', 'キン大蠍'],
  hibiki: ['ヒビ合図', 'ニジ通信蜘蛛'],
  burako: ['ブラ蔓揺', 'ソラ大揺'],
  mushirin: ['ムシ蜜守', 'オウゴン林檎樹'],
  saboro: ['サボ花盾', 'ダイリン守'],
  yakitate: ['ヤキ騎士', 'ホカホカ大パン'],
  hanami: ['ハナ冷巫女', 'マンカイ花神'], tsukushi: ['ツク袋守', 'ハルツゲ大筆'], fuurin: ['フウ杖巫', 'リョウフウ神'], kingi: ['キン舞手', 'ヒレ姫君'],
  tsukimi: ['ツキ薄術', 'マンゲツ術師'], kurio: ['クリ棘守', 'ミノリ大盾'], yukiha: ['ユキ番人', 'ハクヨウ守'], kotatsu: ['コタ布癒', 'オオコタツ主'],
  pota: ['ポタ瓶癒', 'イズミの主'],
  koori: ['コオリ氷牙', 'ヒョウコ守'],
  zeppan: ['ゼッ活突鳥', 'ゼッパン大鳥'],
  dacho: ['ダチョ羽守', 'サバク大駝鳥'],
  botsu: ['ボツ噛綴', 'オオ綴怪物'],
  nurie: ['ヌリ壁匠', 'クロヌリ守'],
  hakushi: ['ハク頁癒', 'サイショ頁主'],
  keisen: ['ケイ縞馬', 'ケイセン大縞'],
  buriza: ['ブリ鎌子', 'フブキ魔姫'],
  goyaku: ['ゴヤ直訳', 'サバク大翻訳師'],
  shimei: ['シメ面剣', 'ナ取戻騎士'],
  pensaki: ['ペン剣少女', 'ペン剣士'],
  rejimaru: ['レジ会計役', 'レジ大将'],
  hakka: ['ハッカ薬師', 'ハッカ調剤長'],
  touma: ['トーマ班長', 'ツウガク勇者'],
  kodama: ['コダマ苗守', 'コダマ古木守'],
  kasane: ['カサネ二本', 'センガサ主'],
  inari: ['ウチワ修験', '大天狗継'],
  tsunomaru: ['カマ悪童', 'カマ死神'],
  inta: ['ナベ盾番', 'ダイキュウ食長'],
  beruze: ['ベル指揮', 'ベルゼ大指揮'],
  hanemaru: ['ハネ撫手', 'ハネ智天使'],
  tenbin: ['錫杖地蔵', '六地蔵長'],
  mikaera: ['ミカ戦天', 'ミカエラ長'],
  hoshimi: ['ホシ観測', 'ホシヨミ'],
  zureko: ['ズレ鏡盾', 'スキマ番'],
  jigen: ['ジゲン旅人', 'ジゲン勇者'],
  wasure: ['ワス返人', 'ワスレ管理人'],
  uragae: ['ウラ盾亀', 'ウラ世界亀'],
  shirogane: ['シロ庇騎', 'ハクシ守騎'],
  kobito: ['コビ靴匠', 'ヨアケ靴匠'],
  michishirube: ['ミチ案内', 'カエリ導手'],
  rasuti: ['ラス舞手', 'ガラス姫'],
  nejimaki: ['ホカ給仕', 'ホカ炊長'],
  boira: ['基板職人', '大溶接匠'],
  daina: ['ダイ汽笛', 'ダイ機関車'],
  fuda: ['フダ導魚', 'サクイン群長'],
  hotate: ['ホタ盾貝', 'ホタテ大貝'],
  iroha: ['イロ導術', 'イロハ大術師'],
  mofu: ['モフ包手', 'ユメ大毛布'],
  yumekai: ['モグ治療', '大灸名医'],
  utsutsu: ['ウツ眠神', 'ウツツ大女神'],
};
D.EVO_NAMES.tonari = ['トナ橇引', 'ビャクヤ配獣'];
D.EVO_NAMES.koibumi = ['コイ手紙', 'コイブミ白鳥'];
D.EVO_NAMES.kaburi = ['カブリ帽子', 'カブリ王'];
D.EVO_NAMES.minamo = ['ミナモ浅瀬', 'ミナモ歌姫'];
// 敵の姿を持つ仲間（改訂版の召喚「誤植の版」で出やすい）
// 属性の召喚が開く曜日（0=日…6=土）。土曜は全属性、日曜は特別な召喚
D.WEEK = { 1: 'shi', 2: 'beni', 3: 'sou', 4: 'sui', 5: 'kin' };
D.DAYS = ['日', '月', '火', '水', '木', '金', '土'];
// 日替わり・週替わりの頼まれごと（key：数え方。wins/pulls/taps/wd は通算の数との差で見る）
D.DQ = [
  { id: 'd_w5', name: '戦いに5回勝つ', key: 'wins', goal: 5, shiori: 100 },
  { id: 'd_w15', name: '戦いに15回勝つ', key: 'wins', goal: 15, shiori: 200 },
  { id: 'd_p1', name: '召喚を1回する', key: 'pulls', goal: 1, shiori: 150 },
  { id: 'd_t100', name: '町をタップ100回', key: 'taps', goal: 100, shiori: 100 },
  { id: 'd_t300', name: '町をタップ300回', key: 'taps', goal: 300, shiori: 200 },
  { id: 'd_wd1', name: '曜日の頁に1回挑む', key: 'wd', goal: 1, shiori: 150 },
];
D.DQ_WEEK = [
  { id: 'w_w50', name: '戦いに50回勝つ', key: 'wins', goal: 50, shiori: 600 },
  { id: 'w_p10', name: '召喚を10回する', key: 'pulls', goal: 10, shiori: 800 },
  { id: 'w_wd9', name: '曜日の頁に9回挑む', key: 'wd', goal: 9, shiori: 800 },
];
D.DQ_ALL = 300; // 今日の3つをすべて受け取ったときの追加
// 実績：[id, 名前, 種類, 目標, 栞の報酬]。種類は core.js の K.achHave が数える
D.ACH = [
  ['ev1', '週替わりイベントに初勝利', 'ev', 1, 200], ['ss1', '季節イベントに初勝利', 'ss', 1, 300], ['ss10', '季節イベントに10回勝つ', 'ss', 10, 800], ['ev10', '週替わりイベントに10回勝つ', 'ev', 10, 600], ['ev40', '週替わりイベントに40回勝つ', 'ev', 40, 2000],
  ['own10', '仲間を10体そろえる', 'own', 10, 300], ['own30', '仲間を30体そろえる', 'own', 30, 500], ['own60', '仲間を60体そろえる', 'own', 60, 800],
  ['own100', '仲間を100体そろえる', 'own', 100, 1500], ['own151', '図鑑をすべて埋める（蒐集家）', 'own', D.CHARS.length, 10000],
  ['s3a', '★3の仲間を5体そろえる', 'star3', 5, 500], ['s3b', '★3の仲間を15体そろえる', 'star3', 15, 1000], ['s3c', '★3の仲間を27体そろえる', 'star3', 27, 3000],
  ['fin1', '最後の姿まで進化させる（1体）', 'final', 1, 300], ['fin10', '最後の姿まで進化させる（10体）', 'final', 10, 800], ['fin40', '最後の姿まで進化させる（40体）', 'final', 40, 2000],
  ['st10', 'ステージを10まで読み進める', 'reach', 10, 200], ['st50', 'ステージを50まで読み進める', 'reach', 50, 500], ['st100', 'ステージを100まで読み進める', 'reach', 100, 800], ['st150', '全150ステージを読み終える', 'reach', 150, 2000],
  ['rev1', '第2版を始める', 'rev', 1, 1000], ['rev2', '第3版を始める', 'rev', 2, 2000],
  ['pl10', '召喚を10回する', 'pulls', 10, 200], ['pl100', '召喚を100回する', 'pulls', 100, 600], ['pl500', '召喚を500回する', 'pulls', 500, 1500],
  ['win50', '戦いに50回勝つ', 'wins', 50, 200], ['win300', '戦いに300回勝つ', 'wins', 300, 600], ['win2000', '戦いに2000回勝つ', 'wins', 2000, 2000],
  ['hid1', '裏の頁のボスを倒す（1体）', 'hidden', 1, 500], ['hid5', '裏の頁のボスを倒す（5体）', 'hidden', 5, 1000], ['hid9', '裏の頁のボスをすべて倒す', 'hidden', 9, 3000],
  ['tw10', '果てなき書庫を10階まで', 'tower', 10, 400], ['tw50', '果てなき書庫を50階まで', 'tower', 50, 1000], ['tw100', '果てなき書庫を100階まで', 'tower', 100, 2500],
  ['sfu', '「冬を越えた者」白頁の雪守を倒す', 'sfuyu', 1, 300], ['sha', '「春を迎えた者」花冷えの主を倒す', 'sharu', 1, 300], ['sna', '「夏を流した者」墨流しの大海月を倒す', 'snatsu', 1, 300], ['sak', '「秋を実らせた者」実りの案山子を倒す', 'saki', 1, 300],
  ['sall', '四季をめぐる（4つの季節すべてで勝つ）', 'sall', 4, 1500], ['syr1', '年版の限定ボスを倒す', 'syr', 1, 1000], ['syr4', '四季の年版をすべて倒す', 'syr', 4, 4000], ['sy2', '二年続けて季節イベントで勝つ', 'syears', 2, 2000],
  ['fes1', '祭りの限定ボスに勝つ', 'fes', 1, 500], ['fes3', '三つの祭りで勝つ', 'fes', 3, 1500], ['fes5', '五つの祭りすべてで勝つ', 'fes', 5, 4000], ['fesbig', '祭りの「大祭」を倒す', 'fesbig', 1, 1000],
  ['xt1', '極の頁を1つ制覇する', 'xt', 1, 1500], ['xt3', '極の頁をすべて制覇する', 'xt', 3, 5000],
  ['lg7', '7日ログインする', 'login', 7, 300], ['lg30', '30日ログインする', 'login', 30, 1000], ['lg100', '100日ログインする', 'login', 100, 3000],
  ['shu1', '朱入れをはじめて行う', 'shu', 1, 400], ['shu10', '10人に朱入れをする', 'shu', 10, 1500], ['shu30', '30人に朱入れをする', 'shu', 30, 4000],
  ['aw10', '覚醒を合計10段にする', 'aw', 10, 800], ['aw50', '覚醒を合計50段にする', 'aw', 50, 3000],
  ['lb30', '限界突破を合計30段にする', 'lbs', 30, 1000], ['lb150', '限界突破を合計150段にする', 'lbs', 150, 4000],
  ['ch10', '魔装の種類を10集める', 'charm', 10, 800], ['ch30', '魔装の種類を30集める', 'charm', 30, 2500],
  ['ds1', '降臨を1体倒す', 'dsn', 1, 600], ['ds3', '降臨を3体すべて倒す', 'dsn', 3, 3000],
  ['rk5', '読者ランクが「5」に届く', 'rank', 5, 1500],
];
// 更新情報（新しい順）。公開のたびに先頭へ足す
// 週替わり・祭りの敵の強さの補正（手調整）。連筆と友情スキルで一体のボス戦が厳しくなったぶん、60ステージ以降を2割やわらげた
D.EV_SCALE = { 1: 1, 30: 1, 60: 0.8, 150: 0.8 };
D.NOTES = [
  ['1.1.3', '12/18', ['新しい仲間：カラリ（★2）・シシ丸（★2）・フワリ（★3）・ヒレン（★3）が、ふつうの召喚に加わりました（特性は「朝露」「怪力」「高度」「滝のぼり」）','強い新ステージ「鏡写しの頁」：敵があなたの編成5人を写した姿で出ます。序・破・急の3段、初めて越えると栞・朱入れ墨・称号。100ステージまで読むと、メニューの「頁」に開きます','★3の姿を、人物帳からいつでも入れ替えられるようになりました（1日1回は無料）。進化前には、2つの姿を並べて比べる画面が出ます','月例の仕組みを追加しました。毎月13〜15日はインクと紙が1.5倍の「月例ミニ祭」、13〜19日はその月の限定仲間の「月例召喚」。最初は1月13日（トリハ）','★3の新しい特性19個の戦い方を入れました（これから加わる仲間用）','不具合の修正：更新前に裏の頁・降臨の最上段を倒していて、仲間や化身がまだいない場合は、もう一度倒すと加わります']],
  ['1.1.2.2', '12/16', ['限定の強さを「周年 ＞ 新春 ＞ 祭り」の順に整えました。周年・新春の限定はティア表のSに入る強さです。祭りのオルゴ・ホウタイは少し控えめになりました']],
  ['1.1.2.1', '12/16', ['限定の仲間を強くしました。周年（ツムギ・ソラカケ・ミナモ）、新春（スイセイ・カレイ・グルリ）、祭り（ホウタイ・ボンボ）の限定が、ティア表のSに入る強さです','Wikiの画像のずれを直しました']],
  ['1.1.2', '12/16', ['設定の「バックアップ」が、圧縮したコードと、ファイル保存（.skbak）に対応しました。「復元」でファイルを選んで戻せます（古いコードも読めます）','裏の頁のボスを初めて倒すと、そのボスの仲間版（★3、全9人）が加わります','降臨の化身と裏の頁の仲間は、「かけら」がたまると自動で限界突破します','季節の交換所で、持っている仲間を重ねて限界突破できるようになりました','再戦の報酬を、段が高いほど増やしました（季節の栞・降臨のお守り）','土日の曜日の頁は、属性ごとに最初の1回が1.5倍、2回目以降が1.2倍になりました','週末ボーナスなどの案内を追加しました','読者ランクの報酬を約3倍にしました。5の倍数で朱入れ墨、10の倍数で交換ポイントも届きます（上がっていた分の差額も届きます）。戦いの経験も約1.5倍です','新しい「控えの頁」：仲間のレベル・必殺・覚醒が上限に揃う頁です。育てた控えが活躍できます','交換所に、仲間のかけらと朱入れ墨の交換を追加しました','最上位の難度「NIGHTMARE」を追加しました（VERY HARDで読み終えたステージに挑めます）']],
  ['1.1.1', '12/15', ['友情スキルを「添え書き」に改名しました','前の2枠に置いた攻撃役は、攻撃が速く強くなります（そのぶん敵に狙われます）','必殺技にもレベルを表示し、進化・覚醒・朱入れで上限が上がるようにしました','編成の欄を押すと編成画面へ行けます','並べ替えの向き（大きい順・小さい順）を直し、絞り込みを他の画面へ行っても覚えるようにしました','「相性と組み合わせ」などから戻ると、元の画面に戻ります','季節の交換所と頼まれごとの仲間にも、入手の演出を付けました','勝ったあとの自動で次へは5秒になり、設定でも切り替えられます','幕間を初めて読むと、しおり100がもらえます','章の画面のボスを黒い影にしました']],
  ['1.1.0', '12/15', ['新しい仲間10人（★2が6人、★3が4人）','第16章「栞の天空回廊」（150を読み終えたら）','降臨の4体目「索引の大樹」（絶の初回クリアで化身ネノコが仲間に）','週替わりイベントが8種に','限界突破が10段まで','朱入れできる仲間が6人増えた']],
  ['1.0.0.17', '12/13', ['仲間・敵の絵の切り抜きを直しました。縁に残っていた白いふちを消し、白い体の一部が抜けていた絵（ハト丸・ハッカ・キンギ・カサネ・ホータイ・ミコトなど）を元に戻しました。']],
  ['1.0.0.16', '12/13', ['限定の仲間の指名交換を、しおりではなく交換ポイントで払うようにしました。期間内は約1万pt、期間外は3倍です。召喚の仲間との交換でも、限定の仲間は約1万ptになりました。']],
  ['1.0.0.14', '12/13', ['交換ポイントは、無料の召喚では貯まらないようにしました。限定の仲間の必要ポイントを、少しだけ上げました。']],
  ['1.0.0.13', '12/13', ['召喚するたびに「交換ポイント」が貯まるようにしました（10回で約100pt）。交換所の「ポイントで交換」で、開いている召喚に含まれる仲間と交換できます。持っている仲間は限界突破にも使え、インクや紙にも替えられます。']],
  ['1.0.0.12', '12/13', ['召喚に「提供割合」を足しました。仲間ごとの確率が見られ、限定の召喚では限定の仲間が一番上に出ます。限定の召喚のタブも金色で目立たせました。']],
  ['1.0.0.11', '12/13', ['戦力の目安に「あと戦力＋◯」の安全圏ゲージを足しました。負けたときは理由のヒントも出ます。','勝ったあと、次のステージの目安が出て、すぐ「育成する」へ行けます。','図鑑に「限定」「報酬専用」の印、人物帳に入手経路を足しました。','ホームに「次の催し」の予告、設定に文字サイズ（標準・大）を足しました。','召喚に「交換所」を足しました。ポイントで、限定の仲間を指名して迎えられます。']],
  ['1.0.0.10', '12/11', ['「仲間」と図鑑の画面に、名前で探す検索欄を足しました（ひらがなでも探せます）。']],
  ['1.0.0.9', '12/11', ['10連の最後の1枚が虹のとき、めくっても中身は伏せたまま、大登場で初めて姿が見えるようにしました。']],
  ['1.0.0.8', '12/11', ['召喚が近づくと、天井の光が強くなります。あと10回以内で本が虹色に光ります。','限定の召喚では、ピックアップの影が本の後ろに映ります。','属性召喚の日は、本が属性の色の光に包まれます。','同じ召喚で絆の組み合わせがそろうと、特別な登場の演出が入ります。','初めて出会った★3は、ひとこと話しかけます。','10連の最後の1枚は、色が分からない札をゆっくり引いてめくります。']],
  ['1.0.0.7', '12/11', ['召喚の結果から「もう一度」を押すと、本の画面からはじまるようにしました。','召喚で★3の札がめくられる前に、色が虹へ昇格することがあります（出やすさは変わりません）。']],
  ['1.0.0.6', '12/11', ['★3の攻撃役の必殺が少し強くなりました。','必殺「蘇生」の復活時の体力と回復量を少し調整しました。']],
  ['1.0.0', '12/11', ['配信開始！　セカイ改稿録へようこそ。','ホームの「次の目標」から、いまやることが分かります。','不具合や気づいたことは、設定の「不具合メモ」から教えてください。']],
];
// 召喚の通常の枠には出ない仲間：頼まれごとの報酬だけ／日曜の特別な召喚だけ
D.QUEST_ONLY = ['fudehime', 'tojime', 'fusen', 'pota', 'ami'];
// 分岐の絵を持たない★3（追加仲間は最終進化がひとつだけ）
D.NO_BRANCH = ['mikaera', 'rasuti', 'utsutsu', 'shimei', 'hakushi', 'namakura', 'tsumugi', 'sorakake', 'minamo', 'suisei', 'karei', 'guruli', 'orugo', 'bonbo', 'houtai', 'yomite', 'tsuzuri', 'tsukima'];
D.SEASON_ONLY = ['hanami', 'tsukushi', 'fuurin', 'kingi', 'tsukimi', 'kurio', 'yukiha', 'kotatsu', 'tonari', 'hina', 'himari', 'akane'];
// 限定の仲間の強さ（周年・新春は特に強い）
D.BOOST = { tsumugi: 2.1, sorakake: 2.2, minamo: 1.8, suisei: 1.75, karei: 1.6, guruli: 2.0, orugo: 0.9, bonbo: 1.3, houtai: 1.05, yomite: 1.25, tsuzuri: 1.25, tsukima: 1.25 };
D.FEST_ONLY = ['yomite', 'tsuzuri', 'tsukima', 'utage', 'kurumi', 'hatsuyume', 'koibumi', 'kaburi'];
D.SUN_ONLY = ['berna', 'daiku', 'enikki', 'yakitate'];
D.TYPO = ['kusha', 'hirara', 'torori', 'hoshihami', 'kemutori', 'makuran', 'tsurara', 'honeraku', 'garaka', 'hiruru', 'mikazuki', 'sazanami', 'mizore', 'nuiba', 'mokuma', 'tsuriba', 'yurari', 'sasora', 'hibiki', 'burako', 'mushirin', 'saboro'];
// 魔物の分岐Bの名前
D.EVO_B = {mikazuki: '嗤う三日月', sazanami: '透き骨の大魚', mizore: '氷中の長蛇', nuiba: '縫い刃の蟷螂', mokuma: '外れ木馬', tsuriba: '逆さの起重機', yurari: '手招く湯船', sasora: '石甲の大蠍', hibiki: '割れ画面の大蜘蛛', burako: '歩く大ブランコ', mushirin: '虫食いの大林檎', saboro: '目玉の大仙人掌', kusha: '紙屑の大魔狼', hirara: '文字撒く大蛾', torori: '墨海のトロリ', hoshihami: '夜蝶ホシハミ', kemutori: '黒煙ケムトリ', makuran: '寝具巨兵マクラン', tsurara: '吹雪ツララ', honeraku: '骨隊長ホネラク', garaka: '墨薬師ガラカ', hiruru: '色喰いの王', ryuji: '栞守リュウジ'};
// ---- 仲間の特性 ----
// [名前, 説明]。★3は1人1つの専用、★1・★2は役割ごとの特性を順に割り当てる
D.CTRAITS = {
  brave: ['勇気', '倒れた仲間が1人いるごとに攻撃+25%'], rain: ['雨降らし', '味方全体の体力が毎秒1%回復する'], cloud: ['眠り雲', '敵全体の動きが15%遅くなる'],
  fortune: ['福招き', '味方全体のクリティカル率+10%、勝利報酬+20%'], boot: ['起動', '開幕から必殺がたまっている'], lone: ['夜の王', '敵が少ないほど攻撃が上がる（1体で+50%）'],
  name: ['名呼び', '倒れても一度だけ体力半分で立ち上がる'], dance: ['緋の舞', '攻撃が35%で2回になる'], depart: ['発車', '味方全体の行動が10%速くなる'],
  big: ['大物釣り', 'ボスへの傷+50%'], jest: ['道化', '味方全体が敵の攻撃を15%かわす'], frost: ['凍結', '攻撃した敵の動きが少し止まる'],
  mirage: ['蜃気楼', '自分は敵の攻撃を25%かわす'], deduce: ['推理', 'クリティカル率+25%、有利な相手への傷+20%'], conduct: ['指揮', '味方全体の必殺のたまりが20%速くなる'],
  holy: ['瑞獣', '味方全体の攻撃が+10%'],
  first: ['一の太刀', '体力が満タンの敵への傷+35%'], page: ['白紙の加護', '味方全体の受ける傷-8%'],
  swarm: ['小物ぎらい', '敵が3体以上いると攻撃+30%'], boss: ['大物ぎらい', 'ボスへの傷+35%'], last: ['背水', '体力が半分を切ると攻撃+40%'], chain: ['連撃', '攻撃が20%で2回になる'],
  keen: ['鋭い目', 'クリティカル率+15%'], weak: ['弱点つき', '有利な属性への傷+25%'], hunt: ['とどめ狙い', 'いちばん弱った敵を狙う'],
  pierce: ['貫く', '「覆われる」敵にも通常攻撃が通る'], cut: ['傷口', '攻撃した敵は「治る」性質を失う'], nothorn: ['とげ知らず', '「痛い」敵の反撃を受けない'],
  guard: ['かばう', '前衛にいると受ける傷-15%'], calm: ['なだめ上手', '「怒る」敵の強化が半分になる'], revive: ['しぶとい', '倒れても一度だけ体力3割で立ち上がる'],
  drain: ['吸い取り', '与えた傷の5%を回復する'], healup: ['手当て上手', '回復量+30%'], opener: ['先手', '開幕の必殺ゲージ+40%'], rich: ['拾い上手', '勝利のインクと紙+10%'], tune: ['気配り', '味方全体の必殺のたまりが10%速くなる'],
};
Object.assign(D.CTRAITS, {
  spurt: ['追い込み', '戦いが30秒を過ぎると攻撃+30%'], rush: ['先手必勝', '戦い始めの10秒は攻撃+25%'], vigor: ['万全', '体力が8割以上のあいだ攻撃+20%'],
  solo: ['少数精鋭', '味方が2人以下になると攻撃+30%'], dew: ['朝露', '味方全体の体力が毎秒0.4%回復する'], glutton: ['腹ごしらえ', '敵を倒すと体力が1割回復する'],
  echo: ['余韻', '必殺の威力+20%'], swift: ['俊足', '自分の行動が12%速くなる'], tough: ['頑丈', '自分の体力+15%'], might: ['怪力', '自分の攻撃+15%'],
  thorny: ['逆棘', '攻撃してきた敵に少し傷を返す'], splash: ['波及', '通常攻撃が別の敵にも3割届く'], lucky: ['幸運', '自分のクリティカル率+20%'],
  daze: ['眩惑', '攻撃が15%で敵の動きを止める'], charger: ['蓄電', '自分の必殺のたまりが30%速くなる'], cheer: ['声援', '味方全体の攻撃が+6%'],
  taunt: ['挑発', '敵に狙われやすい。受ける傷-20%'], critx: ['会心の極み', 'クリティカルの傷が大きい（2.5倍→3.2倍）'], tide: ['潮目', '時間がたつほど攻撃が上がる（最大+30%）'],
  grit: ['不屈', '倒れる傷を一度だけ耐え、体力2割で立つ'],
});
(() => {
  const own = { hiruru: 'vigor', uta: 'cheer', ryuji: 'spurt', shimei: 'first', hakushi: 'page', namakura: 'critx', tsumugi: 'echo', sorakake: 'rush', minamo: 'dew', suisei: 'charger', karei: 'daze', guruli: 'thorny', orugo: 'tide', bonbo: 'splash', houtai: 'grit', yomite: 'keen', tsuzuri: 'taunt', tsukima: 'lucky', mikaera: 'swarm', rasuti: 'hunt', utsutsu: 'drain', hanami: 'healup', fuurin: 'rich', tsukimi: 'nothorn', yukiha: 'last', leo: 'brave', mikazuki: 'calm', sazanami: 'weak', mizore: 'guard', nuiba: 'chain', fudehime: 'pierce', tojime: 'revive', berna: 'tune', daiku: 'boss', mio: 'rain', moko: 'cloud', fuku: 'fortune', zero: 'boot', noir: 'lone', kotoha: 'name', rose: 'dance', tetsu: 'depart', nagi: 'big', piera: 'jest', hyoga: 'frost', lyle: 'mirage', riko: 'deduce', kanade: 'conduct', hajime: 'holy' };
  const pool = {
    atk: ['swarm', 'boss', 'last', 'chain', 'keen', 'weak', 'hunt', 'pierce', 'cut', 'nothorn', 'spurt', 'rush', 'vigor', 'glutton', 'echo', 'might', 'splash', 'lucky', 'daze', 'critx', 'tide', 'solo', 'swift', 'charger'],
    def: ['guard', 'calm', 'revive', 'drain', 'guard', 'nothorn', 'taunt', 'tough', 'thorny', 'grit', 'dew', 'taunt', 'tough', 'grit'],
    heal: ['healup', 'revive', 'drain', 'healup', 'calm', 'dew', 'grit', 'cheer', 'tough', 'echo', 'charger', 'dew'],
    sup: ['opener', 'rich', 'tune', 'calm', 'pierce', 'opener', 'cut', 'cheer', 'swift', 'echo', 'charger', 'daze', 'cheer', 'rush', 'lucky', 'tide'],
  };
  const idx = {}; D.CTRAIT = {};
  D.CHARS.forEach(c => { if (own[c.id]) return void (D.CTRAIT[c.id] = own[c.id]); const p = pool[c.role], k = idx[c.role] = (idx[c.role] || 0) + 1; D.CTRAIT[c.id] = p[(k - 1) % p.length]; });
})();
D.TOWER_CONDS = [
  { id: 'none', name: '静かな棚', text: '条件はありません', k: 1 },
  { id: 'norw', name: '禁じられた改稿', text: '改稿が使えない', k: 0.62 },
  { id: 'noheal', name: '司書の沈黙', text: '回復がまったく効かない', k: 0.6 },
  { id: 'three', name: '三冊まで', text: '編成の左から3体だけが出撃する', k: 0.58 },
  { id: 'color', name: '色の偏り', text: 'の仲間は攻撃と体力が2倍、ほかは6割', k: 0.95 },
  { id: 'heavy', name: '重い頁', text: '必殺ゲージのたまりが半分', k: 0.58 },
  { id: 'sand', name: '落ちる砂', text: '制限時間が45秒', k: 0.83 },
  { id: 'reverse', name: '逆さの索引', text: '属性の得意と苦手が入れ替わる', k: 0.77 },
];
D.TOWER_TITLES = [[10, '司書見習い'], [30, '書庫番'], [50, '禁書の閲覧者'], [100, '蔵書卿'], [200, '果てを読む者']];
// 図鑑のおすすめ配置：★の高い順に、4列の格子で属性・種族・役割がなるべく隣と被らないように並べる（追加順ではない）
D.ZUKAN_ORDER = (() => {
  const out = [], rest = {};
  D.CHARS.forEach(c => (rest[c.rarity] = rest[c.rarity] || []).push(c));
  [3, 2, 1].forEach(r => {
    const pool = (rest[r] || []).slice(), cnt = {}; pool.forEach(c => cnt[c.attr] = (cnt[c.attr] || 0) + 1);
    while (pool.length) {
      const i = out.length; let best = -1, bs = 1e9;
      pool.forEach((c, k) => {
        let sc = 0;
        [1, 2, 3, 4].forEach(d => { const o = out[i - d]; if (!o) return; const w = d === 4 ? 1.6 : 1 / d + 0.4; if (o.attr === c.attr) sc += 6 * w; if (o.race === c.race) sc += 3 * w; if (o.role === c.role) sc += 1.5 * w; });
        sc -= cnt[c.attr] * 0.35; sc += k * 0.001;
        if (sc < bs) { bs = sc; best = k; }
      });
      const c = pool.splice(best, 1)[0]; cnt[c.attr]--; out.push(c);
    }
  });
  return out.map(c => c.id);
})();
D.charById = id => D.CHARS.find(c => c.id === id);
g.D = D;
if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);

// ---- 撃破の一幕（祭り・年版・降臨の絶を、初めて倒したときに語られる。「名前「…」」の行は話している仲間が立ち絵で出る） ----
D.OUTRO = {
  fest: {
    anniv: ['ケーキの塔が、ほろりと崩れ、金の紙吹雪になった。', 'ウタゲ「ぱちぱち！ ……一年、ほんとうに、おめでとう」', 'ミオ「ここまで読んでくださって、ありがとうございます」', '紙吹雪は、いつまでも、書庫の天井で舞っていた。'],
    xmas: ['氷の大剣が、からんと床に転がった。', 'クルミ「がちん。……見事な行進だった」', 'レオ「……ああ。君も、いい隊長だった」', '雪は、静かに降りやんだ。'],
    shogatsu: ['大凧が、ふわりと風にほどけた。', 'ハツユメ「ぴゅー！ ……今年は、いい年になるよ」', 'ナツキ「あけましておめでとう！　今年もよろしくね！」', '福の札が、一枚ずつ、手のひらに降りてきた。'],
    valen: ['白鳥の翼から、恋文が雪のように降った。', 'コイブミ「ぴよぴよ。……お手紙、受け取ってくれて、ありがとう」', 'ミオ「甘い墨の匂い……ちょっとだけ、あったかいですね」', '最後の一通だけは、封が閉じたままだった。'],
    halloween: ['お化けの王の帽子が、ぽんと弾けて、お菓子の雨になった。', 'カブリ「ばあ！ ……びっくりした？　お菓子、拾っていいよ」', 'ナツキ「やった！　いただきまーす！」', '仮装の行列は、笑い声を残して、夜の頁へ消えた。'],
  },
  year: {
    fuyu: ['二年目の雪守が、静かに膝をついた。', 'ユキハ「……去年より、深く積もったのに。あなたは、越えてきたのね」', '白い頁に、一行だけ、新しい文字が書き足された。「二度目の冬を越えた」。'],
    haru: ['紅に咲き直した花が、ほどけて、風に乗った。', 'ハナミ「散らない花は、さびしいね。……でも、ありがとう」', 'ツクシ「また、来年も咲くよ！」'],
    natsu: ['朱い海月が、夕焼けの中へ、ゆっくり沈んだ。', 'フウリン「ちりん。……夏が終わるときの音は、いつもやさしい」', 'キンギ「また、来年ね！」'],
    aki: ['朱に染まった月が、雲の向こうへ静かに退いた。', 'ツキミ「……月が、きれいだ」', 'クリオ「栗、拾って帰ろうか」'],
  },
  descent: [
    ['頁を覗く大きな手が、ゆっくり閉じた。', 'ミオ「……読み終えた、のでしょうか」', 'レオ「いいや。あれは、続きを楽しみにしている目だ」'],
    ['綴じ目の糸が、ほどけ、頁が一枚ずつ、宙に舞った。', 'クロエ「綴じられなかった頁にも、物語は、ある」', 'ヒスイ「……やっと、風が通る」'],
    ['余白の月が、ひび割れから、静かに満ちた。', 'ミオ「白に還らなかった……私たちの文字は、残ったんですね」', 'ナツキ「月、きれいだね」'],
  ],
};
