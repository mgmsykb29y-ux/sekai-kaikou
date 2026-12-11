// 特別なボスの大技の演出。見せるだけで、当たる量は core.js が決める
// SIG.play(名前, { from: ボスの中心, targets: 仲間の中心, rect: 戦場の四角 }) → 命中するまでの時間(ms)
(function (g) {
const SIG = {};
const TAU = Math.PI * 2;
const th = (c, bit, grav = 200) => ({ c, bit, g: grav });
const each = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };
const rand = (a, b) => a + Math.random() * (b - a);
// 前ぶれ：ボスに力が集まる
const omen = (p, t) => {
  FX.gather(p.x, p.y, t, 46, { r: 190, size: 10, life: 800 });
  FX.sigil(p.x, p.y + 70, t, 130, { life: 1200, style: 2 });
  FX.glow(p.x, p.y, t.c[0], 190, { life: 900, alpha: .7 });
};
// 命中：全員の足元で弾ける
const burst = (targets, t, at, big) => targets.forEach((q, i) => {
  const d = at + FX.dur(i * 45);
  FX.ring(q.x, q.y + 16, t.c[1], big ? 110 : 80, { width: 12, delay: d, squash: .5 });
  FX.glow(q.x, q.y, t.c[0], big ? 120 : 80, { delay: d });
  FX.spark(q.x, q.y, t, big ? 26 : 16, { speed: 380, size: 11, delay: d });
});
const year = ({ from, targets, rect, hit }, c, bit) => {
  const t = th(c, bit, 260), cx = rect.left + rect.width * .5, cy = rect.top + rect.height * .5;
  each(10, i => FX.ring(cx, cy, i % 2 ? c[1] : c[0], 50 + i * 48, { width: 9, delay: FX.dur(500 + i * 90), life: 900, squash: .55 }));
  each(70, i => FX.fall(rect.left + rand(0, rect.width), rect.top, t, { bit, size: rand(12, 26), life: 600, delay: FX.dur(600 + i * 14), from: rect.height, spin: 4 }));
  each(8, i => FX.pillar(rect.left + rect.width * (.05 + i * .13), rect.bottom - 10, th([c[2], c[1], '#ffffff']), { w: 52, h: rect.height * .7, delay: hit - FX.dur(200) + FX.dur(i * 35) }));
  FX.flash(c[1], { alpha: .55, life: 520, delay: hit - FX.dur(120) });
  FX.glow(cx, cy, c[0], 520, { delay: hit - FX.dur(200), life: 1000 });
};
const FXS = {
  // 白い大波が画面を横切る
  tide({ from, targets, rect, hit }) {
    const t = th(['#3aa0ff', '#dff4ff', '#ffffff'], 'paper', 260); omen(from, t);
    each(9, k => each(7, i => {
      const y = rect.top + rect.height * (.28 + i * .11), d = FX.dur(480 + k * 55 + i * 12);
      FX.shot(rect.right + 40, y - 30, rect.left - 40, y + rand(-20, 40), t, { bit: k % 2 ? 'paper' : 'drop', size: 16, life: 520, delay: d, arc: 60, spin: 8 });
    }));
    burst(targets, t, hit, true);
  },
  // 地面から根が突き上げ、花びらが舞う
  roots({ from, targets, rect, hit }) {
    const t = th(['#7a3dd0', '#f0a8ff', '#fff0ff'], 'petal', 40); omen(from, t);
    each(46, i => FX.fall(rect.left + rand(0, rect.width), rect.top + rect.height * rand(.4, .9), t, { bit: 'petal', size: 10, life: 900, delay: FX.dur(rand(100, 900)), from: 300, spin: 5 }));
    targets.forEach((q, i) => each(3, k => {
      const x = q.x + (k - 1) * 26, d = hit - FX.dur(140) + FX.dur(i * 40 + k * 30);
      FX.line(x + rand(-30, 30), rect.bottom, x, q.y - 40, th(['#2a1250', '#8a4fd0', '#f0c8ff']), { width: 13, delay: d, life: 520 });
    }));
    burst(targets, t, hit, false);
  },
  // 巨大な黒い点が落ち、世界が一瞬止まる
  period({ from, targets, rect, hit }) {
    const t = th(['#ff1f4b', '#ffd34d', '#ffffff'], 'shard', 120); omen(from, t);
    const cx = rect.left + rect.width * .36, cy = rect.top + rect.height * .55;
    FX.rays(cx, cy, '#ff1f4b', { n: 18, r: 460, life: FX.dur(1500), speed: 1.4 });
    each(4, i => FX.ring(cx, cy, i % 2 ? '#ffd34d' : '#ff1f4b', 260 - i * 40, { width: 6, life: 700, delay: FX.dur(i * 150) }));
    FX.fall(cx, cy, th(['#05010a', '#1a0010', '#3a0018']), { bit: 'ball', size: 74, life: 520, delay: hit - FX.dur(520), from: 520, spin: 0, dx: 0 });
    each(14, i => { const a = i * TAU / 14; FX.zap(cx, cy, cx + Math.cos(a) * 300, cy + Math.sin(a) * 300, t, { width: 6, delay: hit + FX.dur(i % 3 * 50), life: 420 }); });
    FX.glow(cx, cy, '#ff1f4b', 420, { delay: hit, life: 700 });
    burst(targets, t, hit, true);
  },
  // 紙くずと墨の竜巻
  storm({ from, targets, rect, hit }) {
    const t = th(['#4a3a7a', '#d8ccff', '#14102c'], 'paper', -60); omen(from, t);
    each(80, i => { const y = rect.top + rect.height * rand(.25, .95), x = rect.left + rand(-40, rect.width * .8);
      FX.shot(x, y, x + rand(-90, 90), y - rand(60, 200), t, { bit: i % 3 ? 'paper' : 'shadow', size: rand(8, 16), life: 520, delay: FX.dur(rand(200, 1100)), arc: rand(-120, 120), spin: 12 }); });
    burst(targets, t, hit, false);
  },
  // 鎖が四方から締めつけ、咆哮の輪が広がる
  chains({ from, targets, rect, hit }) {
    const t = th(['#1f9a5a', '#b6ffcb', '#e8fff0'], 'ring', 300); omen(from, t);
    each(5, i => FX.ring(from.x, from.y, '#b6ffcb', 180 + i * 60, { width: 8, delay: FX.dur(300 + i * 110), life: 650 }));
    targets.forEach((q, i) => each(2, k => {
      const sx = k ? rect.right : rect.left, sy = rect.top + rect.height * (.2 + i * .14), d = hit - FX.dur(260) + FX.dur(i * 30);
      FX.line(sx, sy, q.x, q.y, th(['#3a4a44', '#9fb4aa', '#ffffff']), { width: 7, delay: d, life: 560 });
      each(6, n => FX.shot(sx + (q.x - sx) * n / 6, sy + (q.y - sy) * n / 6, q.x, q.y, t, { bit: 'ring', size: 9, life: 300, delay: d, trail: false }));
    }));
    burst(targets, t, hit, false);
  },
  // 万年筆の一閃
  stroke({ from, targets, rect, hit }) {
    const t = th(['#1a1440', '#ffd34d', '#fff6c8'], 'drop', 420); omen(from, t);
    const y = rect.top + rect.height * .55;
    FX.slash(rect.left + rect.width * .4, y, t, -.5, rect.width * 1.1, { width: 34, delay: hit - FX.dur(160), life: 520 });
    FX.slash(rect.left + rect.width * .4, y, th(['#ffd34d', '#fff6c8', '#ffffff']), .55, rect.width, { width: 20, delay: hit, life: 460 });
    each(40, () => FX.fall(rect.left + rand(0, rect.width * .8), y + rand(-80, 160), t, { bit: 'drop', size: rand(7, 15), life: 600, delay: hit + FX.dur(rand(0, 200)), from: 120, spin: 1 }));
    burst(targets, t, hit, true);
  },
  // 音の輪と音符
  rings({ from, targets, rect, hit }) {
    const t = th(['#ffb13d', '#ff6fb0', '#fff0d0'], 'note', -80); omen(from, t);
    each(9, i => FX.ring(from.x, from.y, t.c[i % 3], 90 + i * 55, { width: 5, delay: FX.dur(250 + i * 100), life: 800 }));
    each(40, i => FX.shot(from.x, from.y, rect.left + rand(0, rect.width * .6), rect.top + rect.height * rand(.2, .95), t, { bit: i % 4 ? 'note' : 'bell', size: 13, life: 560, delay: FX.dur(rand(250, 900)), arc: rand(-90, 90), spin: 4 }));
    burst(targets, t, hit, false);
  },
  // 砲弾の雨
  barrage({ from, targets, rect, hit }) {
    const t = th(['#0f6a8a', '#7fe8ff', '#ffffff'], 'ember', -120); omen(from, t);
    each(18, i => {
      const q = targets[i % targets.length] || from, x = q.x + rand(-45, 45), y = q.y + rand(-25, 30), d = hit - FX.dur(300) + FX.dur(i * 45);
      FX.shot(from.x, from.y - 60, x, y, th(['#123040', '#2f6070', '#bfefff']), { bit: 'ball', size: 14, life: 300, delay: d - FX.dur(150), arc: 170 });
      FX.glow(x, y, '#7fe8ff', 70, { delay: d + FX.dur(150) }); FX.spark(x, y, t, 12, { speed: 300, delay: d + FX.dur(150) });
    });
    burst(targets, t, hit, false);
  },
  // 上下から大顎が閉じる
  fangs({ from, targets, rect, hit }) {
    const t = th(['#8a1030', '#ff5a6e', '#ffe8ec'], 'spike', 200); omen(from, t);
    targets.forEach((q, i) => each(5, k => {
      const x = q.x + (k - 2) * 20, d = hit - FX.dur(200) + FX.dur(i * 25);
      FX.line(x, q.y - 110, x + (2 - k) * 5, q.y - 8, th(['#4a0818', '#ffe8ec', '#ffffff']), { width: 11, delay: d, life: 380 });
      FX.line(x + 10, q.y + 110, x + (2 - k) * 5, q.y + 8, th(['#4a0818', '#ffe8ec', '#ffffff']), { width: 11, delay: d, life: 380 });
    }));
    burst(targets, t, hit, true);
  },
  // しおりの赤い渦
  vortex({ from, targets, rect, hit }) {
    const t = th(['#d0213f', '#ffb13d', '#fff0d0'], 'tag', 0); omen(from, t);
    const cx = rect.left + rect.width * .34, cy = rect.top + rect.height * .58;
    each(70, i => { const a = i * .55, r = 300 - i * 3.4;
      FX.shot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .6, cx + Math.cos(a + 1.6) * r * .4, cy + Math.sin(a + 1.6) * r * .24, t, { bit: 'tag', size: 13, life: 460, delay: FX.dur(150 + i * 13), arc: 40, spin: 9 }); });
    each(3, i => FX.sigil(cx, cy, t, 190 - i * 50, { life: 1500, squash: .55, delay: FX.dur(i * 150), style: 2 }));
    burst(targets, t, hit, true);
  },
  // 活字のかたまりが降り注ぐ
  blocks({ from, targets, rect, hit }) {
    const t = th(['#4a4458', '#ffd34d', '#f4ecdc'], 'piece', 500); omen(from, t);
    each(44, i => FX.fall(rect.left + rand(0, rect.width * .75), rect.top + rect.height * rand(.4, .92), t, { bit: i % 3 ? 'piece' : 'frame', size: rand(14, 30), life: 420, delay: FX.dur(300 + i * 20), from: 460, spin: 2, dx: 0 }));
    burst(targets, t, hit, true);
  },
  // 地面が割れて白と黒の波が噴き上がる
  quake({ from, targets, rect, hit }) {
    const t = th(['#101018', '#ffffff', '#8aa0c8'], 'drop', 380); omen(from, t);
    each(6, i => FX.ring(rect.left + rect.width * .35, rect.bottom - 60, i % 2 ? '#ffffff' : '#3a3a58', 140 + i * 70, { width: 14, delay: FX.dur(350 + i * 90), life: 700, squash: .3 }));
    each(7, i => { const x = rect.left + rect.width * (.04 + i * .11);
      FX.zap(x, rect.bottom, x + rand(-60, 60), rect.top + rect.height * .4, t, { width: 6, delay: hit - FX.dur(180) + FX.dur(i * 35), life: 420 });
      FX.pillar(x, rect.bottom - 30, t, { w: 34, h: rect.height * .55, delay: hit + FX.dur(i * 30) }); });
    burst(targets, t, hit, false);
  },
  // 破れ栞の蛾：鱗粉と頁の切れ端が渦を巻いて降る
  moth({ from, targets, rect, hit }) {
    const t = th(['#d0213f', '#ffe9b0', '#fffaf0'], 'paper', 20); omen(from, t);
    each(70, i => { const a = i * .6, r = 60 + i * 5;
      FX.shot(from.x + Math.cos(a) * r * .5, from.y + Math.sin(a) * r * .3, rect.left + rand(0, rect.width * .8), rect.top + rect.height * rand(.3, .95), t, { bit: i % 3 ? 'paper' : 'petal', size: rand(9, 17), life: 620, delay: FX.dur(250 + i * 12), arc: rand(-110, 110), spin: 9 }); });
    each(5, i => FX.ring(from.x, from.y, i % 2 ? '#ffe9b0' : '#d0213f', 120 + i * 60, { width: 7, delay: FX.dur(300 + i * 110), life: 700, squash: .6 }));
    burst(targets, t, hit, false);
  },
  // 溢れ墨の大波：下から墨が噴き上がり、腕の影が伸びる
  flood({ from, targets, rect, hit }) {
    const t = th(['#1a1a6a', '#8a8aff', '#e8e8ff'], 'drop', 300); omen(from, t);
    each(8, i => { const x = rect.left + rect.width * (.04 + i * .12);
      FX.pillar(x, rect.bottom - 20, th(['#0a0a3a', '#3a3aa0', '#c8c8ff']), { w: 40, h: rect.height * (.35 + (i % 3) * .1), delay: FX.dur(300 + i * 70) });
      FX.line(x, rect.bottom, x + rand(-50, 50), rect.top + rect.height * .3, th(['#0a0a3a', '#6a6af0', '#ffffff']), { width: 9, delay: hit - FX.dur(200) + FX.dur(i * 30), life: 480 }); });
    each(40, () => FX.fall(rect.left + rand(0, rect.width * .8), rect.top + rect.height * rand(.2, .6), t, { bit: 'drop', size: rand(8, 16), life: 600, delay: hit + FX.dur(rand(0, 260)), from: 160, spin: 1 }));
    burst(targets, t, hit, true);
  },
  // 誤植の置き換え：活字のかけらがずれて入れ替わる
  typo({ from, targets, rect, hit }) {
    const t = th(['#e0a020', '#fff0b0', '#ffffff'], 'piece', 0); omen(from, t);
    each(46, i => { const x = rect.left + rand(0, rect.width * .8), y = rect.top + rect.height * rand(.25, .95);
      FX.shot(x, y, x + (i % 2 ? 1 : -1) * rand(40, 140), y + rand(-30, 30), t, { bit: i % 3 ? 'frame' : 'piece', size: rand(14, 28), life: 380, delay: FX.dur(260 + i * 16), arc: 0, spin: 3 }); });
    targets.forEach((q, i) => { FX.slash(q.x - 70, q.y - 20, th(['#ff3a3a', '#ffffff', '#ffffff']), 0, 150, { width: 12, delay: hit - FX.dur(120) + FX.dur(i * 40), life: 360 });
      FX.slash(q.x - 70, q.y + 20, th(['#ffe9b0', '#ffffff', '#ffffff']), 0, 150, { width: 8, delay: hit - FX.dur(60) + FX.dur(i * 40), life: 360 }); });
    burst(targets, t, hit, false);
  },
  // 白紙の閉門：左右から大きな頁が閉じ、罫線が地を縛る
  gate({ from, targets, rect, hit }) {
    const t = th(['#7a3dd0', '#f4eaff', '#ffffff'], 'paper', 120); omen(from, t);
    const cy = rect.top + rect.height * .5;
    [[rect.left, 1], [rect.right, -1]].forEach(([x0, dir]) => each(9, k => FX.line(x0 + dir * k * 8, rect.top + 20, x0 + dir * (rect.width * .42 - k * 4), rect.bottom - 20, th(['#d8c8f0', '#ffffff', '#ffffff']), { width: 22, delay: hit - FX.dur(380) + FX.dur(k * 20), life: 520 })));
    each(9, i => FX.line(rect.left, rect.top + rect.height * (.15 + i * .09), rect.right, rect.top + rect.height * (.15 + i * .09), th(['#4a2a8a', '#c8a8ff', '#ffffff']), { width: 3, delay: FX.dur(300 + i * 60), life: 800 }));
    FX.glow(rect.left + rect.width * .5, cy, '#f4eaff', 360, { delay: hit - FX.dur(100), life: 600 });
    burst(targets, t, hit, true);
  },
  // 視線の頁めくり：一つ目の光線が走り、頁が一斉にめくれる
  reader({ from, targets, rect, hit }) {
    const t = th(['#8b5bd1', '#f4eaff', '#ffffff'], 'paper', 120); omen(from, t);
    each(10, i => FX.line(from.x, from.y, rect.left + rect.width * (.05 + i * .1), rect.bottom - 10, th(['#6a2aa8', '#e8d0ff', '#ffffff']), { width: 8, delay: FX.dur(260 + i * 40), life: 520 }));
    each(40, i => FX.shot(rect.right - 20, rect.top + rand(0, rect.height), rect.left + rand(0, rect.width * .5), rect.top + rand(0, rect.height), t, { bit: 'paper', size: rand(12, 24), life: 520, delay: FX.dur(300 + i * 18), arc: rand(-80, 80), spin: 7 }));
    each(3, i => FX.ring(from.x, from.y, i % 2 ? '#ffffff' : '#8b5bd1', 90 + i * 70, { width: 6, delay: FX.dur(200 + i * 120), life: 700, squash: .8 }));
    burst(targets, t, hit, true);
  },
  // 綴じ目の王：糸が縦横に走って、頁ごと縛る
  king({ from, targets, rect, hit }) {
    const t = th(['#c8321e', '#ffd34d', '#fff6e0'], 'frame', 200); omen(from, t);
    each(9, i => FX.line(rect.left + rect.width * (.05 + i * .11), rect.top, rect.left + rect.width * (.05 + i * .11), rect.bottom, th(['#8a1a10', '#ffd34d', '#ffffff']), { width: 5, delay: FX.dur(260 + i * 50), life: 900 }));
    each(5, i => FX.line(rect.left, rect.top + rect.height * (.12 + i * .2), rect.right, rect.top + rect.height * (.12 + i * .2), th(['#8a1a10', '#ffd34d', '#ffffff']), { width: 5, delay: FX.dur(400 + i * 60), life: 900 }));
    targets.forEach((q, i) => each(6, k => FX.slash(q.x - 60, q.y - 40 + k * 16, th(['#ff5a3a', '#ffffff', '#ffffff']), 0, 120, { width: 6, delay: hit - FX.dur(100) + FX.dur(i * 30 + k * 20), life: 360 })));
    FX.glow(from.x, from.y, '#ffd34d', 300, { delay: hit - FX.dur(200), life: 600 });
    burst(targets, t, hit, true);
  },
  // 余白の月：月が満ち、光の輪が広がり、すべてが白む
  moon({ from, targets, rect, hit }) {
    const t = th(['#3d8fe0', '#ffe9a0', '#ffffff'], 'star', 100); omen(from, t);
    const cx = rect.left + rect.width * .5, cy = rect.top + rect.height * .4;
    each(7, i => FX.ring(cx, cy, i % 2 ? '#ffe9a0' : '#8ab8ff', 60 + i * 55, { width: 7, delay: FX.dur(250 + i * 100), life: 900, squash: .55 }));
    FX.glow(cx, cy, '#ffffff', 420, { delay: hit - FX.dur(300), life: 900 });
    each(36, i => FX.fall(rect.left + rand(0, rect.width), rect.top, t, { bit: 'star', size: rand(9, 16), life: 560, delay: FX.dur(300 + i * 22), from: rect.height * .9, spin: 2 }));
    burst(targets, t, hit, true);
  },
  // 索引の大樹：足元から根が突き上げ、番号札と葉が降りそそぐ
  tree({ from, targets, rect, hit }) {
    const t = th(['#3fae5a', '#d8ffb0', '#ffffff'], 'petal', 200); omen(from, t);
    each(8, i => FX.pillar(rect.left + rect.width * (.06 + i * .125), rect.bottom - 10, th(['#2a6a34', '#8fe08a', '#ffffff']), { w: 38, h: rect.height * (.45 + (i % 3) * .12), delay: FX.dur(260 + i * 70) }));
    each(40, i => FX.fall(rect.left + rand(0, rect.width), rect.top, t, { bit: i % 2 ? 'petal' : 'paper', size: rand(10, 20), life: 600, delay: FX.dur(320 + i * 20), from: rect.height * .9, spin: 3 }));
    each(4, i => FX.ring(from.x, from.y, i % 2 ? '#d8ffb0' : '#3fae5a', 90 + i * 70, { width: 7, delay: FX.dur(300 + i * 110), life: 800, squash: .55 }));
    FX.glow(rect.left + rect.width * .5, rect.bottom, '#d8ffb0', 360, { delay: hit - FX.dur(200), life: 700 });
    burst(targets, t, hit, true);
  },
  // 逆さ文字の梟：翠の大きな目が開き、左右反転した文字が降る
  owl({ from, targets, rect, hit }) {
    const t = th(['#3a9a6a', '#e8ffd0', '#ffffff'], 'paper', 260); omen(from, t);
    each(3, i => FX.ring(from.x, from.y, i % 2 ? '#e8ffd0' : '#3a9a6a', 70 + i * 90, { width: 9, delay: FX.dur(250 + i * 140), life: 900, squash: .8 }));
    each(46, i => FX.fall(rect.left + rand(0, rect.width), rect.top, t, { bit: 'paper', size: rand(12, 24), life: 600, delay: FX.dur(300 + i * 18), from: rect.height * .95, spin: -3 }));
    targets.forEach((q, i) => FX.glow(q.x, q.y - 30, '#e8ffd0', 90, { delay: hit - FX.dur(150) + FX.dur(i * 40), life: 500 }));
    burst(targets, t, hit, true);
  },
  // 空洞の紐騎士：蒼い栞の紐が走り、鎧の形に編まれて薙ぐ
  knight({ from, targets, rect, hit }) {
    const t = th(['#3a58c8', '#c8d8ff', '#ffffff'], 'frame', 200); omen(from, t);
    each(10, i => FX.line(from.x, from.y, rect.left + rand(0, rect.width), rect.top + rand(.4, 1) * rect.height, th(['#1a2a7a', '#8aa8ff', '#ffffff']), { width: 6, delay: FX.dur(250 + i * 45), life: 520 }));
    targets.forEach((q, i) => each(3, k => FX.slash(q.x - 80, q.y - 50 + k * 28, th(['#8aa8ff', '#ffffff', '#ffffff']), 0, 170, { width: 8, delay: hit - FX.dur(140) + FX.dur(i * 30 + k * 25), life: 400 })));
    FX.glow(from.x, from.y, '#c8d8ff', 300, { delay: hit - FX.dur(250), life: 600 });
    burst(targets, t, hit, true);
  },
  // 栞の鎖の釣り鐘：鐘が鳴り、金の輪が広がって鎖が降る
  bell({ from, targets, rect, hit }) {
    const t = th(['#e0a820', '#fff0a0', '#ffffff'], 'star', 120); omen(from, t);
    each(9, i => FX.ring(from.x, from.y, i % 2 ? '#fff0a0' : '#e0a820', 60 + i * 58, { width: 10, delay: FX.dur(280 + i * 105), life: 950, squash: .6 }));
    each(7, i => FX.line(rect.left + rect.width * (.08 + i * .14), rect.top, rect.left + rect.width * (.08 + i * .14), rect.bottom, th(['#8a6a10', '#ffe070', '#ffffff']), { width: 6, delay: FX.dur(420 + i * 55), life: 520 }));
    FX.flash('#fff0a0', { alpha: .5, life: 480, delay: hit - FX.dur(120) });
    FX.glow(rect.left + rect.width * .5, rect.top + rect.height * .45, '#ffffff', 460, { delay: hit - FX.dur(250), life: 900 });
    burst(targets, t, hit, true);
  },
  // 花冷えの吹雪：桜の花びらが渦を巻いて吹きつける
  sakura({ from, targets, rect, hit }) {
    const t = th(['#ff8fb8', '#ffe0ec', '#ffffff'], 'petal', 340); omen(from, t);
    each(80, i => FX.shot(rect.right, rect.top + rand(0, rect.height), rect.left + rand(0, rect.width * .6), rect.top + rand(0, rect.height), t, { bit: 'petal', size: rand(10, 20), life: 700, delay: FX.dur(250 + i * 12), arc: rand(-120, 120), spin: 8 }));
    each(4, i => FX.ring(from.x, from.y, i % 2 ? '#ffe0ec' : '#ff8fb8', 100 + i * 70, { width: 6, delay: FX.dur(250 + i * 110), life: 700, squash: .6 }));
    burst(targets, t, hit, false);
  },
  // 墨流しの涼風：短冊と水の筋が流れ、風鈴のような輪が広がる
  tanzaku({ from, targets, rect, hit }) {
    const t = th(['#3a5fc0', '#bfe0ff', '#ffffff'], 'paper', 220); omen(from, t);
    each(8, i => FX.line(rect.right, rect.top + rect.height * (.1 + i * .1), rect.left, rect.top + rect.height * (.2 + i * .09), th(['#1a2a6a', '#8ab8ff', '#ffffff']), { width: 8, delay: FX.dur(250 + i * 50), life: 560 }));
    each(30, i => FX.fall(rect.left + rand(0, rect.width), rect.top, t, { bit: 'paper', size: rand(12, 22), life: 560, delay: FX.dur(300 + i * 20), from: rect.height * .8, spin: 3 }));
    each(5, i => FX.ring(from.x, from.y, i % 2 ? '#ffffff' : '#5a8ae0', 80 + i * 65, { width: 5, delay: FX.dur(300 + i * 100), life: 800, squash: .5 }));
    burst(targets, t, hit, true);
  },
  // 稲穂の大薙ぎ：金の稲穂が横に薙ぎ、落ち葉が舞う
  inaho({ from, targets, rect, hit }) {
    const t = th(['#e0a020', '#ff7a30', '#fff0b0'], 'petal', 40); omen(from, t);
    targets.forEach((q, i) => each(4, k => FX.slash(q.x + 90, q.y - 30 + k * 18, th(['#ffcc40', '#ffffff', '#ffffff']), Math.PI, 220, { width: 10, delay: hit - FX.dur(150) + FX.dur(i * 30 + k * 25), life: 420 })));
    each(50, i => FX.shot(rect.right - 10, rect.top + rand(0, rect.height), rect.left + rand(0, rect.width * .5), rect.top + rand(0, rect.height), t, { bit: 'petal', size: rand(10, 20), life: 680, delay: FX.dur(260 + i * 14), arc: rand(-100, 100), spin: 9 }));
    burst(targets, t, hit, true);
  },
  // 白頁の雪崩：頁と雪が上から崩れ落ちる
  yuki({ from, targets, rect, hit }) {
    const t = th(['#9ad0ff', '#ffffff', '#e8f4ff'], 'star', 360); omen(from, t);
    each(60, i => FX.fall(rect.left + rand(0, rect.width), rect.top, t, { bit: i % 3 ? 'star' : 'paper', size: rand(10, 24), life: 520, delay: FX.dur(260 + i * 16), from: rect.height * .95, spin: 3 }));
    each(6, i => FX.pillar(rect.left + rect.width * (.08 + i * .16), rect.bottom - 20, th(['#6a9ae0', '#e8f4ff', '#ffffff']), { w: 44, h: rect.height * .5, delay: hit - FX.dur(100) + FX.dur(i * 40) }));
    FX.glow(rect.left + rect.width * .5, rect.top + rect.height * .5, '#e8f4ff', 380, { delay: hit - FX.dur(100), life: 700 });
    burst(targets, t, hit, true);
  },
  // 年版の大技：元の大技に、もう一段の大波・光の柱・全画面の閃光を重ねる
  yuki_y(o) { FXS.yuki(o); year(o, ['#c8a0ff', '#ffffff', '#6a40c0'], 'star'); },
  sakura_y(o) { FXS.sakura(o); year(o, ['#ff5a8a', '#fff0f4', '#9a1a4a'], 'petal'); },
  tanzaku_y(o) { FXS.tanzaku(o); year(o, ['#ff9a40', '#ffe0a0', '#c02a1a'], 'paper'); },
  inaho_y(o) { FXS.inaho(o); year(o, ['#8a4cff', '#e8d0ff', '#2a1a6a'], 'petal'); },
};
SIG.names = Object.keys(FXS);
SIG.play = (name, o) => {
  const hit = FX.dur(1200);
  (FXS[name] || FXS.storm)(Object.assign({ hit }, o));
  return hit;
};
g.SIG = SIG;
if (typeof module !== 'undefined') module.exports = SIG;
})(typeof window !== 'undefined' ? window : globalThis);
