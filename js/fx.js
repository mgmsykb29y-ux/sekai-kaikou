// 演出。画面全体に1枚の canvas を重ねて描く。座標は画面の座標。
// 攻撃の見た目は「型（D.STYLES）」×「属性の色と粒」×「進化の段階 tier 0〜3」で決まる。
(function (g) {
const FX = {};
const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a);
FX.THEME = {
  beni: { c: ['#ff4b2e', '#ff9a2e', '#ffe9a8'], bit: 'ember', g: -260 },
  sou:  { c: ['#2f8dff', '#63dcff', '#e9fbff'], bit: 'drop', g: 420 },
  sui:  { c: ['#2fc45a', '#b9f24a', '#efffd0'], bit: 'leaf', g: 90 },
  kin:  { c: ['#ffbc0d', '#ffe65a', '#fffbe0'], bit: 'star', g: 60 },
  shi:  { c: ['#8b3dff', '#e45cf0', '#f3d9ff'], bit: 'shadow', g: -130 },
  foe:  { c: ['#7a0f2e', '#e0304e', '#ffd0d8'], bit: 'shard', g: 300 },
};
let cv, cx, list = [], raf = 0, lastFlash = 0;
FX.rate = 1;    // 戦闘の速さに合わせて短くする
FX.lite = false; // ひかえめ設定
const dur = ms => ms / Math.sqrt(FX.rate);
FX.dur = dur;

function ensure() {
  if (cv) return true;
  if (typeof document === 'undefined') return false;
  cv = document.createElement('canvas'); cv.id = 'fx'; document.body.appendChild(cv); cx = cv.getContext('2d');
  const size = () => { const d = Math.min(2, g.devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  size(); g.addEventListener('resize', size);
  return true;
}
function loop(now) {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  list = list.filter(p => {
    const k = (now - p.t0) / p.life;
    if (k >= 1) return false;
    if (k >= 0) { cx.save(); cx.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; p.draw(cx, k, (now - p.t0) / 1000); cx.restore(); }
    return true;
  });
  raf = list.length ? requestAnimationFrame(loop) : 0;
}
function put(life, delay, draw, add) {
  if (!ensure()) return;
  if (list.length > 700) list.splice(0, list.length - 700);
  list.push({ t0: performance.now() + (delay || 0), life, draw, add });
  if (!raf) raf = requestAnimationFrame(loop);
}
FX.clear = () => { list = []; if (cx) cx.clearRect(0, 0, innerWidth, innerHeight); };
FX.busy = () => list.length;

// ---- 粒の形（原点中心、大きさ s） ----
function shape(c, kind, s, col) {
  c.fillStyle = col; c.strokeStyle = col; c.beginPath();
  const poly = pts => { pts.forEach(([x, y], i) => i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s)); c.closePath(); };
  const star = (n, inner) => { for (let i = 0; i < n * 2; i++) { const r = i % 2 ? inner : 1, a = i * Math.PI / n - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * s, Math.sin(a) * r * s); } c.closePath(); };
  const outline = () => { c.lineWidth = Math.max(1, s * .14); c.strokeStyle = '#1b1a3a99'; c.stroke(); };
  switch (kind) {
    case 'star': star(4, .28); c.fill(); break;
    case 'star5': star(5, .45); c.fill(); outline(); break;
    case 'leaf': c.moveTo(0, -s); c.quadraticCurveTo(s * .8, 0, 0, s); c.quadraticCurveTo(-s * .8, 0, 0, -s); c.fill(); break;
    case 'petal': c.moveTo(0, s); c.bezierCurveTo(s, .2 * s, s * .6, -s, 0, -s * .5); c.bezierCurveTo(-s * .6, -s, -s, .2 * s, 0, s); c.fill(); break;
    case 'drop': c.moveTo(0, -s); c.quadraticCurveTo(s * .75, s * .2, 0, s * .7); c.quadraticCurveTo(-s * .75, s * .2, 0, -s); c.fill(); break;
    case 'ember': c.arc(0, 0, s * .55, 0, TAU); c.fill(); break;
    case 'shadow': c.globalAlpha *= .75; c.arc(0, 0, s * .8, 0, TAU); c.fill(); break;
    case 'shard': poly([[0, -1], [.45, .2], [-.15, 1], [-.5, -.1]]); c.fill(); break;
    case 'bubble': c.arc(0, 0, s, 0, TAU); c.lineWidth = s * .18; c.stroke(); c.beginPath(); c.arc(-s * .35, -s * .35, s * .2, 0, TAU); c.fillStyle = '#fff'; c.fill(); break;
    case 'paper': c.rect(-s * .8, -s * .55, s * 1.6, s * 1.1); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = s * .16; c.stroke(); c.beginPath(); c.moveTo(-s * .8, -s * .55); c.lineTo(0, s * .1); c.lineTo(s * .8, -s * .55); c.stroke(); break;
    case 'tag': poly([[-.45, -1], [.45, -1], [.45, 1], [-.45, 1]]); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = s * .16; c.stroke(); c.beginPath(); c.arc(0, -s * .6, s * .16, 0, TAU); c.fillStyle = col; c.fill(); break;
    case 'note': c.ellipse(-s * .35, s * .55, s * .45, s * .32, -.4, 0, TAU); c.fill(); c.fillRect(0, -s, s * .16, s * 1.6); c.fillRect(0, -s, s * .7, s * .25); break;
    case 'coin': c.ellipse(0, 0, s * .8, s, 0, 0, TAU); c.fillStyle = '#ffd23f'; c.fill(); outline(); c.beginPath(); c.rect(-s * .14, -s * .5, s * .28, s); c.fillStyle = '#b97f00'; c.fill(); break;
    case 'arrow': c.fillRect(-s * 1.4, -s * .1, s * 2.2, s * .2); poly([[.6, -.45], [1.4, 0], [.6, .45]]); c.fill(); poly([[-1.4, -.45], [-.9, 0], [-1.4, .45]]); c.fill(); break;
    case 'feather': c.ellipse(0, 0, s * 1.2, s * .36, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-s * 1.3, 0); c.lineTo(s * 1.2, 0); c.strokeStyle = '#fff'; c.lineWidth = s * .1; c.stroke(); break;
    case 'spike': poly([[-.8, -.28], [1.2, 0], [-.8, .28]]); c.fill(); outline(); break;
    case 'shuriken': star(4, .3); c.fill(); outline(); c.beginPath(); c.arc(0, 0, s * .16, 0, TAU); c.fillStyle = '#fff'; c.fill(); break;
    case 'cross': c.rect(-s * .3, -s, s * .6, s * 2); c.rect(-s, -s * .3, s * 2, s * .6); c.fill(); break;
    case 'piece': poly([[0, -1], [.7, -.55], [.85, 1], [-.85, 1], [-.7, -.55]]); c.fillStyle = '#f3d79a'; c.fill(); outline(); c.fillStyle = col; c.fillRect(-s * .12, -s * .35, s * .24, s * .9); break;
    case 'moon': c.arc(0, 0, s, .5, TAU - .5, false); c.quadraticCurveTo(-s * .2, 0, Math.cos(.5) * s, Math.sin(.5) * s); c.fill(); break;
    case 'ball': c.arc(0, 0, s, 0, TAU); c.fill(); outline(); c.beginPath(); c.arc(0, 0, s * .55, 0, TAU); c.strokeStyle = '#fff'; c.lineWidth = s * .14; c.stroke(); break;
    case 'bell': c.moveTo(-s, s * .6); c.quadraticCurveTo(-s * .7, -s, 0, -s); c.quadraticCurveTo(s * .7, -s, s, s * .6); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); outline(); c.beginPath(); c.arc(0, s * .75, s * .25, 0, TAU); c.fillStyle = col; c.fill(); break;
    case 'gear': star(8, .72); c.fill(); outline(); c.beginPath(); c.arc(0, 0, s * .28, 0, TAU); c.fillStyle = '#fff'; c.fill(); break;
    case 'hex': for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s, Math.sin(a) * s); } c.closePath(); c.globalAlpha *= .45; c.fill(); c.globalAlpha /= .45; c.lineWidth = s * .12; c.strokeStyle = '#fff'; c.stroke(); break;
    case 'bolt': poly([[.1, -1], [-.6, .15], [-.05, .1], [-.25, 1], [.6, -.2], [.05, -.15]]); c.fill(); outline(); break;
    case 'frame': c.rect(-s, -s * .75, s * 2, s * 1.5); c.lineWidth = s * .22; c.strokeStyle = '#fff'; c.stroke(); break;
    case 'snow': for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(Math.cos(a) * s, Math.sin(a) * s); c.lineTo(-Math.cos(a) * s, -Math.sin(a) * s); } c.lineWidth = s * .22; c.stroke(); c.beginPath(); c.arc(0, 0, s * .28, 0, TAU); c.fill(); break;
    case 'heart': c.moveTo(0, s * .9); c.bezierCurveTo(s * 1.3, s * .1, s * .7, -s * .9, 0, -s * .3); c.bezierCurveTo(-s * .7, -s * .9, -s * 1.3, s * .1, 0, s * .9); c.fill(); outline(); break;
    case 'skull': c.arc(0, -s * .1, s * .8, 0, TAU); c.rect(-s * .4, s * .4, s * .8, s * .5); c.fill(); c.beginPath(); c.arc(-s * .3, -s * .1, s * .2, 0, TAU); c.arc(s * .3, -s * .1, s * .2, 0, TAU); c.fillStyle = '#1b1a3a'; c.fill(); break;
    case 'rock': poly([[-.9, .3], [-.5, -.8], [.4, -.9], [.95, -.1], [.6, .8], [-.5, .9]]); c.fill(); outline(); break;
    case 'swirl': for (let i = 0; i <= 24; i++) { const a = i * .4, r = s * i / 24; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.lineWidth = s * .2; c.stroke(); break;
    case 'ring': c.arc(0, 0, s, 0, TAU); c.lineWidth = s * .3; c.stroke(); break;
    default: c.arc(0, 0, s, 0, TAU); c.fill();
  }
}
FX.shape = shape;

