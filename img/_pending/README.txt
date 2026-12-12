追加アップデート用の絵（未組み込み）。ゲームのコードからは参照していない。
chars_A〜E：仲間10体（各シート 上段・下段の2体×3段階）。mob6：第16章の敵6体。boss4_set：ボス4体。bg：第16〜18章の背景。
組み込むときは tools/slice.py で切り抜く。
2026-12-11 祭り追加（1日目）：sheet_*.webp が元シート、cut/ が切り抜き。
 世界本の日：mob_a1_{thorn,letter,wrap}・boss_a1_rosebook・item_a1_rose、仲間 sanjo/sasae/ibara/musha ×{0,1,2}
 月例：karuta/fuki/awase/shabo ×{0,1,2}
2026-12-11 祭り追加（2日目）：
 子どもの日：mob_a2_{koi,turtle,iris}・boss_a2_koi・item_a2_koi、仲間 daisho/shoki ×{0,1,2}
 七夕：mob_a3_{tanzaku,sasa,spider}・boss_a3_loom・item_a3_tanzaku、仲間 kasasagi/negai ×{0,1,2}
 月例：daruma/june ×{0,1,2}
2026-12-11 祭り追加（3日目）：
 夏の終わり：mob_a4_{shell,cloud,vine}・boss_a4_cicada・item_a4_wing、仲間 amase(ヒコボシ)/shigure(ツクツク)/goromo/kanka
 月例：shimakoro/shukuta/akitsu/tsunagi/nishiki/konata、レギュラー mekuri/akashi/kakemi/hazama
 背景：bg_a1〜a4（世界本の日・子どもの日・七夕・夏の終わり）
 名前は直接の名詞を避けて付け直した。対応は NAMES_festival.txt（ファイルは新idに改名済み）。
2026-12-12 追加の絵（全体指示文の1〜12枚目。未組み込み）：
 chars17_A〜D：第17章の仲間8体（jura/hisoka、gagura/kotsukara、kokon/aria、bunma/pokori ×3段階）
 mob6_ch17：第17章の敵6体
 chars_F_hiiro_yojire：降臨5・6の化身（ヒイロ・ヨジレ）
 boss4_set2：第19章ボス（牡鹿）・第20章ボス（カーテン）・降臨5（朱喰いの紙魚）・降臨6（千の栞の大渦）
 shu_sheet1〜5：朱入れ20体（ツヅリ・オルゴ・ツキマ・グルリ／フウリン・ヒルル・ヨミテ・ユキハ／ボンボ・ミズキ・ハナビ・カリン／ジゲン・ホシハミ・ウチワ・ベルゼ／ラクゴ・クリス・ビーカ・ダイナ）。左上・右上・左下・右下の順
2026-12-12 描き直し3枚（元より優先）：
 r_jura_stage3：ジュラ丸の段階3（翼なし）。chars17_A の段階3の代わり
 r_shu_daina：ダイナの朱入れ（前照灯なし）。shu_sheet5 の右下の代わり
 r_yojire_stage23：ヨジレの段階2（左）・段階3（右）。chars_F の下段の段階2・3の代わり
2026-12-12 追加の絵（全体指示文の13〜23枚目。未組み込み）：
 chars18_A〜D：第18章の仲間8体（hayabu/nukite、sakamaru/hamaji、poyon/biidoro、rutora/nyurun ×3段階）
 mob6_ch18：第18章の敵6体（砂の城・流木の案山子・紙の鷗・波の手・逆さ女・フジツボ岩）
 chars19_A〜D：第19章の仲間8体（kiron/miazu、nagashi/chokimaru、zunguri/nanaho、jaba/pachiri ×3段階）
 mob6_ch19：第19章の敵6体
 bg_ch19_ch20_library：背景3枚（第19章の庭園・第20章の部屋・書庫最上階）。左・中・右の順
2026-12-12 描き直し3枚（元より優先）：
 r_pachiri_123：パチリの段階1〜3（chars19_D の下段の代わり）
 r_nyurun_stage3：ニュルンの段階3（chars18_D の右下の代わり）
 r_mob_ch18_buoy：第18章の敵の「ブイの怪物」（mob6_ch18 の左上〜右上2番目の案山子の代わり）。骨組みを外した修正版（確定）
2026-12-12 追加の絵（残り12枚。未組み込み）：
 chars20_A〜D：第20章の仲間8体（noboru/bororo、gurifu/zuban、gatsumaru/kyata、shinshin/gachon ×3段階）
 mob6_ch20：第20章の敵6体（ゴミ箱・ソファ・紙のクラゲ・眼鏡・指紋の霊・栞の蛇）
 boss3_set_library200_kagi_fusha：書庫200階の主（頁の繭）・裏ボス（鍵束の巨人）・裏ボス（風車の風巨人）。左・中・右
 items9：アイテムアイコン9個（金の栞／古地図／朱の角印／押し花の栞／白い栞／銀の紙魚の鱗／千の栞の結び目／記念章／本の鍵）
 ending_window：エンディングの1枚
 chars_G_nagori_ponpoko：ナゴリ（上）・ポンポコ（下）
 ann_kotohogi_giruga：周年の限定 コトホギ（上）・ギルガ（下）
 season_kezuri_tsubakuro：冬ケズリ（上）・春ツバクロ（下）
 season_pyuru_kiriri：夏ピュル（上）・秋キリリ（下）
 ※描き直し予定（届き次第、元より優先）：ブロロ・キャタ（前照灯）、コトホギ段階2・3、ギルガ段階2・3、ケズリ全段階（配色が被る）
2026-12-12 描き直し5枚（元より優先）：
 r_bororo_123：ブロロの段階1〜3（chars20_A の下段の代わり）
 r_kyata_123：キャタの段階1〜3（chars20_C の下段の代わり）。※残っていた小さな前照灯3か所を、暗い丸い覗き窓に加工済み
 r_kotohogi_23：コトホギの段階2・3（ann_kotohogi_giruga の上段の代わり。段階1は元のまま）
 r_giruga_23：ギルガの段階2・3（ann_kotohogi_giruga の下段の代わり。段階1は元のまま）
 r_kezuri_123：ケズリの段階1〜3（season_kezuri_tsubakuro の上段の代わり）
