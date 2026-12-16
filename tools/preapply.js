// node -r ./tools/preapply.js tests/core.test.js ：下準備を当てた状態で全試験を流す
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/lore.js'); require('../js/lore2.js'); require('../js/inter.js'); require('../js/inter2.js'); require('../js/inter1.js');
const i0 = D.IMAGES.length, c0 = D.CHARS.length;
require('../js/next.js').apply(D, K);
require('../js/hid9.js').apply(D, K); // 1.1.2：裏の頁の仲間9体
require('../js/a113.js').apply(D, K); // 1.1.3：仲間4体
require('../js/mo01.js').apply(D, K); // 1.1.3：月例の1月（トリハ・レギュラー4体）
// 絵がまだ無いものだけ、試験の「絵がある」検査をゆるめる（1.1.0を出したあとは絵があるので、ふつうに検査される）
const fs = require('fs'), ex = p => fs.existsSync(__dirname + '/../' + p);
global.__next = { img: new Set(D.IMAGES.slice(i0).filter(k => !ex(`img/c/${k}.webp`))), ch: new Set(D.CHARS.slice(c0).map(c => c.id).filter(id => !ex(`img/s/${id}.webp`))) };