// ---- 部品 ----
const ease = k => 1 - (1 - k) * (1 - k) * (1 - k);
FX.spark = (x, y, th, n, { speed = 260, size = 8, bit, life = 600, delay = 0, grav, spread = TAU, angle = 0, add } = {}) => {
  if (FX.lite) n = Math.ceil(n * .4);
  const kind = bit || th.bit;
  for (let i = 0; i < n; i++) {
    const a = angle + (spread === TAU ? rand(0, TAU) : rand(-spread / 2, spread / 2)), v = rand(.35, 1) * speed, s = size * rand(.55, 1.3), col = th.c[i % 3], spin = rand(-7, 7), L = dur(life) * rand(.7, 1.1), gr = grav === undefined ? th.g : grav;
    put(L, delay, (c, k, t) => {
      const d = v * (1 - Math.pow(1 - k, 2)) * L / 1700;
      c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d + gr * t * t * .5);
      c.rotate(kind === 'spike' || kind === 'arrow' ? a : spin * t);
      c.globalAlpha = k < .7 ? 1 : (1 - k) / .3;
      shape(c, kind, s * (1 - k * .35), col);
    }, add !== undefined ? add : kind === 'ember' || kind === 'star');
  }
};
// 中心へ集まる粒
FX.gather = (x, y, th, n, { r = 130, size = 7, life = 600, delay = 0 } = {}) => {
  if (FX.lite) n = Math.ceil(n * .4);
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), d = r * rand(.6, 1.2), col = th.c[i % 3];
    put(dur(life), delay + dur(rand(0, life * .5)), (c, k) => {
      const q = d * (1 - k * k); c.translate(x + Math.cos(a + k * 2) * q, y + Math.sin(a + k * 2) * q);
      c.globalAlpha = Math.min(1, k * 3); shape(c, 'star', size * (.5 + k), col);
    }, true);
  }
};
FX.ring = (x, y, col, r, { width = 8, life = 450, delay = 0, squash = 1 } = {}) => put(dur(life), delay, (c, k) => {
  c.globalAlpha = 1 - k; c.strokeStyle = col; c.lineWidth = width * (1 - k) + 1; c.beginPath(); c.ellipse(x, y, r * ease(k) + 4, (r * ease(k) + 4) * squash, 0, 0, TAU); c.stroke();
}, true);
FX.glow = (x, y, col, r, { life = 380, delay = 0, alpha = .9 } = {}) => put(dur(life), delay, (c, k) => {
  const R = r * (.5 + ease(k) * .7), gd = c.createRadialGradient(x, y, 0, x, y, R);
  gd.addColorStop(0, '#fff'); gd.addColorStop(.3, col); gd.addColorStop(1, col + '00');
  c.globalAlpha = alpha * (1 - k); c.fillStyle = gd; c.fillRect(x - R, y - R, R * 2, R * 2);
}, true);
// 画面の光。まぶしすぎないよう、間隔と濃さを抑える
FX.flash = (col, { alpha = .5, life = 260, delay = 0 } = {}) => {
  if (FX.lite) return;
  const at = performance.now() + delay; if (at - lastFlash < 420) return; lastFlash = at;
  put(dur(life), delay, (c, k) => { c.globalAlpha = alpha * (1 - k); c.fillStyle = col; c.fillRect(0, 0, innerWidth, innerHeight); });
};
FX.slash = (x, y, th, ang, len, { width = 12, delay = 0, life = 300, bow = .22 } = {}) => put(dur(life), delay, (c, k) => {
  const head = ease(Math.min(1, k * 2.2)), tail = ease(Math.max(0, k * 1.8 - .8));
  c.translate(x, y); c.rotate(ang);
  for (const [w, col, a] of [[width * 2.4, th.c[0], .45], [width * 1.3, th.c[1], .9], [width * .45, '#fff', 1]]) {
    c.globalAlpha = a * (1 - k * k); c.fillStyle = col; c.beginPath();
    const x0 = -len / 2 + len * tail, x1 = -len / 2 + len * head, mid = (x0 + x1) / 2, h = len * bow;
    c.moveTo(x0, 0); c.quadraticCurveTo(mid, -h - w, x1, 0); c.quadraticCurveTo(mid, -h + w, x0, 0); c.fill();
  }
});
FX.line = (x1, y1, x2, y2, th, { width = 16, life = 320, delay = 0 } = {}) => put(dur(life), delay, (c, k) => {
  const grow = ease(Math.min(1, k * 3)), ex = x1 + (x2 - x1) * grow, ey = y1 + (y2 - y1) * grow;
  c.lineCap = 'round';
  for (const [w, col, a] of [[width * 2, th.c[0], .4], [width, th.c[1], .8], [width * .35, '#fff', 1]]) {
    c.globalAlpha = a * (1 - k * k); c.strokeStyle = col; c.lineWidth = w * (1 - k * .5); c.beginPath(); c.moveTo(x1, y1); c.lineTo(ex, ey); c.stroke();
  }
}, true);
FX.zap = (x1, y1, x2, y2, th, { width = 4, life = 240, delay = 0 } = {}) => {
  const pts = [[x1, y1]];
  for (let i = 1; i < 7; i++) pts.push([x1 + (x2 - x1) * i / 7 + rand(-16, 16), y1 + (y2 - y1) * i / 7 + rand(-10, 10)]);
  pts.push([x2, y2]);
  put(dur(life), delay, (c, k) => {
    for (const [w, col] of [[width * 3, th.c[0]], [width, '#fff']]) {
      c.globalAlpha = 1 - k; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    }
  }, true);
};
// 飛んでいく弾。着くまでの時間を返す
FX.shot = (x1, y1, x2, y2, th, { bit, size = 11, life = 260, delay = 0, arc = 0, spin = 0, trail = true } = {}) => {
  const L = dur(life), col = th.c[0], kind = bit || th.bit;
  const at = k => [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k - Math.sin(k * Math.PI) * arc];
  put(L, delay, (c, k, t) => {
    if (trail) for (let i = 5; i > 0; i--) { const q = k - i * .05; if (q < 0) continue; const [tx, ty] = at(q); c.globalAlpha = .35 * (1 - i / 6); c.fillStyle = th.c[1]; c.beginPath(); c.arc(tx, ty, size * (1 - i / 7), 0, TAU); c.fill(); }
    const [px, py] = at(k), [qx, qy] = at(Math.min(1, k + .03));
    c.globalAlpha = 1; c.translate(px, py); c.rotate(spin ? spin * t : Math.atan2(qy - py, qx - px)); shape(c, kind, size, col);
  });
  return L;
};
// 上から降るもの
FX.fall = (x, y, th, { bit, size = 12, life = 300, delay = 0, from = 240, spin = 3, dx = -40 } = {}) =>
  FX.shot(x + dx, y - from, x, y, th, { bit, size, life, delay, spin });
