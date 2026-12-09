// 長押し：能力の吹き出しを出す。そのまま指を動かすと、仲間をつかんで編成の枠へ運べる
(function (g) {
const P = {};
const HOLD = 420, MOVE = 12;
let opt = null, el = null, timer = 0, start = null, state = '', tip = null, ghost = null, over = null, eat = 0;
const reset = () => {
  clearTimeout(timer); timer = 0; state = '';
  if (tip) tip.remove(); if (ghost) ghost.remove(); if (over) over.classList.remove('dropon');
  if (el) el.classList.remove('lifted');
  tip = ghost = over = el = null;
};
const showTip = () => {
  const html = opt.info(el); if (!html) return false;
  tip = document.createElement('div'); tip.id = 'lptip'; tip.innerHTML = html; document.body.appendChild(tip);
  const r = el.getBoundingClientRect(), h = tip.offsetHeight, w = tip.offsetWidth;
  tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = (r.top - h - 8 > 6 ? r.top - h - 8 : Math.min(innerHeight - h - 6, r.bottom + 8)) + 'px';
  return true;
};
const lift = e => {
  state = 'drag'; if (tip) { tip.remove(); tip = null; }
  ghost = el.cloneNode(true); ghost.id = 'lpghost'; ghost.removeAttribute('data-lp');
  const r = el.getBoundingClientRect(); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
  document.body.appendChild(ghost); el.classList.add('lifted'); follow(e);
};
const follow = e => {
  ghost.style.left = e.clientX - ghost.offsetWidth / 2 + 'px'; ghost.style.top = e.clientY - ghost.offsetHeight * 0.8 + 'px';
  const under = document.elementFromPoint(e.clientX, e.clientY), slot = under && under.closest('[data-slot]');
  if (over && over !== slot) over.classList.remove('dropon');
  over = slot; if (over) over.classList.add('dropon');
};
P.init = o => {
  opt = o;
  document.addEventListener('pointerdown', e => {
    reset();
    const t = e.target.closest('[data-lp]'); if (!t) return;
    el = t; start = { x: e.clientX, y: e.clientY }; state = 'wait';
    timer = setTimeout(() => { if (!el || !el.isConnected) return reset(); if (showTip()) { state = 'tip'; if (navigator.vibrate) navigator.vibrate(12); } }, HOLD);
  });
  document.addEventListener('pointermove', e => {
    if (!state) return;
    const far = Math.hypot(e.clientX - start.x, e.clientY - start.y) > MOVE;
    if (state === 'wait' && far) reset();
    else if (state === 'tip' && far && opt.canDrag(el)) lift(e);
    else if (state === 'drag') follow(e);
  });
  const end = e => {
    if (!state) return;
    const was = state, from = el, to = over;
    reset();
    if (was === 'wait') return;
    eat = Date.now() + 400; // 長押しのあとの「押した」は無効にする
    if (was === 'drag' && to && e.type === 'pointerup') opt.drop(from, to);
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  document.addEventListener('click', e => { if (Date.now() < eat) { eat = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  // 長押しが始まった後は画面を流さない
  document.addEventListener('touchmove', e => { if (state === 'tip' || state === 'drag') e.preventDefault(); }, { passive: false });
};
P.reset = reset;
g.PRESS = P;
})(window);
