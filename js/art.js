// 仮の絵（画像ができた姿は img/c/ の画像に自動で差し替わる）
(function (g) {
const A = {};
const O = '#1d1b3a';
A.svg = (shape, color, stage = 0, extra = '') => {
  const p = [];
  const s = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round"`;
  const el = (tag, attr, fill = color) => p.push(`<${tag} ${attr} fill="${fill}" ${s}/>`);
  if (stage >= 2) p.push(`<circle cx="50" cy="48" r="46" fill="none" stroke="#ffd54a" stroke-width="3" stroke-dasharray="6 6"/>`);
  if (stage >= 1) el('path', 'd="M30 52 L4 30 L10 54 L2 66 L30 70 Z M70 52 L96 30 L90 54 L98 66 L70 70 Z"', stage >= 2 ? '#fff3c4' : '#e9e6f5');
  const skin = '#ffe0c2';
  if (shape === 'human') {
    el('path', 'd="M34 92 L38 60 H62 L66 92 Z"');
    el('circle', 'cx="50" cy="40" r="25"', skin);
    el('path', 'd="M25 42 Q22 12 50 13 Q78 12 75 42 Q64 24 50 30 Q38 22 25 42 Z"');
  } else if (shape === 'robot') {
    el('rect', 'x="32" y="62" width="36" height="28" rx="5"');
    el('rect', 'x="23" y="20" width="54" height="44" rx="8"', '#eef2f7');
    el('rect', 'x="30" y="32" width="40" height="18" rx="9"');
    el('circle', 'cx="50" cy="12" r="5"');
  } else if (shape === 'box') {
    el('rect', 'x="24" y="24" width="52" height="60" rx="12"');
    el('rect', 'x="33" y="66" width="34" height="6" rx="3"', O);
    el('rect', 'x="30" y="82" width="12" height="10" rx="3"'); el('rect', 'x="58" y="82" width="12" height="10" rx="3"');
  } else if (shape === 'jelly') {
    el('path', 'd="M18 62 Q16 18 50 18 Q84 18 82 62 Q74 56 68 66 L70 90 Q60 82 58 66 Q50 74 42 66 L38 90 Q30 80 32 66 Q26 56 18 62 Z"');
  } else if (shape === 'bat') {
    el('path', 'd="M30 46 L4 28 Q8 56 2 72 Q18 62 24 74 L40 62 Z M70 46 L96 28 Q92 56 98 72 Q82 62 76 74 L60 62 Z"');
    el('path', 'd="M30 30 L28 10 L44 24 H56 L72 10 L70 30 Q82 70 50 78 Q18 70 30 30 Z"');
  } else { // beast / cat
    el('path', 'd="M22 40 L20 10 L42 26 Z M78 40 L80 10 L58 26 Z"');
    el('ellipse', 'cx="50" cy="56" rx="34" ry="32"');
    el('ellipse', 'cx="50" cy="68" rx="20" ry="15"', '#fff6ea');
    el('ellipse', 'cx="34" cy="88" rx="9" ry="6"'); el('ellipse', 'cx="66" cy="88" rx="9" ry="6"');
  }
  const ey = { human: 43, robot: 41, box: 45, jelly: 44, bat: 45, beast: 52, cat: 52 }[shape] || 48;
  p.push(`<g class="eyes"><ellipse cx="40" cy="${ey}" rx="4.5" ry="6" fill="${O}"/><ellipse cx="60" cy="${ey}" rx="4.5" ry="6" fill="${O}"/><circle cx="41.5" cy="${ey - 2}" r="1.8" fill="#fff"/><circle cx="61.5" cy="${ey - 2}" r="1.8" fill="#fff"/></g>`);
  if (shape !== 'robot' && shape !== 'box') p.push(`<path d="M45 ${ey + 11} Q50 ${ey + 16} 55 ${ey + 11}" fill="none" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/>`);
  if (stage >= 2) el('path', 'd="M34 16 L36 2 L44 10 L50 0 L56 10 L64 2 L66 16 Z"', '#ffd54a');
  return `<svg viewBox="-2 -4 104 102" ${extra}>${p.join('')}</svg>`;
};
A.isShu = () => false;
// plain：朱入れしていても、元の姿で描く
A.char = (id, stage = 0, br = 0, plain = false) => {
  const c = D.charById(id), shu = !plain && stage === 2 && A.isShu(id);
  // 朱の絵（id_3）がまだ無い間は、今の絵に朱の光をつける
  const key = shu && D.IMAGES.includes(id + '_3') ? id + '_3' : id + '_' + stage + (br && stage === 2 ? 'b' : '');
  if (D.IMAGES.includes(key)) return `<img src="img/c/${key}.webp" alt="${c.name}" draggable="false"${shu ? ' class="shuimg"' : ''}>`;
  return A.svg(c.shape, br && stage === 2 ? '#3a2d52' : D.ATTRS[c.attr].color, stage);
};
// まだ会っていない仲間の影絵（img/s/ は tools/silhouette.py で作る）
A.shadow = id => `<img src="img/s/${id}.webp" alt="" draggable="false">`;
A.enemy = e => D.IMAGES.includes(e.img)
  ? `<img src="img/c/${e.img}.webp" alt="${e.name}" draggable="false">`
  : A.svg(e.shape, D.ATTRS[e.attr].color, e.boss ? 1 : 0, 'class="foe"');
A.hero = (gender, rank = 0) => {
  const stage = rank >= 3 ? 2 : rank >= 1 ? 1 : 0, key = 'hero' + gender + '_' + stage;
  if (D.IMAGES.includes(key)) return `<img src="img/c/${key}.webp" alt="主人公" draggable="false">`;
  return A.svg('human', gender === 'f' ? '#35406e' : '#2b2f45', stage);
};
g.A = A;
})(window);