FX.pillar = (x, y, th, { w = 46, h = 260, life = 600, delay = 0 } = {}) => put(dur(life), delay, (c, k) => {
  const W = w * Math.sin(Math.min(1, k * 1.6) * Math.PI * .62), gd = c.createLinearGradient(x - W, 0, x + W, 0);
  gd.addColorStop(0, th.c[0] + '00'); gd.addColorStop(.35, th.c[1]); gd.addColorStop(.5, '#fff'); gd.addColorStop(.65, th.c[1]); gd.addColorStop(1, th.c[0] + '00');
  c.globalAlpha = 1 - k * k; c.fillStyle = gd; c.fillRect(x - W, y - h, W * 2, h);
}, true);
// 足元の魔法陣。style: 0=円 1=星 2=歯車 3=六角
FX.sigil = (x, y, th, r, { life = 900, delay = 0, squash = .36, style = 1 } = {}) => put(dur(life), delay, (c, k, t) => {
  const a = Math.min(1, k * 5) * (k > .75 ? (1 - k) * 4 : 1);
  c.translate(x, y); c.scale(1, squash); c.rotate(t * 2.2); c.globalAlpha = a; c.strokeStyle = th.c[1]; c.lineWidth = 3;
  const R = r * (.6 + .4 * ease(Math.min(1, k * 3)));
  for (const q of [1, .8, .45]) { c.beginPath(); c.arc(0, 0, R * q, 0, TAU); c.stroke(); }
  const n = style === 3 ? 6 : style === 2 ? 12 : style === 1 ? 5 : 8, hop = style === 1 ? 2 : 1;
  c.beginPath(); for (let i = 0; i <= n; i++) { const ang = i * hop * TAU / n; c[i ? 'lineTo' : 'moveTo'](Math.cos(ang) * R * .8, Math.sin(ang) * R * .8); } c.stroke();
  for (let i = 0; i < 8; i++) { const ang = i * TAU / 8; c.save(); c.translate(Math.cos(ang) * R * .9, Math.sin(ang) * R * .9); shape(c, 'star', R * .07, th.c[2]); c.restore(); }
}, true);
FX.rays = (x, y, col, { n = 12, r = 320, life = 1200, delay = 0, rainbow = false, speed = .7 } = {}) => put(life, delay, (c, k, t) => {
  c.translate(x, y); c.rotate(t * speed);
  c.globalAlpha = Math.min(1, k * 5) * (k > .8 ? (1 - k) * 5 : 1) * .38;
  for (let i = 0; i < n; i++) {
    c.fillStyle = rainbow ? `hsl(${i * 360 / n + t * 90},100%,65%)` : col;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * TAU / n, i * TAU / n + Math.PI / n * .9); c.closePath(); c.fill();
  }
}, true);
FX.confetti = (n = 90, { delay = 0, cols } = {}) => {
  if (FX.lite) n = Math.ceil(n * .4);
  for (let i = 0; i < n; i++) {
    const x = rand(0, innerWidth), s = rand(5, 10), sp = rand(2, 9), col = cols ? cols[i % cols.length] : `hsl(${rand(0, 360)},95%,62%)`, sway = rand(10, 40), L = rand(1600, 2800);
    put(L, delay + rand(0, 500), (c, k, t) => { c.translate(x + Math.sin(t * sp) * sway, -20 + (innerHeight + 40) * k); c.rotate(t * sp); c.globalAlpha = k > .8 ? (1 - k) * 5 : 1; c.fillStyle = col; c.fillRect(-s / 2, -s / 4 * Math.abs(Math.cos(t * sp)), s, s / 2 * Math.abs(Math.cos(t * sp)) + 1); });
  }
};
// 集中線
FX.speedlines = (col, { life = 600, delay = 0, x, y } = {}) => { if (FX.lite) return; put(dur(life), delay, (c, k) => {
  const cx0 = x === undefined ? innerWidth / 2 : x, cy0 = y === undefined ? innerHeight / 2 : y;
  c.globalAlpha = .34 * (1 - k); c.fillStyle = col;
  for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + Math.random() * .1, r0 = rand(130, 230), R = 900; c.beginPath(); c.moveTo(cx0 + Math.cos(a) * r0, cy0 + Math.sin(a) * r0); c.lineTo(cx0 + Math.cos(a - .025) * R, cy0 + Math.sin(a - .025) * R); c.lineTo(cx0 + Math.cos(a + .025) * R, cy0 + Math.sin(a + .025) * R); c.fill(); }
}); };

