# セカイ改稿録
現代異能ファンタジーのキャラ収集・育成・放置RPG（オフライン・1人用・無料）。

遊ぶ：https://mgmsykb29y-ux.github.io/sekai-kaikou/
（iPhoneはSafariで開き、共有 →「ホーム画面に追加」）

## 追加のしかた
- キャラ・属性・章：`js/data.js`
- 画像：`img/c/{id}_{進化0-2}.webp`（分岐Bは末尾に b）を置き、`D.IMAGES` に名前を足す
- 更新したら `js/data.js` の `D.VERSION` を上げる
- シート画像の切り抜き：`python3 -I tools/slice.py 画像 列 行 名前...`

## 確認
`node tests/core.test.js` / `node tests/sim.js`

## 要素を足すときの決まり（演出と案内）
- 仲間：js/data.js の `D.STYLE` に攻撃の型（進化の段階ごと。分岐Bがあれば4つ目）を書く。絵の武器や持ち物に合わせる。型が無ければ js/fx.js の `FX.STYLES` に足す
- 属性を足すときは js/fx.js の `FX.THEME` に色と粒を足す
- 進化後は、進化前より大きく・多く・派手に（段階 tier で自動。新しい演出もこの段階差を付ける）
- 必殺は通常攻撃より明らかに派手にする
- 新しい画面や仕組みは js/guide.js の `TIPS`（初めての場面で1回出る説明）に足す
- `node tests/core.test.js` が型の書き忘れを調べる
