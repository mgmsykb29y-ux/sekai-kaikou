// 召喚・進化・覚醒の見せ場。結果は core.js で先に決まっていて、ここは見せるだけ
(function (g) {
const SHOW = {};
const wait = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); wait.push(t); return t; };
const stopAll = () => { wait.splice(0).forEach(clearTimeout); FX.clear(); };
let el;
function stage(html, cls = '') {
  if (!el) { el = document.createElement('div'); el.id = 'show'; document.body.appendChild(el); }
  el.className = cls; el.innerHTML = `<div class="box">${html}</div>`; el.hidden = false; el.onclick = null;
  return el;
}
SHOW.close = () => { stopAll(); if (el) { el.hidden = true; el.innerHTML = ''; el.onclick = null; } };
const $ = q => el.querySelector(q);
const mid = (node, dy = 0) => { const r = node.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 + dy }; };
const TIER = { 1: { c: '#7fb8ff', th: { c: ['#4f8fe8', '#bfe0ff', '#ffffff'], bit: 'star', g: 40 } }, 2: { c: '#ffc928', th: FX.THEME.kin }, 3: { c: '#ff6bd6', th: { c: ['#ff4fa8', '#5fd8ff', '#ffe65a'], bit: 'star', g: 40 } } };
const stars = n => `<div class="stars">${Array.from({ length: n }, (_, i) => `<span style="animation-delay:${.55 + i * .22}s">★</span>`).join('')}</div>`;
const orb = a => `<span class="orb" style="--a:${D.ATTRS[a].color}">${D.ATTRS[a].name}</span>`;
const BK = n => `<img src="img/ui/bk_${['', 'silver', 'gold', 'rainbow'][n]}.webp" alt="">`;
const BOOK_OLD = `<svg viewBox="0 0 200 220"><path d="M30 22 Q30 10 44 10 H168 Q176 10 176 20 V186 Q176 194 168 194 H44 Q30 194 30 208 Z" fill="#3a2766" stroke="#f2c75a" stroke-width="6"/><path d="M30 208 Q30 196 44 196 H176 V212 H44 Q30 212 30 208 Z" fill="#fff3d6" stroke="#8a5f17" stroke-width="4"/><circle cx="103" cy="100" r="46" fill="none" stroke="#f2c75a" stroke-width="4"/><circle cx="103" cy="100" r="34" fill="none" stroke="#f2c75a" stroke-width="2" stroke-dasharray="6 5"/><path class="gem" d="M103 70 L112 91 L134 100 L112 109 L103 130 L94 109 L72 100 L94 91 Z"/><path d="M48 12 V194" stroke="#f2c75a" stroke-width="3"/><path class="mark" d="M132 194 h18 v24 l-9 -8 -9 8 Z"/></svg>`;

