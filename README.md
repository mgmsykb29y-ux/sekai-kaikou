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