// ---- 型ごとの命中 ----
// n: 段階による量の倍率、z: 大きさの倍率
const slashes = (x, y, th, t, z, angs, gap = 60, len = 100) => angs.forEach((a, i) => FX.slash(x, y, th, a, len * z, { width: 9 * z, delay: i * dur(gap) }));
const HIT = {
  slash: (x, y, th, t, z) => slashes(x, y, th, t, z, [-.7, .75, 0].slice(0, 1 + Math.min(2, t))),
  twin: (x, y, th, t, z) => slashes(x, y, th, t, z, [-.75, .75, -.75, .75].slice(0, 2 + Math.min(2, t)), 45, 110),
  dance: (x, y, th, t, z) => { slashes(x, y, th, t, z, [-.9, .4, 1.6, 2.8].slice(0, 2 + Math.min(2, t)), 55, 80); FX.spark(x, y, th, 6 + t * 5, { bit: 'petal', speed: 200, size: 9 * z, grav: 120, add: false }); },
  scythe: (x, y, th, t, z) => { FX.slash(x, y, th, -.5, 150 * z, { width: 15 * z, bow: .48, life: 380 }); if (t >= 2) FX.slash(x, y, th, Math.PI - .4, 140 * z, { width: 12 * z, bow: .48, delay: dur(90) }); },
  pierce: (x, y, th, t, z, d) => { for (let i = 0; i <= t; i++) { const oy = (i - t / 2) * 16; FX.line(x - d * 80 * z, y + oy, x + d * 55 * z, y + oy * .3, th, { width: 7 * z, delay: i * dur(55) }); } FX.ring(x, y, th.c[2], 34 * z); },
  smash: (x, y, th, t, z) => { FX.ring(x, y, th.c[2], 58 * z, { width: 13 }); FX.ring(x, y + 26, th.c[1], 70 * z, { squash: .3, delay: dur(60) }); FX.spark(x, y + 20, th, 6 + t * 4, { bit: 'shard', speed: 260, size: 8 * z, grav: 700, spread: 2.4, angle: -Math.PI / 2, add: false }); },
  shield: (x, y, th, t, z) => { for (let i = 0; i <= t; i++) FX.shot(x, y, x, y, th, { bit: 'hex', size: (26 + i * 15) * z, life: 300, delay: i * dur(60), trail: false }); FX.ring(x, y, th.c[1], 66 * z, { width: 11 }); },
  fist: (x, y, th, t, z) => { for (let i = 0; i < 2 + t; i++) { const px = x + rand(-22, 22), py = y + rand(-24, 24); FX.shot(px, py, px, py, th, { bit: 'star5', size: 13 * z, life: 190, delay: i * dur(55), trail: false }); FX.ring(px, py, th.c[2], 26 * z, { delay: i * dur(55), life: 260 }); } },
  claw: (x, y, th, t, z) => { for (let i = -1; i <= 1; i++) FX.slash(x + i * 14 * z, y + i * 6, th, 1.05, 82 * z, { width: 5 * z, bow: .12 }); if (t >= 2) for (let i = -1; i <= 1; i++) FX.slash(x + i * 14 * z, y, th, 2.1, 82 * z, { width: 5 * z, bow: .12, delay: dur(90) }); },
  charge: (x, y, th, t, z) => { FX.ring(x, y, '#ffffff', 52 * z, { width: 10 }); FX.spark(x, y, th, 5 + t * 3, { bit: 'star5', speed: 230, size: 8 * z, add: false }); },
  drill: (x, y, th, t, z) => { for (let i = 0; i < 3 + t; i++) FX.ring(x, y, i % 2 ? th.c[1] : '#ffffff', (22 + i * 12) * z, { delay: i * dur(40), width: 5, squash: 1 }); FX.spark(x, y, th, 8 + t * 6, { bit: 'shard', speed: 340, size: 7 * z, grav: 600, add: false }); },
  burn: (x, y, th, t, z) => { FX.glow(x, y, th.c[0], 55 * z); FX.spark(x, y, th, 12 + t * 8, { bit: 'ember', speed: 250, size: 10 * z, grav: -240 }); },
  boom: (x, y, th, t, z) => { FX.glow(x, y, th.c[0], 70 * z); FX.ring(x, y, th.c[1], 60 * z, { width: 12 }); FX.spark(x, y, th, 12 + t * 7, { speed: 360, size: 9 * z }); },
  splash: (x, y, th, t, z) => { FX.ring(x, y + 18, th.c[1], 55 * z, { squash: .35 }); FX.spark(x, y, th, 10 + t * 7, { bit: 'drop', speed: 270, size: 9 * z, grav: 520, add: false }); for (let i = 1; i <= t; i++) FX.pillar(x + (i - 1.5) * 20, y + 34, th, { w: 14 * z, h: 90 + i * 30, life: 420, delay: i * dur(40) }); },
  light: (x, y, th, t, z) => { FX.pillar(x, y + 36, th, { w: (16 + t * 7) * z, h: 200 + t * 60, life: 420 }); FX.spark(x, y, th, 6 + t * 5, { bit: 'star', speed: 220, size: 10 * z, grav: 0 }); },
  dark: (x, y, th, t, z) => { FX.spark(x, y, th, 12 + t * 6, { bit: 'shadow', speed: 150, size: 12 * z, grav: -120, add: false }); FX.ring(x, y, th.c[1], 50 * z); if (t >= 1) FX.shot(x, y, x, y, th, { bit: 'moon', size: 30 * z, life: 340, trail: false }); },
  bolt: (x, y, th, t, z) => { for (let i = 0; i <= t; i++) FX.zap(x + rand(-40, 40), y - 220, x, y, th, { delay: i * dur(60), width: 3 * z }); FX.glow(x, y, th.c[1], 46 * z); },
  frost: (x, y, th, t, z) => { FX.spark(x, y, th, 9 + t * 6, { bit: 'snow', speed: 220, size: 10 * z, grav: 90, add: false }); FX.ring(x, y + 14, th.c[1], 52 * z, { squash: .4 }); FX.glow(x, y, th.c[2], 44 * z); },
  quake: (x, y, th, t, z) => { for (let i = 0; i <= 1 + t; i++) FX.ring(x, y + 30, i % 2 ? th.c[1] : th.c[0], (40 + i * 26) * z, { squash: .3, delay: i * dur(70), width: 9 }); FX.spark(x, y + 24, th, 8 + t * 5, { bit: 'rock', speed: 300, size: 9 * z, grav: 760, spread: 2.2, angle: -Math.PI / 2, add: false }); },
  gale: (x, y, th, t, z) => { slashes(x, y, th, t, z, [-.4, .5, 1.2].slice(0, 2 + Math.min(1, t)), 50, 120); FX.spark(x, y, th, 6 + t * 4, { bit: 'swirl', speed: 230, size: 11 * z, grav: -40, add: false }); },
  lash: (x, y, th, t, z) => { FX.slash(x, y, th, -.3, 150 * z, { width: 8 * z, bow: .65 }); FX.slash(x, y, th, .5, 140 * z, { width: 6 * z, bow: -.6, delay: dur(80) }); FX.ring(x, y, th.c[2], 36 * z); },
  bits: (bit) => (x, y, th, t, z) => { FX.spark(x, y, th, 7 + t * 6, { bit, speed: 230, size: 10 * z, grav: 160, add: false }); FX.ring(x, y, th.c[2], 40 * z); },
};
// 型：move 近接か遠距離か、bit 飛ばすもの、hit 命中の形、name 武器の呼び名
const S = (name, move, hit, opt = {}) => Object.assign({ name, move, hit: typeof hit === 'string' ? HIT[hit] || HIT.bits(hit) : hit }, opt);
FX.STYLES = {
  slash: S('剣', 'melee', 'slash'), twin: S('双剣', 'melee', 'twin'), dance: S('剣舞', 'melee', 'dance'), scythe: S('大鎌', 'melee', 'scythe'),
  spear: S('槍', 'melee', 'pierce'), smash: S('打撃', 'melee', 'smash'), shield: S('大盾', 'melee', 'shield'), fist: S('拳・蹴り', 'melee', 'fist'),
  claw: S('爪牙', 'melee', 'claw'), charge: S('体当たり', 'melee', 'charge'), drill: S('ドリル', 'melee', 'drill'),
  flame: S('炎', 'shot', 'burn', { bit: 'ember', size: 14 }), bomb: S('かんしゃく玉', 'shot', 'boom', { bit: 'ball', arc: 80, spin: 9 }),
  cannon: S('砲', 'shot', 'boom', { bit: 'ember', size: 17, life: 200 }), beam: S('光線', 'beam', 'boom'), light: S('光', 'sky', 'light', { bit: 'star' }),
  water: S('水', 'shot', 'splash', { bit: 'drop', size: 14, arc: 36 }), bubble: S('泡', 'shot', 'bubble', { bit: 'bubble', arc: 24, size: 13, life: 360 }),
  orb: S('魔弾', 'shot', 'boom', { bit: 'ember', size: 14, arc: 40 }), star: S('星', 'sky', 'star', { bit: 'star5' }), moon: S('月', 'shot', 'dark', { bit: 'moon', size: 16, spin: 12 }),
  dark: S('闇', 'shot', 'dark', { bit: 'shadow', size: 15 }), sound: S('歌声', 'shot', 'note', { bit: 'note', multi: 3, life: 330 }), drum: S('太鼓', 'shot', 'smash', { bit: 'ring', size: 18 }),
  thunder: S('雷', 'sky', 'bolt', { bit: 'bolt' }), arrow: S('弓矢', 'shot', 'pierce', { bit: 'arrow', size: 15, life: 170, multi: 2 }),
  paper: S('手紙', 'shot', 'paper', { bit: 'paper', multi: 2, arc: 46, spin: 7 }), tag: S('名札', 'shot', 'tag', { bit: 'tag', multi: 3, arc: 50, spin: 8 }),
  ink: S('墨', 'shot', 'dark', { bit: 'drop', size: 16, arc: 30 }), coin: S('小判', 'shot', 'coin', { bit: 'coin', multi: 3, arc: 70, spin: 10 }),
  ball: S('まり', 'shot', 'boom', { bit: 'ball', size: 15, arc: 90, spin: 9 }), spike: S('針', 'shot', 'spike', { bit: 'spike', multi: 4, life: 180 }),
  shuriken: S('手裏剣', 'shot', 'slash', { bit: 'shuriken', multi: 3, spin: 22, life: 190 }), leaf: S('葉', 'shot', 'leaf', { bit: 'leaf', multi: 4, spin: 9 }),
  vine: S('つる', 'beam', 'leaf'), chain: S('鎖', 'beam', 'dark'), bell: S('鈴', 'shot', 'note', { bit: 'bell', size: 15, arc: 40 }),
  feather: S('羽根', 'shot', 'feather', { bit: 'feather', multi: 4, life: 220 }), flash: S('閃光', 'sky', 'light', { bit: 'frame' }),
  time: S('時の歯車', 'shot', 'gear', { bit: 'gear', size: 15, spin: 11 }), piece: S('駒', 'sky', 'piece', { bit: 'piece', size: 18 }),
  potion: S('薬びん', 'shot', 'splash', { bit: 'bubble', arc: 90, spin: 8 }), shard: S('硝子', 'shot', 'shard', { bit: 'shard', multi: 4, life: 200 }),
  line: S('釣り糸', 'beam', 'splash'), ribbon: S('帯', 'beam', 'paper'), card: S('カード', 'shot', 'shard', { bit: 'paper', multi: 4, spin: 14, life: 220 }),
  firework: S('花火', 'shot', 'boom', { bit: 'star5', size: 16, arc: 110, multi: 3, life: 380 }),
  ice: S('氷', 'shot', 'frost', { bit: 'snow', multi: 3, size: 13, spin: 8, life: 240 }), rock: S('岩', 'shot', 'quake', { bit: 'rock', size: 15, arc: 70, spin: 8 }),
  wind: S('風', 'shot', 'gale', { bit: 'swirl', multi: 2, size: 14, spin: 14 }), curse: S('呪詛', 'shot', 'skull', { bit: 'skull', multi: 2, size: 14, arc: 40 }),
  quake: S('地割れ', 'melee', 'quake'), whip: S('鞭', 'melee', 'lash'), heart: S('ハート', 'shot', 'heart', { bit: 'heart', multi: 3, arc: 60, spin: 6 }),
  comet: S('流星', 'sky', 'boom', { bit: 'star5', size: 17 }), rain: S('雨', 'sky', 'splash', { bit: 'drop', size: 11 }), eye: S('魔眼', 'beam', 'dark'),
  snow: S('吹雪', 'sky', 'frost', { bit: 'snow', size: 14 }),
  petal: S('花びら', 'shot', 'burn', { bit: 'petal', multi: 5, spin: 8 }), cross: S('救急', 'shot', 'cross', { bit: 'cross', size: 12, arc: 40, spin: 6 }),
};
const style = id => FX.STYLES[id] || FX.STYLES.charge;
const themeOf = u => FX.THEME[u.attr] || FX.THEME.foe;
// 段階が上がるほど大きく・多く
const zoom = t => [.8, 1.05, 1.35, 1.55][t];
FX.ultHit = () => dur(480);
FX.tierOf = u => u.side ? (u.boss ? 2 : 0) : Math.min(3, u.stage + (u.aw >= 5 ? 1 : 0));

