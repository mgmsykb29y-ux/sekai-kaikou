// 背景・建物・アイコンの絵（すべてコードで描く）
(function (g) {
const A = g.A;
const N = '#1b1a3a';
const IC = {
  ink: '<path d="M12 2C12 2 4 11 4 15.5a8 6.5 0 0 0 16 0C20 11 12 2 12 2Z" fill="#46b4f5"/><path d="M8 15q0 3 3 4" fill="none" stroke="#fff"/>',
  paper: '<path d="M5 2h10l5 5v15H5Z" fill="#fffdf4"/><path d="M15 2v5h5M8 11h9M8 15h9M8 19h6" fill="none"/>',
  shiori: '<path d="M6 2h12v20l-6-5-6 5Z" fill="#e8485a"/><circle cx="12" cy="8" r="2.5" fill="#ffd964"/>',
  power: '<path d="M4 20 15 4l5-2-2 5L7 22Z" fill="#dfe6f5"/><path d="M4 14l7 6" fill="none" stroke-width="3"/>',
  home: '<path d="M2 12 12 3l10 9h-3v9H5v-9Z" fill="#ffb457"/><path d="M10 21v-6h4v6" fill="#7a4a22"/>',
  battle: '<path d="M3 3h4l12 14-3 3L3 7ZM21 3h-4L5 17l3 3L21 7Z" fill="#e8eefc"/><path d="M3 20l3-3M21 20l-3-3" fill="none" stroke-width="3"/>',
  team: '<circle cx="8" cy="9" r="4" fill="#8fe0a8"/><circle cx="17" cy="10" r="3.5" fill="#ffc9d6"/><path d="M1 21q0-8 7-8t7 8ZM13 21q0-7 5-7t5 7Z" fill="#8fc6ff"/>',
  summon: '<path d="M12 2 15 9l7 .5-5.5 4.5 2 7.500-6.5-4.2L5.500 21.500l2-7.500L2 9.500 9 9Z" fill="#ffd964"/>',
  book: '<path d="M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1Z" fill="#c79bf2"/><path d="M12 5v16" fill="none"/>',
};
A.ic = n => `<svg class="ic" viewBox="0 0 24 24" stroke="${N}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${IC[n]}</svg>`;

// 町の建物
const wrap = b => `<svg viewBox="0 0 100 92" stroke="${N}" stroke-width="2.4" stroke-linejoin="round"><ellipse cx="50" cy="84" rx="46" ry="7" fill="#0003" stroke="none"/>${b}</svg>`;
const win = (x, y) => `<path d="M${x} ${y + 12}v-7q5-9 10 0v7Z" fill="#ffe58a"/>`;
const BLD = {
  tower: `<path d="M32 84V36h36v48Z" fill="#8f79d6"/><path d="M24 38 50 4l26 34Z" fill="#d5455a"/><circle cx="50" cy="50" r="9" fill="#9ff0ff"/><path d="M42 84V70q8-12 16 0v14Z" fill="#4a2d6e"/>${win(36, 54)}${win(54, 54)}<path d="M50 4V0" /><circle cx="50" cy="5" r="4" fill="#ffd964"/>`,
  gate: `<path d="M10 84V30h18v54ZM72 84V30h18v54Z" fill="#b9b3a8"/><path d="M10 30v-8h5v5h4v-5h5v8ZM72 30v-8h5v5h4v-5h5v8Z" fill="#b9b3a8"/><path d="M28 84V46q22-24 44 0v38Z" fill="#2b2352"/><path d="M36 84V52q14-14 28 0v32Z" fill="#6ad0ff"/><path d="M42 70q8-14 16 0-8 8-16 0Z" fill="#fff" stroke="none"/><path d="M4 32h92" stroke-width="5"/><path d="M42 32h16v18l-8-6-8 6Z" fill="#d5455a"/>`,
  inn: `<path d="M18 84V44h64v40Z" fill="#f4dfb2"/><path d="M8 48 50 14l42 34Z" fill="#c9553a"/><path d="M18 62h64M34 48v36M66 48v36" stroke="#8a5a2e"/><path d="M43 84V66q7-9 14 0v18Z" fill="#7a4a22"/>${win(21, 66)}${win(69, 66)}${win(45, 30)}<path d="M72 30V14h10v24" fill="#9c8f86"/>`,
  library: `<path d="M14 84V40h72v44Z" fill="#cfe0f2"/><path d="M8 42 50 18l42 24Z" fill="#3c63b8"/><path d="M24 46v38M38 46v38M62 46v38M76 46v38" stroke="#fff" stroke-width="5"/><path d="M43 84V62h14v22Z" fill="#35406e"/><path d="M40 33q5-4 10 0 5-4 10 0v8q-5-3-10 1-5-4-10-1Z" fill="#fffdf4"/><path d="M6 84h88" stroke-width="5"/>`,
  forge: `<path d="M16 84V46h68v38Z" fill="#a9968a"/><path d="M10 50 34 24h40l16 26Z" fill="#4f7f55"/><path d="M62 28V8h14v26" fill="#6d5f58"/><path d="M30 84V60q16-16 32 0v24Z" fill="#33223a"/><path d="M40 84q-4-12 6-20 0 8 6 10 4-4 2-8 10 8 4 18Z" fill="#ff9d3c"/><circle cx="74" cy="64" r="8" fill="#ffd964"/>`,
};
A.building = k => wrap(BLD[k]);

// 場面の背景。w390×h600 を画面に合わせて切り抜く
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const sky = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".75" stop-color="${b}"/></linearGradient></defs><rect width="390" height="600" fill="url(#${id})"/>`;
const many = (n, seed, fn) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += fn(r, i); return s; };
const hill = (y, c) => `<path d="M0 ${y}Q100 ${y - 44} 200 ${y}T390 ${y - 8}V600H0Z" fill="${c}"/>`;
const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 20q2-16 18-13Q26-8 44 2q18-6 22 10 14 0 12 12H4Q-4 24 0 20Z" fill="#fff" opacity=".85"/>`;
const ground = (y, c1, c2) => `${hill(y, c1)}<path d="M0 ${y + 60}Q200 ${y + 24} 390 ${y + 60}V600H0Z" fill="${c2}"/>`;
const SCENE = {
  town: () => sky('#4fa8ee', '#cdeeff', 'g-town') + cloud(20, 40, 1) + cloud(290, 24, .8) + hill(130, '#7cc0a0') + hill(170, '#6fbf5b')
    + `<path d="M170 600Q150 470 190 400T195 170" fill="none" stroke="#e8cf9a" stroke-width="46" stroke-linecap="round"/><path d="M195 290Q120 270 60 230M195 290Q280 270 330 240M185 430Q110 440 60 470M190 430Q270 440 330 470" fill="none" stroke="#e8cf9a" stroke-width="28" stroke-linecap="round"/><ellipse cx="192" cy="330" rx="70" ry="38" fill="#efdcae"/>`
    + many(34, 7, r => { const x = r() * 390, y = 190 + r() * 400; return Math.abs(x - 190) < 60 ? '' : `<circle cx="${x}" cy="${y}" r="${5 + r() * 7}" fill="#3f9a4c"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#74c462"/>`; })
    + many(40, 11, r => `<circle cx="${r() * 390}" cy="${200 + r() * 400}" r="2.2" fill="${['#fff', '#ffe066', '#ff9ab0'][Math.floor(r() * 3)]}"/>`),
  gendai: () => sky('#5fb4f2', '#e4f6ff', 'g-gendai') + cloud(40, 60, 1) + cloud(260, 110, .8)
    + many(11, 3, (r, i) => { const x = i * 38 - 6, h = 90 + r() * 150; let s = `<rect x="${x}" y="${330 - h}" width="34" height="${h}" fill="${['#8fa6c8', '#a9bcd8', '#7f93b8'][i % 3]}"/>`; for (let y = 340 - h; y < 316; y += 18) s += `<path d="M${x + 6} ${y}h8v9h-8ZM${x + 20} ${y}h8v9h-8Z" fill="#e9f4ff"/>`; return s; })
    + `<path d="M40 330V120M350 330V140M40 140Q200 190 350 160" fill="none" stroke="#4a4f6a" stroke-width="5"/>` + ground(330, '#9aa3b5', '#b9bfcc') + `<path d="M0 450h390" stroke="#fff" stroke-width="6" stroke-dasharray="30 24"/>`,
  ikai: () => sky('#4a2f86', '#f2a8c8', 'g-ikai') + many(26, 5, r => `<path d="M${r() * 390} ${r() * 260}l14 4-4 18-14-4Z" fill="#fff" opacity="${.35 + r() * .5}"/>`)
    + `<g fill="none" stroke="#b8374a" stroke-width="10"><path d="M60 330V190M130 330V190M40 200h110M48 224h94"/><path d="M270 80v110M330 80v110M250 180h100M258 158h84" opacity=".7"/></g>` + ground(330, '#6a5c9e', '#7d6fb0'),
  makai: () => sky('#1c0b26', '#a32638', 'g-makai') + `<circle cx="300" cy="90" r="48" fill="#ffb199"/>` + many(12, 9, (r, i) => `<path d="M${i * 36 - 20} 340L${i * 36 + 5 + r() * 14} ${130 + r() * 130}L${i * 36 + 40} 340Z" fill="#3a1630"/>`) + ground(330, '#51203a', '#6b2b3e')
    + many(18, 2, r => `<path d="M${r() * 390} ${350 + r() * 230}l16 6-9 3 12 9" fill="none" stroke="#ff6a4d" stroke-width="2.5"/>`),
  shinkai: () => sky('#9fc4f5', '#fff6dc', 'g-shinkai') + `<g fill="none" stroke="#e5bd55" stroke-width="5"><circle cx="195" cy="150" r="100"/><circle cx="195" cy="150" r="72" opacity=".6"/></g>`
    + [30, 90, 300, 360].map((x, i) => `<rect x="${x - 17}" y="${110 + i % 2 * 50}" width="34" height="230" fill="#f4f1ea" stroke="#b9ae92" stroke-width="3"/><rect x="${x - 25}" y="${100 + i % 2 * 50}" width="50" height="16" fill="#e5bd55"/>`).join('') + ground(330, '#ddd6c4', '#efe9da'),
  tajigen: () => sky('#080a24', '#4b2a7a', 'g-tajigen') + many(90, 13, r => `<circle cx="${r() * 390}" cy="${r() * 420}" r="${r() * 1.8 + .4}" fill="#fff"/>`)
    + `<circle cx="90" cy="110" r="42" fill="#7b63d9"/><ellipse cx="90" cy="110" rx="72" ry="15" fill="none" stroke="#f0c75e" stroke-width="5"/><circle cx="320" cy="210" r="22" fill="#3fb6c9"/>`
    + many(14, 4, r => `<path d="M${r() * 390} ${120 + r() * 200}l22 5-6 28-22-5Z" fill="#f3ecff" opacity=".7"/>`) + ground(340, '#2b2358', '#3a2f6e'),
  summon: () => sky('#14102e', '#5a2f78', 'g-summon') + many(70, 21, r => `<circle cx="${r() * 390}" cy="${r() * 600}" r="${r() * 2 + .5}" fill="#ffe9a8" opacity="${r()}"/>`)
    + `<g fill="none" stroke="#f0c75e" opacity=".45" stroke-width="3"><circle cx="195" cy="220" r="170"/><circle cx="195" cy="220" r="140" stroke-dasharray="14 8"/><path d="M195 50 342 305H48ZM195 390 48 135h294Z"/></g>`,
};
const cache = {};
A.scene = k => cache[k] || (cache[k] = `<div class="bg"><svg viewBox="0 0 390 600" preserveAspectRatio="xMidYMid slice">${SCENE[k]()}</svg></div>`);
})(window);
