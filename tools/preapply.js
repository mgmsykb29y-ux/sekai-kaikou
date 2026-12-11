// node -r ./tools/preapply.js tests/core.test.js ：下準備を当てた状態で全試験を流す
const D = require('../js/data.js'), K = require('../js/core.js'); require('../js/lore.js'); require('../js/lore2.js'); require('../js/inter.js'); require('../js/inter2.js'); require('../js/inter1.js');
const i0 = D.IMAGES.length, c0 = D.CHARS.length;
require('../js/next.js').apply(D, K);
global.__next = { img: new Set(D.IMAGES.slice(i0)), ch: new Set(D.CHARS.slice(c0).map(c => c.id)) };