const CIRCLE = `<svg viewBox="-100 -100 200 200" fill="none" stroke="#ffe9a0"><circle r="96" stroke-width="2.5"/><circle r="86" stroke-width="1" stroke-dasharray="2 5"/><circle r="64" stroke-width="2"/><circle r="30" stroke-width="1.5"/><path d="M0 -86 L74 43 L-74 43 Z M0 86 L-74 -43 L74 -43 Z" stroke-width="1.6"/><g stroke-width="1.2">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0 -96 L5 -80 L0 -64 L-5 -80 Z"/>`).join('')}</g></svg>`;

// ---- 召喚 ----
// out: K.pull の結果、plan: K.showPlan の結果。終わると結果一覧を出し、done(again) を呼ぶ
SHOW.summon = (out, plan, { again, againOk, done, attr = '', picks = [], left = 99, limLeft = 99 }) => {
  stopAll();
  let step = 0, locked = false, skipping = false;
  const finalTier = TIER[plan.best];
  const shown = new Set();
  const results = () => {
    stopAll();
    const nearTxt = limLeft <= 10 && limLeft > 0 ? `限定の確定まで あと${limLeft}回` : left <= 10 && left > 0 ? `★3の確定まで あと${left}回` : '';
    stage(`<div class="title">召喚の結果</div>${nearTxt ? `<div class="nearline" style="--near:${(11 - Math.min(left, limLeft || 99)) / 10}">${nearTxt}</div>` : ''}<div class="resbook">${BK(Math.max(1, ...out.map(x => x.rarity)))}</div><div class="grid ${out.length > 1 ? '' : 'single'}">${out.map((x, i) => { const c = D.charById(x.id);
      return `<div class="cell r${x.rarity} reveal" style="--a:${D.ATTRS[c.attr].color};animation-delay:${i * .04}s"><div class="pic">${A.char(x.id, 0, 0)}</div>${orb(c.attr)}<span class="st"><span class="star">${'★'.repeat(x.rarity)}</span></span><span class="nm">${c.name}</span>${x.isNew ? '<span class="newbadge">NEW</span>' : `<span class="in">${x.bonus ? '紙+' + x.bonus : '突破' + x.lb}</span>`}</div>`; }).join('')}</div>
      <button class="btn pri wide" id="gok">OK</button><button class="btn wide" id="gagain" ${againOk ? '' : 'disabled'}>もう一度</button>`, 'sum result');
    $('#gok').onclick = e => { e.stopPropagation(); SHOW.close(); done(); };
    $('#gagain').onclick = e => { e.stopPropagation(); SHOW.close(); done(); again(); };
  };
  // 1体ずつの登場
  const showcase = (i, next) => {
    shown.add(i);
    if (out[i].rarity === 3) return epic(i, next);
    const x = out[i], c = D.charById(x.id), t = TIER[x.rarity], th = FX.THEME[c.attr], style = D.styleOf(c.id, 0, 0);
    stopAll();
    stage(`<div class="sunburst ${x.rarity === 3 ? 'rainbow' : ''}" style="--c:${t.c}"></div>
      ${x.rarity === 3 ? '<div class="band wait" id="bd">改稿確定　★3</div>' : ''}
      <div class="hero-pic dark" id="hp">${A.char(x.id, 0, 0)}</div>
      <div class="plate2 wait" id="pl">${x.isNew ? '<span class="newtag">NEW!</span>' : `<span class="newtag old">${x.bonus ? '紙+' + x.bonus : '限界突破 ' + x.lb}</span>`}
        ${stars(x.rarity)}<div class="nm2">${orb(c.attr)} ${c.name}</div><div class="form">${c.forms[0]}　／　攻撃：${FX.STYLES[style].name}</div></div>
      <div class="tapnext wait" id="tn">タップで次へ</div>`, `sum showcase r${x.rarity}`);
    const pic = $('#hp'); let ready = false;
    const P = () => mid(pic);
    FX.gather(P().x, P().y, t.th, 14 + x.rarity * 12, { r: 190, life: 420 });
    SFX.gather(x.rarity);
    later(() => {
      pic.classList.remove('dark'); pic.classList.add('pop-in');
      SFX.reveal(x.rarity);
      const p = P();
      FX.glow(p.x, p.y, t.c, 150 + x.rarity * 40);
      FX.ring(p.x, p.y, t.c, 130 + x.rarity * 45, { width: 14, life: 650 });
      FX.spark(p.x, p.y, t.th, 14 + x.rarity * 18, { speed: 260 + x.rarity * 120, size: 8 + x.rarity * 2, life: 1100 });
      if (x.rarity >= 2) FX.flash(t.c, { alpha: .35 + x.rarity * .08 });
      if (x.rarity === 3) { FX.confetti(110); FX.ring(p.x, p.y, '#ffffff', 340, { delay: 220, width: 20, life: 800 }); FX.speedlines('#fff', { x: p.x, y: p.y, life: 800 }); }
    }, 480);
    later(() => { const p = P(); FX.attack(style, { x: p.x - 120, y: p.y + 60 }, { x: p.x + 90, y: p.y - 40 }, th, Math.min(2, x.rarity - 1)); }, 1850);
    // 影が晴れてから、名前と★を出す
    later(() => { ['#pl', '#tn', '#bd'].forEach(k => { const n = $(k); if (n) n.classList.remove('wait'); }); for (let k = 0; k < x.rarity; k++) later(() => SFX.star(k), 330 + k * 220); }, 950);
    later(() => { ready = true; }, x.rarity === 3 ? 1900 : 1300);
    el.onclick = () => { if (ready) next(); };
  };
  // ★3だけの大登場：暗転と鼓動 → 影の大写し → 光の爆発 → 名乗り。途中で押すと爆発まで進む
  const epic = (i, next) => {
    const x = out[i], c = D.charById(x.id), t = TIER[3], th = FX.THEME[c.attr], style = D.styleOf(c.id, 0, 0);
    stopAll();
    stage(`<div class="e-dark"></div><div class="sunburst rainbow off" id="sb"></div>
      <div class="e-circle" id="ec">${CIRCLE}</div>
      <div class="e-final" id="ef">${A.char(x.id, 2, 0)}</div>
      <div class="e-cut" id="cut" style="--a:${D.ATTRS[c.attr].color}"><div class="e-sil">${A.char(x.id, 0, 0)}</div><b>この頁は、まだ誰も知らない</b></div>
      <div class="band wait" id="bd">改稿確定　★★★</div>
      <div class="hero-pic dark wait" id="hp">${A.char(x.id, 0, 0)}</div>
      <div class="plate2 wait" id="pl">${x.isNew ? '<span class="newtag">NEW!</span>' : `<span class="newtag old">${x.bonus ? '紙+' + x.bonus : '限界突破 ' + x.lb}</span>`}
        ${stars(3)}<div class="nm2">${orb(c.attr)} ${c.name}</div><div class="form">${c.forms[0]}　／　攻撃：${FX.STYLES[style].name}</div>
        ${x.isNew ? '<div class="e-voice typed" id="ev"></div>' : ''}</div>
      <div class="tapnext wait" id="tn">タップで次へ</div>`, `sum showcase r3 epic${FX.lite ? ' lite' : ''}`);
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H * .42;
    let burst = false, ready = false;
    const born = performance.now();
    const quake = k => { if (FX.lite) return; el.classList.remove('quake'); void el.offsetWidth; el.classList.add('quake'); };
    // 1. 鼓動と魔法陣
    SFX.heartbeat();
    [0, 420, 780].forEach((ms, k) => later(() => { FX.ring(cx, cy, '#ffffff', 90 + k * 70, { width: 6 + k * 4, life: 600 }); FX.gather(cx, cy, t.th, 24 + k * 14, { r: 260, life: 520 }); quake(); }, ms));
    // 2. 影の大写し
    later(() => { $('#cut').classList.add('on'); SFX.cutin(3); FX.speedlines('#fff', { x: cx, y: cy, life: 1000 }); }, 1100);
    later(() => { FX.pillar(cx, H, t.th, { w: 150, h: H, life: 1100 }); SFX.gather(3); }, 1850);
    // 3. 爆発
    const explode = () => {
      if (burst) return; burst = true; stopAll();
      el.classList.add('burst');
      $('#sb').classList.remove('off'); $('#cut').classList.remove('on'); $('#bd').classList.remove('wait');
      const pic = $('#hp'); pic.classList.remove('wait', 'dark'); pic.classList.add('pop-in');
      SFX.reveal(3); SFX.epic(); quake();
      FX.flash('#ffffff', { alpha: .95, life: 600 });
      const p = mid(pic);
      FX.rays(p.x, p.y, '#fff4c0', { n: 18, r: Math.max(W, H), life: 2600, rainbow: true });
      FX.sigil(p.x, p.y + pic.clientHeight * .42, t.th, 170, { life: 2600 });
      [0, 160, 320, 480].forEach((d, k) => FX.ring(p.x, p.y, ['#ffffff', '#ffe65a', '#ff4fa8', '#5fd8ff'][k], 240 + k * 80, { delay: d, width: 22 - k * 3, life: 900 }));
      FX.spark(p.x, p.y, t.th, 120, { speed: 720, size: 14, life: 1500 });
      FX.spark(p.x, p.y, { c: ['#fffaf0', '#ffe65a', '#ffffff'], bit: 'paper', g: 190 }, 46, { speed: 560, size: 13, life: 1800, add: false });
      FX.confetti(180); FX.speedlines('#fff', { x: p.x, y: p.y, life: 900 });
      // 左右と下から花火
      [[.16, .24, 350], [.84, .3, 620], [.22, .62, 900], [.8, .66, 1150], [.5, .14, 1400]].forEach(([a, b, d]) => later(() => { FX.spark(W * a, H * b, t.th, 36, { speed: 360, size: 9, life: 900 }); FX.glow(W * a, H * b, t.c, 90); SFX.star(2); }, d));
      later(() => FX.confetti(100), 1200);
      // 4. 名乗り
      later(() => {
        ['#pl', '#tn'].forEach(k => $(k).classList.remove('wait'));
        for (let k = 0; k < 3; k++) later(() => { SFX.star(k); quake(); }, 330 + k * 220);
        // 初めて出会った★3は、ひとこと話しかける
        const ev = $('#ev'); if (ev) { const txt = D.LORE[c.id][0]; let n = 0; const type = () => { if (n > txt.length) return; ev.textContent = txt.slice(0, n++); if (n % 3 === 1) SFX.star(0); later(type, 55); }; later(type, 900); }
      }, 650);
      later(() => FX.attack(style, { x: p.x - 140, y: p.y + 70 }, { x: p.x + 100, y: p.y - 50 }, th, 2), 1500);
      later(() => { ready = true; }, 2000);
      const drift = () => { FX.spark(Math.random() * W, H * (.55 + Math.random() * .35), t.th, 5, { speed: 60, size: 8, life: 1600, grav: -140 }); later(drift, 260); };
      later(drift, 1600);
    };
    later(explode, 2350);
    el.onclick = () => { if (!burst) { if (performance.now() - born > 500) explode(); } else if (ready) next(); };
  };
  // 裏向きの札を順にめくる。★3と初めての仲間は大きく登場
  // ★3の札の一部は、めくる前に色が昇格する（確率は低め。★3の出やすさは変わらない）
  const promo = out.map((x, i) => x.rarity === 3 && !(out.length === 10 && i === 9) && Math.random() < 0.22 ? (Math.random() < 0.6 ? 2 : 1) : 0), promoDone = new Set();

  // 同じ回に絆の組み合わせがそろったら、並んで登場する特別カット
  const bonds = D.BONDS.filter(b => b.need.every(id => out.some(x => x.id === id)));
  const bondCut = k => {
    if (skipping || k >= Math.min(2, bonds.length)) return results();
    const b = bonds[k];
    stopAll();
    stage(`<div class="sunburst" style="--c:#ffd66b"></div><div class="band" style="top:12%">ひみつの絆</div>
      <div class="bondpair">${b.need.map(id => `<div class="bp">${A.char(id, 2, 0)}<span>${D.charById(id).name}</span></div>`).join('<i>＋</i>')}</div>
      <div class="plate2" style="top:56%;bottom:auto"><div class="nm2">${b.name}</div><div class="form">${b.atk ? '攻撃 +' + Math.round(b.atk * 100) + '％　' : ''}${b.hp ? '体力 +' + Math.round(b.hp * 100) + '％' : ''}</div></div><div class="tapnext">タップで次へ</div>`, 'sum showcase r2 bondcut');
    SFX.upgrade(2); FX.flash('#ffd66b', { alpha: .5 });
    const c = { x: innerWidth / 2, y: innerHeight * .42 };
    FX.ring(c.x, c.y, '#ffd66b', 300, { width: 18, life: 800 }); FX.spark(c.x, c.y, TIER[2].th, 60, { speed: 520, size: 11, life: 1100 }); FX.confetti(70);
    let ok = false; later(() => { ok = true; }, 900);
    el.onclick = () => { if (ok) bondCut(k + 1); };
  };
  // 10連の最後の1枚：レア度が分からない札を、ゆっくり引いてめくる
  const lastIdx = out.length === 10 ? 9 : -1;
  const lastCard = (i, turn) => {
    const x = out[i], card = $('#f' + i); if (!card) return results();
    const hint = document.createElement('div'); hint.className = 'lasthint'; hint.innerHTML = '最後の1枚<small>ゆっくり引いてめくろう（タップでも）</small>'; el.querySelector('.box').appendChild(hint);
    card.classList.add('lastwait'); SFX.bookTap();
    let p = 0, start = null, moved = 0, busy = false, shown3 = false;
    const apply = v => {
      p = Math.max(0, Math.min(1, v)); card.classList.add('still');
      card.querySelector('.back').style.transform = `rotateY(${p * 180}deg)`; card.querySelector('.front').style.transform = `rotateY(${180 - p * 180}deg)`;
      if (p > .5 && !shown3) { shown3 = true; card.className = `flip r${x.rarity} last still${x.rarity === 3 ? ' mask' : ''}`; card.style.setProperty('--c', TIER[x.rarity].c); card.style.setProperty('--a', D.ATTRS[D.charById(x.id).attr].color); SFX.flip(x.rarity); }
    };
    const fin = () => {
      if (busy) return; busy = true; hint.remove();
      const t0 = performance.now(), from = p;
      const step = now => { if (!el || el.hidden || !el.contains(card)) return; const u = Math.min(1, (now - t0) / (1500 * (1 - from) + 200)); apply(from + (1 - from) * u * u * (3 - 2 * u)); if (u < 1) requestAnimationFrame(step); else done2(); };
      requestAnimationFrame(step);
    };
    const done2 = () => {
      card.classList.remove('still', 'lastwait'); card.querySelector('.back').style.transform = ''; card.querySelector('.front').style.transform = ''; card.classList.add('open');
      const pp = mid(card), t = TIER[x.rarity];
      FX.spark(pp.x, pp.y, t.th, 10 + x.rarity * 10, { speed: 160 + x.rarity * 80, size: 6 + x.rarity * 2 }); if (x.rarity >= 2) { FX.ring(pp.x, pp.y, t.c, 60 + x.rarity * 20); FX.glow(pp.x, pp.y, t.c, 60 + x.rarity * 20); FX.flash(t.c, { alpha: .25 + x.rarity * .1 }); }
      if (x.rarity === 3) later(() => { shown.add(i); showcase(i, () => turn(i + 1)); }, 800); else later(() => turn(i + 1), 1000);
    };
    const down = e => { if (busy) return; start = { x: e.clientX, y: e.clientY }; moved = 0; card.setPointerCapture && card.setPointerCapture(e.pointerId); };
    const move = e => { if (!start || busy) return; const d = Math.hypot(e.clientX - start.x, e.clientY - start.y); moved = Math.max(moved, d); apply(d / 150); };
    const up = () => { if (!start || busy) return; start = null; if (moved < 8) { apply(0); fin(); } else if (p > .5) fin(); else apply(0); };
    card.addEventListener('pointerdown', down); card.addEventListener('pointermove', move); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
  };
  const card3 = i => false;
  const cards = () => {
    stopAll();
    if (out.length === 1) return showcase(0, results);
    const board = () => stage(`<div class="title">ページから仲間が現れる</div><div class="grid">${out.map((x, i) => { const c = D.charById(x.id);
      const pv = promo[i] && !promoDone.has(i) ? promo[i] : x.rarity, hid = i === lastIdx && !card3(i); return `<div class="flip ${hid ? 'last' : 'r' + pv}" id="f${i}" style="--c:${hid ? '#b3a6e6' : TIER[pv].c};--a:${D.ATTRS[c.attr].color}"><div class="back">✦</div><div class="front">${A.char(x.id, 0, 0)}<span class="star">${'★'.repeat(x.rarity)}</span>${x.isNew ? '<span class="newbadge">NEW</span>' : ''}</div></div>`; }).join('')}</div><button class="btn small skipbtn">スキップ</button>`, 'sum cards');
    const bind = () => { $('.skipbtn').onclick = e => { e.stopPropagation(); skipping = true; skip(); }; };
    const flip = i => {
      const x = out[i], card = $('#f' + i);
      card.classList.add('open');
      SFX.flip(x.rarity);
      const p = mid(card), t = TIER[x.rarity];
      FX.spark(p.x, p.y, t.th, 6 + x.rarity * 7, { speed: 120 + x.rarity * 70, size: 5 + x.rarity * 2 });
      if (x.rarity >= 2) { FX.ring(p.x, p.y, t.c, 40 + x.rarity * 18); FX.glow(p.x, p.y, t.c, 40 + x.rarity * 20); }
    };
    const turn = i => {
      if (i >= out.length) return later(() => bondCut(0), 700);
      const x = out[i];
      if (i === lastIdx) return lastCard(i, turn);
      if (promo[i] && !promoDone.has(i)) {
        const card = $('#f' + i), p = mid(card); promoDone.add(i);
        card.classList.add('shine'); SFX.bookTap(); FX.gather(p.x, p.y, TIER[3].th, 40, { r: 140, life: 420 });
        later(() => {
          card.classList.remove('shine', 'r1', 'r2'); card.classList.add('r3', 'promoted'); card.style.setProperty('--c', TIER[3].c);
          SFX.upgrade(3); FX.flash(TIER[3].c, { alpha: .55 }); FX.ring(p.x, p.y, TIER[3].c, 200, { width: 16, life: 700 }); FX.spark(p.x, p.y, TIER[3].th, 40, { speed: 460, size: 11, life: 900 });
          const tag = document.createElement('div'); tag.className = 'promotag'; tag.textContent = '昇格！'; card.appendChild(tag);
        }, 520);
        later(() => turn(i), 1300);
        return;
      }
      // ★3と初めての仲間は、札を伏せたまま先に登場させる（中身が先に分からないように）
      if (x.rarity === 3 || x.isNew) {
        const card = $('#f' + i), p = mid(card);
        card.classList.add('shine'); SFX.bookTap();
        FX.gather(p.x, p.y, TIER[x.rarity].th, 12 + x.rarity * 6, { r: 80, life: 420 });
        later(() => showcase(i, () => { stopAll(); board(); bind(); for (let j = 0; j < i; j++) $('#f' + j).classList.add('open', 'still'); later(() => { flip(i); later(() => turn(i + 1), 450); }, 220); }), 520);
      } else { flip(i); later(() => turn(i + 1), x.rarity >= 2 ? 420 : 230); }
    };
    board(); bind(); later(() => turn(0), 350);
  };
  const skip = () => {
    const i = out.findIndex((x, k) => x.rarity === 3 && !shown.has(k));
    if (i >= 0) showcase(i, skip); else results();
  };
  const nearTxt0 = () => limLeft <= 10 && limLeft > 0 ? `限定の確定まで あと${limLeft}回` : left <= 10 && left > 0 ? `★3の確定まで あと${left}回` : '';
  // 本を開く前：色が昇格していく
  // 属性の召喚：銀・金の本の光は、その属性の色にそろえる（金と属性色が混ざって不自然に見えないように）。虹は虹のまま
  const glow = n => attr && n < 3 ? D.ATTRS[attr].color : TIER[n].c;
  const book = () => {
    stopAll();
    stage(`<div class="sunburst ${plan.colors[0] === 3 ? 'rainbow' : ''}" id="sb" style="--c:${glow(plan.colors[0])}"></div>
      <div class="bookwrap c${plan.colors[0]}" id="bk" style="--c:${glow(plan.colors[0])}">${BK(plan.colors[0])}</div>
      ${attr ? `<div class="attrhalo" style="--at:${D.ATTRS[attr].color}"><b>${D.ATTRS[attr].name}の召喚</b></div>` : ''}
      ${picks.length ? `<div class="spine">${picks.map(id => `<div class="sil" id="sil_${id}">${A.char(id, 0, 0)}</div>`).join('')}</div>` : ''}
      ${nearTxt0() ? `<div class="nearglow" style="--near:${(11 - Math.min(left, limLeft || 99)) / 10}">${nearTxt0()}</div>` : ''}
      <div class="up-text" id="ut"></div><div class="tapnext big2">本をタップ！</div><button class="btn small skipbtn">スキップ</button><button class="btn small skipall" id="skipall">結果へ直行</button>`, 'sum book');
    const bk = $('#bk'), bornBook = performance.now();
    const sparkle = () => { const p = mid(bk), t = TIER[plan.colors[step]]; FX.gather(p.x, p.y, t.th, 6 + plan.colors[step] * 5, { r: 150, life: 900 }); later(sparkle, 800); };
    sparkle();
    $('.skipbtn').onclick = e => { e.stopPropagation(); skipping = true; skip(); };
    $('#skipall').onclick = e => { e.stopPropagation(); skipping = true; results(); };
    el.onclick = () => {
      if (locked || performance.now() - bornBook < 450) return; // 押した指がそのまま本に届かないように
      const p = mid(bk);
      SFX.bookTap();
      bk.classList.remove('hit'); void bk.offsetWidth; bk.classList.add('hit');
      if (step < plan.colors.length - 1) {
        // 昇格
        locked = true; const n = plan.colors[++step], t = TIER[n];
        FX.gather(p.x, p.y, t.th, 40, { r: 220, life: 380 });
        SFX.gather(n);
        later(() => {
          bk.className = `bookwrap hit c${n}`; bk.style.setProperty('--c', glow(n)); bk.innerHTML = BK(n);
          const sb = $('#sb'); sb.style.setProperty('--c', glow(n)); sb.classList.toggle('rainbow', n === 3);
          $('#ut').innerHTML = '<b>昇格！</b>';
          SFX.upgrade(n);
          FX.flash(t.c, { alpha: .6 }); FX.ring(p.x, p.y, t.c, 260, { width: 20, life: 700 }); FX.spark(p.x, p.y, t.th, 50, { speed: 560, size: 12, life: 900 });
          locked = false;
        }, 420);
        return;
      }
      // 開く
      locked = true; bk.classList.add('opening');
      SFX.open(plan.best);
      out.filter(x => x.rarity === 3 && picks.includes(x.id)).forEach(x => { const n = $('#sil_' + x.id); if (n) { n.classList.add('rev'); n.style.setProperty('--a', D.ATTRS[D.charById(x.id).attr].color); } });
      FX.gather(p.x, p.y, finalTier.th, 50, { r: 240, life: 500 });
      later(() => {
        FX.pillar(p.x, innerHeight, finalTier.th, { w: 90 + plan.best * 30, h: innerHeight, life: 900 });
        FX.ring(p.x, p.y, finalTier.c, 320, { width: 24, life: 800 });
        FX.spark(p.x, p.y, { c: ['#fffaf0', finalTier.c, '#ffffff'], bit: 'paper', g: 200 }, 34, { speed: 520, size: 12, life: 1100, add: false });
        FX.flash(finalTier.c, { alpha: .7, life: 420 });
      }, 420);
      later(() => { if (!skipping) cards(); }, 1100);
    };
  };
  if (!plan.confirm) return book();
  // ★3確定の予告
  stage(`<div class="penslash"></div><div class="confirm"><span>虹のしおりが燃えあがる</span><b>改稿確定！</b></div>`, 'sum confirmcut');
  const c = { x: innerWidth / 2, y: innerHeight / 2 };
  SFX.confirm();
  later(() => { FX.slash(c.x, c.y, TIER[3].th, -.5, innerWidth * 1.5, { width: 30, bow: .05, life: 600 }); FX.flash('#fff', { alpha: .7 }); }, 150);
  later(() => { FX.spark(c.x, c.y, TIER[3].th, 80, { speed: 620, size: 13, life: 1300 }); FX.speedlines('#fff', { life: 900 }); }, 420);
  later(book, 1900);
};

// ---- 扉の演出（章の始まり・読了・解放など） ----
// list: { kind: chapter|clear|part|rank|unlock|hidden, kicker, title, sub, bg, art(HTML), short }
let card, cardTimer = [], queue = [];
const KIND = { chapter: { th: 'kin', ms: 3000 }, clear: { th: 'kin', ms: 2600, confetti: 110 }, part: { th: 'kin', ms: 3400, confetti: 160 }, rank: { th: 'shi', ms: 3000, confetti: 80 }, unlock: { th: 'sui', ms: 2400 }, hidden: { th: 'beni', ms: 2400 } };
SHOW.cardOpen = () => !!card && !card.hidden;
// 表示中に呼ばれたぶんは、後ろに並べて順に見せる
SHOW.cards = (list, done) => {
  if (!list.length) { if (done) done(); return; }
  const busy = SHOW.cardOpen();
  list.forEach((c, j) => queue.push({ c, done: j === list.length - 1 ? done : null }));
  if (!busy) nextCard();
};
const stopCard = () => { cardTimer.splice(0).forEach(clearTimeout); FX.clear(); };
function nextCard() {
    stopCard();
    const item = queue.shift();
    if (!item) { card.hidden = true; card.innerHTML = ''; card.onclick = null; return; }
    if (!card) { card = document.createElement('div'); card.id = 'scard'; document.body.appendChild(card); }
    const c = item.c;
    const advance = () => {
      stopCard();
      if (!item.done) return nextCard();
      const rest = queue.length; if (!rest) { card.hidden = true; card.innerHTML = ''; card.onclick = null; }
      item.done(); if (rest) nextCard();
    };
    const k = KIND[c.kind], th = FX.THEME[k.th], ms = c.short ? 1300 : k.ms + (c.from ? 900 : 0);
    card.hidden = false; card.className = c.kind + (c.from ? ' shift' : ''); card.style.setProperty('--ms', ms + 'ms');
    card.innerHTML = `${c.bg ? `<img class="back" src="img/bg/${c.bg}.webp" alt="">` : ''}${c.from ? `<img class="back old" src="img/bg/${c.from}.webp" alt="">` : ''}<div class="shade"></div><div class="rays"></div>
      ${c.art ? `<div class="art">${c.art}</div>` : ''}
      <div class="words"><small>${c.kicker}</small><b>${c.title}</b><i></i><p>${c.sub || ''}</p></div>
      <div class="leaf l"></div><div class="leaf r"></div><div class="tapnext">タップで進む</div>`;
    // 世界が変わるとき：前の景色が頁の中心へ吸い込まれる
    if (c.from) cardTimer.push(setTimeout(() => { SFX.warp(); FX.ring(innerWidth / 2, innerHeight / 2, '#fff', 300, { width: 14, life: 900 }); FX.speedlines('#fff', { x: innerWidth / 2, y: innerHeight / 2, life: 900 }); }, 500));
    SFX.page(); cardTimer.push(setTimeout(() => SFX.fanfare(c.kind), c.from ? 1350 : 280));
    const born = performance.now();
    cardTimer.push(setTimeout(() => {
      const x = innerWidth / 2, y = innerHeight * .5;
      FX.rate = 1; FX.ring(x, y, th.c[1], 240, { width: 18, life: 800 }); FX.spark(x, y, th, 46, { speed: 480, size: 11, life: 1300 });
      FX.spark(x, y, { c: ['#fffaf0', th.c[1], '#ffffff'], bit: 'paper', g: 160 }, 24, { speed: 380, size: 11, life: 1400, add: false });
      if (k.confetti) FX.confetti(k.confetti);
      if (c.kind === 'hidden') FX.flash('#d0213f', { alpha: .45, life: 600 });
    }, c.from ? 1450 : 360));
    cardTimer.push(setTimeout(advance, ms));
    // 出た直後の押し間違いで飛ばないように、少し待ってから受け付ける
    card.onclick = () => { if (performance.now() - born > 500) advance(); };
}
// ---- 進化 ----
// o: { oldHtml, newHtml, name, stage, br, attr, before, after, style, oldStyle }
SHOW.evolve = (o, fmt, done) => {
  stopAll();
  const final = o.stage === 2, th = FX.THEME[o.attr], col = D.ATTRS[o.attr].color;
  stage(`<div class="sunburst off" id="sb" style="--c:${col}"></div><div class="evo-title" id="t">${o.shu ? '朱入れ' : '進化'}</div>
    <div class="hero-pic" id="hp"><div id="old">${o.oldHtml}</div><div id="new" hidden>${o.newHtml}</div></div>
    <div class="evo-info"><div class="nm2" id="n">…</div><div class="huge" id="v">${fmt(o.before)}</div><div class="form" id="s"></div></div>
    <button class="btn pri wide" id="ok" hidden>OK</button><div class="tapnext" id="tp">タップで早送り</div>`, `evo ${final ? 'final' : ''}`);
  const pic = $('#hp'), oldEl = $('#old'), newEl = $('#new');
  const P = () => mid(pic);
  let revealed = false, finished = false;
  const finish = () => {
    if (finished) return; finished = true;
    $('#v').innerHTML = `${fmt(o.after)}<small>戦力 ${Math.round(o.after / o.before)}倍！</small>`;
    $('#ok').hidden = false; $('#tp').textContent = '';
  };
  const reveal = () => {
    if (revealed) return; revealed = true; stopAll();
    oldEl.hidden = true; newEl.hidden = false; pic.className = 'hero-pic pop-in';
    const p = P();
    el.classList.add('revealed');
    const sb = $('#sb'); sb.classList.remove('off'); sb.classList.toggle('rainbow', final);
    $('#t').textContent = o.shu ? '朱入れ！' : final ? '最終進化！' : '進化！'; $('#t').classList.add('stamp');
    SFX.evolve(final);
    $('#n').textContent = o.name;
    FX.flash('#fff', { alpha: .75, life: 500 });
    FX.glow(p.x, p.y, col, final ? 320 : 220, { life: 800 });
    FX.ring(p.x, p.y, th.c[1], final ? 340 : 230, { width: 22, life: 800 });
    FX.spark(p.x, p.y, th, final ? 90 : 55, { speed: final ? 700 : 480, size: final ? 15 : 11, life: 1400 });
    FX.sigil(p.x, p.y + 130, th, final ? 170 : 130, { life: 2600 });
    FX.speedlines('#fff', { x: p.x, y: p.y, life: 800 });
    if (final) {
      FX.pillar(p.x, p.y + 150, th, { w: 120, h: innerHeight, life: 1100 });
      later(() => { const q = P(); FX.ring(q.x, q.y, '#ffffff', 420, { width: 28, life: 900 }); FX.spark(q.x, q.y, FX.THEME.kin, 60, { speed: 640, size: 13, life: 1300, grav: 120 }); FX.confetti(140); }, 380);
    }
    let i = 0; const count = () => { i++; $('#v').textContent = fmt(o.before * Math.pow(o.after / o.before, i / 24)); SFX.count(); if (i < 24) later(count, 40); else {
      // 新しい攻撃のお披露目
      $('#s').innerHTML = o.shu ? `必殺が「<b>${o.shu}</b>」に！` : o.style === o.oldStyle ? `攻撃「${FX.STYLES[o.style].name}」が強化！` : `攻撃が「${FX.STYLES[o.oldStyle].name}」から「<b>${FX.STYLES[o.style].name}</b>」に！`;
      const q = P(); FX.attack(o.style, { x: q.x - 130, y: q.y + 80 }, { x: q.x + 100, y: q.y - 50 }, th, o.stage);
      finish(); } };
    later(count, 500);
  };
  // ためる → 影が入れ替わる → 弾ける
  const p = P();
  SFX.evoCharge(final, final ? 3.2 : 2.7);
  FX.sigil(p.x, p.y + 130, th, final ? 160 : 120, { life: 3400 });
  for (let i = 0; i < 5; i++) later(() => { const q = P(); FX.gather(q.x, q.y, th, (final ? 26 : 16) + i * 4, { r: 220, life: 600 }); if (i > 1) FX.ring(q.x, q.y, th.c[1], 90 + i * 25); }, i * 500);
  later(() => pic.classList.add('whiten'), 500);
  // 交互に見せる
  let flip = false, gap = 260;
  const flicker = () => { flip = !flip; oldEl.hidden = flip; newEl.hidden = !flip; gap = Math.max(60, gap * .84); later(flicker, gap); };
  later(flicker, 1300);
  later(reveal, final ? 3200 : 2700);
  el.onclick = e => {
    if (e.target.id === 'ok') { SHOW.close(); done(); return; }
    if (!revealed) reveal(); else if (!finished) { stopAll(); finish(); }
  };
};
// ---- 覚醒 ----
SHOW.awaken = (o, fmt, done) => {
  stopAll();
  const th = FX.THEME[o.attr], col = D.ATTRS[o.attr].color;
  stage(`<div class="sunburst rainbow off" id="sb" style="--c:${col}"></div><div class="evo-title">覚醒</div>
    <div class="hero-pic" id="hp">${o.html}</div><div class="evo-info"><div class="huge">覚醒 ${o.aw}</div><div class="nm2">戦力 ${fmt(o.before)} → ${fmt(o.after)}</div></div>
    <button class="btn pri wide" id="ok">OK</button>`, 'evo final');
  const pic = $('#hp'), p = mid(pic);
  FX.gather(p.x, p.y, th, 50, { r: 240, life: 600 });
  SFX.gather(3);
  FX.sigil(p.x, p.y + 130, th, 160, { life: 2400 });
  later(() => {
    $('#sb').classList.remove('off'); pic.classList.add('pop-in'); const q = mid(pic);
    SFX.evolve(false);
    FX.flash('#fff', { alpha: .65 }); FX.pillar(q.x, q.y + 150, FX.THEME.kin, { w: 100, h: innerHeight, life: 900 });
    FX.ring(q.x, q.y, th.c[1], 320, { width: 22, life: 800 }); FX.spark(q.x, q.y, th, 70, { speed: 600, size: 13, life: 1300 }); FX.confetti(70, { cols: [col, '#ffd54a', '#fff'] });
  }, 600);
  $('#ok').onclick = () => { SHOW.close(); done(); };
};
g.SHOW = SHOW;
})(window);
