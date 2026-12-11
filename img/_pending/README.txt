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