// 通常攻撃。命中までのミリ秒を返す（近接は actor を相手の前まで動かすので、その時間）
FX.attack = (st, from, to, th, tier, crit) => {
  if (g.SFX) SFX.swing(st, tier);
  const s = style(st), z = zoom(tier) * (crit ? 1.2 : 1), d = to.x > from.x ? 1 : -1;
  let at = dur(170);
  if (tier >= 1) FX.spark(from.x, from.y, th, 3 + tier * 3, { speed: 110, size: 6, life: 380 });
  if (tier >= 2) FX.sigil(from.x, from.y + 34, th, 40 + tier * 6, { life: 420 });
  if (s.move === 'shot') {
    const n = (s.multi || 1) + (tier >= 2 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const off = n > 1 ? (i - (n - 1) / 2) * 13 : 0;
      at = FX.shot(from.x, from.y + off * .4, to.x + off * .5, to.y + off, th, { bit: s.bit, size: (s.size || 11) * z, life: s.life || 260, delay: i * dur(35), arc: (s.arc || 0) + off, spin: s.spin || 0, trail: tier >= 1 });
    }
  } else if (s.move === 'beam') {
    FX.line(from.x, from.y, to.x, to.y, th, { width: 7 * z, delay: dur(60) }); at = dur(140);
  } else if (s.move === 'sky') {
    for (let i = 0; i <= Math.min(2, tier); i++) at = FX.fall(to.x + (i - tier / 2) * 18, to.y, th, { bit: s.bit, size: 13 * z, delay: i * dur(60), life: 240 });
  }
  setTimeout(() => {
    if (g.SFX) SFX.hit(st, tier, crit);
    s.hit(to.x, to.y, th, tier, z, d);
    if (tier >= 1) FX.spark(to.x, to.y, th, 4 + tier * 5, { speed: 280 + tier * 50, size: 7 });
    if (tier >= 2) FX.ring(to.x, to.y, th.c[0], 70 + tier * 12, { width: 6, delay: dur(40) });
    if (tier >= 3) FX.rays(to.x, to.y, th.c[1], { n: 8, r: 110, life: dur(340), rainbow: true });
    if (crit) { FX.glow(to.x, to.y, '#ffd54a', 70 * z); FX.spark(to.x, to.y, FX.THEME.kin, 10, { bit: 'star', speed: 420, size: 12, grav: 0 }); }
  }, at);
  return at;
};
// 敵の攻撃
FX.foeAttack = (from, to, attr, boss) => {
  if (g.SFX) SFX.foe(boss);
  const th = { c: [FX.THEME.foe.c[0], FX.THEME[attr].c[0], FX.THEME.foe.c[2]], bit: 'shard', g: 300 };
  if (boss) {
    FX.line(from.x, from.y, to.x, to.y, th, { width: 15, delay: dur(60) });
    setTimeout(() => { HIT.claw(to.x, to.y, th, 2, 1.4, -1); HIT.dark(to.x, to.y, th, 1, 1.2); FX.spark(to.x, to.y, th, 14, { speed: 380 }); }, dur(150));
  } else setTimeout(() => { HIT.claw(to.x, to.y, th, 0, .75, -1); FX.spark(to.x, to.y, th, 4, { speed: 180, size: 6 }); }, dur(140));
  return dur(150);
};
// 敵が消える：紙片になって散る
FX.shatter = (x, y, big) => {
  if (g.SFX) SFX.shatter(big);
  FX.glow(x, y, '#c9b8ff', big ? 130 : 55);
  FX.spark(x, y, { c: ['#fffaf0', '#c9b8ff', '#2c2766'], bit: 'paper', g: 280 }, big ? 55 : 12, { speed: big ? 460 : 260, size: big ? 13 : 8, life: big ? 1100 : 600, add: false });
  if (big) { FX.flash('#fff', { alpha: .6 }); FX.ring(x, y, '#ffffff', 220, { width: 18, life: 800 }); FX.ring(x, y, '#c9b8ff', 160, { delay: 180, life: 700 }); }
};
FX.healFx = (x, y, tier = 0) => {
  if (g.SFX) SFX.heal();
  const th = { c: ['#3ee686', '#b6ffcb', '#fff7b0'], bit: 'cross', g: -90 };
  FX.spark(x, y + 10, th, 5 + tier * 3, { speed: 90, size: 6 + tier, life: 700, add: false });
  FX.ring(x, y + 28, th.c[0], 32 + tier * 8, { squash: .35 });
};
// 必殺技。caster/targets/allies は {x,y}。命中の時刻を返す
// type: burst 単体 / nova 全体 / heal / guard / rally
FX.ULT_MARK = { heal: ['cross', '#3ee686', '#c8ffd9'], guard: ['hex', '#4fb6ff', '#d6f1ff'], rally: ['note', '#ffb321', '#fff0a8'], revive: ['feather', '#ffe27a', '#fffbe0'] };
const SINGLE = { burst: 1, execute: 1, drain: 1 }, MANY = { nova: 1, multi: 1, freeze: 1, curse: 1, charge: 1, haste: 1 };
FX.ULT_TYPES = [...Object.keys(SINGLE), ...Object.keys(MANY), ...Object.keys(FX.ULT_MARK)];
const RACE_SIGIL = { jutsu: 1, kami: 0, mazoku: 1, kijin: 2, kishi: 3, yusha: 1, hito: 0, mamono: 0 };
FX.ultFx = ({ st, th, type, tier, race, caster, targets, allies, field }) => {
  const s = style(st), z = zoom(tier) * 1.25, d = 1, charge = dur(260);
  FX.sigil(caster.x, caster.y + 36, th, 55 + tier * 14, { life: 1000, style: RACE_SIGIL[race] });
  FX.gather(caster.x, caster.y, th, 14 + tier * 10, { r: 80 + tier * 25, life: 340 });
  FX.pillar(caster.x, caster.y + 40, th, { w: 22 + tier * 12, h: 200 + tier * 70, life: 600, delay: dur(120) });
  const hitAt = charge + dur(220);
  if (g.SFX) { SFX.ultCharge(tier); setTimeout(() => { if (SINGLE[type] || MANY[type]) { SFX.ultHit(st, tier); if (type !== 'burst' && type !== 'nova') setTimeout(() => SFX.support(type), dur(130)); } else SFX.support(type); }, hitAt); }
  const strike = (p, i, big) => {
    const t0 = charge + i * dur(55);
    if (s.move === 'shot') for (let j = 0; j < 3 + tier * 2; j++) FX.shot(caster.x, caster.y, p.x + rand(-16, 16), p.y + rand(-20, 20), th, { bit: s.bit, size: (s.size || 12) * z, delay: t0 + j * dur(28), arc: rand(-90, 120), spin: s.spin || 0, life: 230 });
    else if (s.move === 'sky') for (let j = 0; j < 3 + tier * 2; j++) FX.fall(p.x + rand(-34, 34), p.y + rand(-10, 20), th, { bit: s.bit, size: 15 * z, delay: t0 + j * dur(45), life: 250, from: 320 });
    else if (s.move === 'beam') for (let j = 0; j <= tier; j++) FX.line(caster.x, caster.y + (j - tier / 2) * 16, p.x, p.y, th, { width: 9 * z, delay: t0 + j * dur(50), life: 420 });
    else FX.line(caster.x, caster.y, p.x, p.y, th, { width: 5 * z, delay: t0 });
    setTimeout(() => {
      s.hit(p.x, p.y, th, Math.min(3, tier + 1), big ? z * 1.35 : z, d);
      FX.glow(p.x, p.y, th.c[0], (big ? 130 : 70) + tier * 18);
      FX.spark(p.x, p.y, th, (big ? 24 : 10) + tier * 8, { speed: 420 + tier * 70, size: 9 + tier * 2, life: 800 });
      FX.ring(p.x, p.y, th.c[1], (big ? 130 : 70) + tier * 20, { width: 14 });
      if (tier >= 1) setTimeout(() => s.hit(p.x, p.y, th, tier, z * .9, d), dur(150));
      if (tier >= 2 && big) { FX.pillar(p.x, p.y + 46, th, { w: 70, h: 460, life: 650 }); FX.rays(p.x, p.y, th.c[1], { n: 14, r: 240, life: dur(700), rainbow: tier >= 3 }); FX.ring(p.x, p.y, '#ffffff', 260, { delay: dur(120), width: 18, life: 700 }); }
    }, hitAt + i * dur(55));
  };
  if (SINGLE[type]) targets.slice(0, 1).forEach((p, i) => strike(p, i, true));
  else if (MANY[type]) { targets.forEach((p, i) => strike(p, i, false)); if (type !== 'multi') setTimeout(() => FX.ring(field.x, field.y, th.c[1], 240, { width: 22, life: 700 }), hitAt); }
  else {
    targets.forEach((p, i) => setTimeout(() => s.hit(p.x, p.y, th, tier, zoom(tier), d), hitAt + i * dur(40)));
    const mark = FX.ULT_MARK[type];
    const mt = { c: [mark[1], mark[2], '#ffffff'], bit: mark[0], g: -160 };
    allies.forEach((p, i) => {
      const t0 = charge + i * dur(60);
      FX.pillar(p.x, p.y + 38, mt, { w: 18 + tier * 8, h: 150 + tier * 50, delay: t0, life: 700 });
      FX.sigil(p.x, p.y + 36, mt, 36 + tier * 7, { delay: t0, style: 0 });
      FX.spark(p.x, p.y + 20, mt, 5 + tier * 3, { delay: t0, speed: 120, size: 9 + tier, life: 900, add: false });
      if (type === 'guard') FX.shot(p.x, p.y, p.x, p.y, mt, { bit: 'hex', size: 34 + tier * 7, delay: t0, life: 800, trail: false });
    });
  }
  // 型ごとの上乗せ
  const ex = (fn, wait = 0) => setTimeout(fn, hitAt + dur(wait)), pt = (c, b, g = -120) => ({ c, bit: b, g });
  const at0 = targets[0] || field;
  if (type === 'multi') targets.forEach((p, i) => ex(() => { FX.slash(p.x, p.y, th, -.7 + i * .35, 120 * z, { width: 8 * z }); FX.slash(p.x, p.y, th, .8 - i * .3, 110 * z, { width: 6 * z, delay: dur(40) }); }, i * 60));
  if (type === 'execute') {
    ex(() => { FX.flash('#000000', { alpha: .4, life: 320 }); FX.ring(at0.x, at0.y, '#ffffff', 170, { width: 5, life: 420 }); FX.ring(at0.x, at0.y, th.c[0], 100, { width: 6, life: 420 }); FX.slash(at0.x, at0.y, th, -.9, 360 * z, { width: 18 * z, life: 420 }); FX.slash(at0.x, at0.y, th, .9, 360 * z, { width: 18 * z, life: 420, delay: dur(90) }); }, 20);
  }
  if (type === 'drain') ex(() => { const gt = pt(['#3ee686', '#ff6b8f', '#ffffff'], 'drop'); allies.forEach((a, i) => { FX.shot(at0.x, at0.y, a.x, a.y, gt, { bit: 'drop', size: 13, life: 520, arc: -90, delay: dur(i * 50) }); FX.healFx(a.x, a.y, 0); }); }, 200);
  if (type === 'freeze') ex(() => { const it = pt(['#bfe9ff', '#ffffff', '#6bc4ff'], 'snow', 80); FX.flash('#cfeeff', { alpha: .35 }); for (let i = 0; i < 16; i++) FX.fall(field.x + rand(-170, 170), field.y + rand(-70, 90), it, { bit: 'snow', size: rand(9, 16), delay: dur(i * 35), from: 380, life: 520, spin: 3 }); targets.forEach(p => { FX.ring(p.x, p.y + 20, '#bfe9ff', 80, { squash: .4, width: 8 }); FX.spark(p.x, p.y, it, 10, { bit: 'snow', speed: 160, size: 11, add: false }); }); });
  if (type === 'curse') ex(() => { const ct = pt(['#8b3dff', '#e45cf0', '#f3d9ff'], 'skull', -220); FX.flash('#2a0050', { alpha: .45, life: 520 }); targets.forEach((p, i) => FX.spark(p.x, p.y, ct, 7, { bit: 'skull', speed: 120, size: 15, grav: -230, life: 1000, delay: dur(i * 40), add: false })); FX.rays(field.x, field.y, '#c58bff', { n: 10, r: 260, life: dur(700) }); });
  if (type === 'charge') ex(() => { const bt = pt(['#ffe65a', '#ffffff', '#ffbc0d'], 'bolt', 0); allies.forEach((a, i) => { FX.zap(a.x + rand(-30, 30), a.y - 260, a.x, a.y, bt, { delay: dur(i * 60), width: 4 }); FX.ring(a.x, a.y + 30, '#ffe65a', 60, { squash: .4, delay: dur(i * 60 + 80) }); FX.spark(a.x, a.y, bt, 8, { bit: 'bolt', speed: 150, size: 10, delay: dur(i * 60 + 80), grav: 0 }); }); }, 120);
  if (type === 'haste') ex(() => { const wt = pt(['#9bffd6', '#ffffff', '#4fe0b0'], 'swirl', 0); allies.forEach((a, i) => { for (let j = 0; j < 3; j++) FX.line(a.x - 90, a.y + (j - 1) * 20, a.x + 70, a.y + (j - 1) * 20, wt, { width: 5, life: 360, delay: dur(i * 50 + j * 40) }); FX.spark(a.x, a.y, wt, 6, { bit: 'swirl', speed: 140, size: 11, delay: dur(i * 50), grav: 0, add: false }); }); FX.speedlines('#9bffd6', { x: field.x, y: field.y, life: 700 }); }, 100);
  if (type === 'revive') ex(() => { const rt = pt(['#ffe27a', '#fffbe0', '#ffffff'], 'feather', 70); FX.flash('#fff6c8', { alpha: .45, life: 600 }); allies.forEach((a, i) => { FX.rays(a.x, a.y, '#ffe27a', { n: 12, r: 150, life: dur(800), delay: dur(i * 60) }); for (let j = 0; j < 4; j++) FX.fall(a.x + rand(-40, 40), a.y + rand(-20, 20), rt, { bit: 'feather', size: 13, delay: dur(i * 60 + j * 70), from: 300, life: 700, spin: 2 }); }); FX.ring(field.x, field.y, '#ffe27a', 260, { width: 20, life: 800 }); }, 60);
  setTimeout(() => { if (tier >= 1) FX.flash(th.c[1], { alpha: .28 + tier * .08 }); if (tier >= 2) FX.speedlines('#fff', { x: field.x, y: field.y }); }, hitAt);
  return hitAt;
};
g.FX = FX;
if (typeof module !== 'undefined') module.exports = FX;
})(typeof window !== 'undefined' ? window : globalThis);
