// アイコン（コードで描く）と背景の表示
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
  menu: '<g fill="#c79bf2"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></g>',
  book: '<path d="M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1Z" fill="#c79bf2"/><path d="M12 5v16" fill="none"/>',
};
A.IC_IMG = { key: 1, hourglass: 1, chest: 1, rewrite: 1, sumi: 1, ink: 1, paper: 1, shiori: 1, power: 1 }; // 描き下ろし画像がある小アイコン（img/ui/ic_{名}.webp）
A.ic = n => A.IC_IMG[n] ? `<img class="ic icimg" src="img/ui/ic_${n}.webp" alt="">` : `<svg class="ic" viewBox="0 0 24 24" stroke="${N}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${IC[n]}</svg>`;

// ---- メニューの丸い飾り札（金の縁・色つきの盤・絵柄） ----
const MT = { play: ['#ee6b73', '#8d1b38'], grow: ['#62cd8d', '#1d6b45'], know: ['#66a2ee', '#233f94'], rec: ['#b185e6', '#4a2a8a'], event: ['#f6bd55', '#9a5a10'] };
const R = (a, c) => `<g transform="rotate(${a} 24 24)">${c}</g>`;
const MI = {
  summon: '<path d="M24 4l5.4 12 13 1.2-9.8 8.7 2.9 12.8L24 31.900 12.500 38.700l2.900-12.800L5.600 17.200l13-1.200z" fill="#ffd964"/><path d="M39 4v8M35 8h8M9 36v6M6 39h6" fill="none" stroke="#fff" stroke-width="2.200"/>',
  battle: '<path d="M8 5l7-1 22 24-4.500 4.500L7 11z" fill="#eef3ff"/><path d="M40 5l-7-1L11 28l4.500 4.500L40 11z" fill="#c9d4ee"/><path d="M6 41l8-8M42 41l-8-8" fill="none" stroke="#ffd964" stroke-width="4.500"/>',
  mats: '<path d="M10 4h20l9 9v31H10z" fill="#fffdf4"/><path d="M30 4v9h9" fill="none"/><path d="M24 19s-8 8.500-8 14a8 7 0 0 0 16 0c0-5.500-8-14-8-14z" fill="#46b4f5"/><path d="M19.500 33q0 3.500 3.500 4.500" fill="none" stroke="#fff" stroke-width="1.800"/>',
  trials: '<path d="M11 4h26v40l-13-9.500L11 44z" fill="#e8485a"/><path d="M24 11l3 6.200 6.800.8-5 4.600 1.400 6.700L24 26l-6.200 3.300 1.400-6.700-5-4.600 6.800-.8z" fill="#ffd964"/>',
  swarm: '<circle cx="14" cy="31" r="9.500" fill="#8fe0a8"/><circle cx="34" cy="31" r="9.500" fill="#ffc9d6"/><circle cx="24" cy="15" r="9.500" fill="#ffd964"/><g fill="#1b1a3a" stroke="none"><circle cx="11" cy="30" r="1.600"/><circle cx="17" cy="30" r="1.600"/><circle cx="31" cy="30" r="1.600"/><circle cx="37" cy="30" r="1.600"/><circle cx="21" cy="14" r="1.600"/><circle cx="27" cy="14" r="1.600"/></g>',
  hidden: '<path d="M9 5h30v38H9z" fill="#6a4a96"/><path d="M13 9h22v30H13z" fill="none" stroke="#ffd964" stroke-width="1.600"/><circle cx="24" cy="20" r="5.500" fill="#ffd964"/><path d="M21.500 23h5l1.600 11h-8.200z" fill="#ffd964"/>',
  tower: '<rect x="10" y="33" width="28" height="9" rx="1.500" fill="#c79bf2"/><rect x="14" y="23" width="20" height="9" rx="1.500" fill="#8fc6ff"/><rect x="18" y="13" width="12" height="9" rx="1.500" fill="#ffb457"/><path d="M24 2l4.500 8h-9z" fill="#ffd964"/>',
  team: '<circle cx="16" cy="15" r="7" fill="#8fe0a8"/><circle cx="33" cy="17" r="6" fill="#ffc9d6"/><path d="M3 41q0-15 13-15t13 15zM25 41q0-13 9-13t9 13z" fill="#8fc6ff"/>',
  charm: '<path d="M12 3h24v28l-12-8.500L12 31z" fill="#e8485a"/><path d="M24 23v6" fill="none" stroke-width="2.400"/><path d="M24 29l7 7-7 9-7-9z" fill="#7fe3ff"/><path d="M24 29l-3.500 7 3.500 9 3.500-9z" fill="#fff" stroke="none" opacity=".6"/>',
  shop: '<path d="M5 18h38l-4-12H9z" fill="#e8485a"/><path d="M5 18q4.700 7 9.500 0 4.700 7 9.500 0 4.700 7 9.500 0 4.700 7 9.500 0z" fill="#fffdf4"/><rect x="9" y="24" width="30" height="19" fill="#c8915a"/><rect x="20" y="30" width="9" height="13" fill="#5a3d2c"/><rect x="11.500" y="27" width="6" height="6" fill="#ffe9a8"/>',
  quest: '<path d="M10 5h28v33q0 5-5 5H10z" fill="#f8edd0"/><path d="M10 5q-4 0-4 4t4 4" fill="none"/><path d="M24 12v15" fill="none" stroke="#e8485a" stroke-width="5"/><circle cx="24" cy="35" r="3" fill="#e8485a" stroke="none"/>',
  expl: '<circle cx="24" cy="24" r="19" fill="#fffdf4"/><circle cx="24" cy="24" r="14" fill="none" stroke="#c8915a" stroke-width="1.600"/><path d="M24 9l6 15-6 15-6-15z" fill="#cfd8ee"/><path d="M24 9l6 15H18z" fill="#e8485a"/>',
  zukan: '<path d="M4 8q10-4 20 2 10-6 20-2v32q-10-4-20 2-10-6-20-2z" fill="#c79bf2"/><path d="M24 10v32" fill="none"/><g fill="#fff" stroke="none"><rect x="9" y="15" width="10" height="7" rx="1"/><rect x="9" y="26" width="10" height="7" rx="1"/><rect x="29" y="15" width="10" height="7" rx="1"/><rect x="29" y="26" width="10" height="7" rx="1"/></g>',
  person: '<rect x="8" y="5" width="32" height="38" rx="3" fill="#fffdf4"/><circle cx="24" cy="19" r="6.500" fill="#ffc9d6"/><path d="M12 39q0-10 12-10t12 10z" fill="#8fc6ff"/>',
  bond: '<path d="M24 9L9 36h30z" fill="none" stroke-width="2.400"/><circle cx="24" cy="9" r="7" fill="#ee6b73"/><circle cx="9" cy="36" r="7" fill="#62cd8d"/><circle cx="39" cy="36" r="7" fill="#66a2ee"/>',
  story: '<path d="M7 5h25v38H7z" fill="#fffdf4"/><path d="M12 13h14M12 19h14M12 25h9" fill="none"/><path d="M43 5L25 31l-3 9 8-3.500z" fill="#ffb457"/><path d="M25 31l5 6" fill="none"/>',
  ach: '<path d="M13 5h22v13a11 11 0 0 1-22 0z" fill="#ffd964"/><path d="M13 9H6q0 10 8 11M35 9h7q0 10-8 11" fill="none"/><rect x="21" y="29" width="6" height="7" fill="#ffd964"/><rect x="13" y="36" width="22" height="7" rx="1.500" fill="#c8915a"/>',
  sched: '<rect x="6" y="8" width="36" height="35" rx="4" fill="#fffdf4"/><path d="M6 17h36v-5q0-4-4-4H10q-4 0-4 4z" fill="#e8485a"/><path d="M15 4v8M33 4v8" fill="none" stroke-width="3"/><g fill="#1b1a3a" stroke="none"><circle cx="15" cy="26" r="2"/><circle cx="24" cy="26" r="2"/><circle cx="33" cy="26" r="2"/><circle cx="15" cy="35" r="2"/><circle cx="24" cy="35" r="2"/></g>',
  bell: '<path d="M24 5a11 11 0 0 0-11 11v8l-4.500 7h31L35 24v-8A11 11 0 0 0 24 5z" fill="#ffd964"/><path d="M19 37a5 5 0 0 0 10 0z" fill="#e8a02a"/>',
  menu: '<g fill="#fffdf4"><rect x="6" y="6" width="15" height="15" rx="4"/><rect x="27" y="6" width="15" height="15" rx="4"/><rect x="6" y="27" width="15" height="15" rx="4"/><rect x="27" y="27" width="15" height="15" rx="4"/></g>',
  rev: '<path d="M8 25a16 16 0 0 1 28-10" fill="none" stroke="#fff" stroke-width="4.500"/><path d="M40 25a16 16 0 0 1-28 10" fill="none" stroke="#fff" stroke-width="4.500"/><path d="M40 5v13H27zM8 43V30h13z" fill="#ffd964"/>',
  set: '<g fill="#cfd8ee">' + R(0, '<rect x="20" y="3" width="8" height="42" rx="2.500"/>') + R(45, '<rect x="20" y="3" width="8" height="42" rx="2.500"/>') + R(90, '<rect x="20" y="3" width="8" height="42" rx="2.500"/>') + R(135, '<rect x="20" y="3" width="8" height="42" rx="2.500"/>') + '<circle cx="24" cy="24" r="14"/></g><circle cx="24" cy="24" r="6" fill="#1b1a3a"/>',
  data: '<rect x="6" y="28" width="36" height="14" rx="3.500" fill="#cfd8ee"/><circle cx="35" cy="35" r="2" fill="#1b1a3a" stroke="none"/><path d="M24 4v20M15 15l9 10 9-10" fill="none" stroke="#46b4f5" stroke-width="5"/>',
  event: '<path d="M11 4v40" fill="none" stroke-width="3.500"/><path d="M11 7h28l-7 9.500 7 9.500H11z" fill="#e8485a"/><path d="M18 12l3 5-3 5" fill="none" stroke="#fff" stroke-width="2"/>',
  descent: '<path d="M6 6l24 24" fill="none" stroke="#ffb457" stroke-width="6"/><path d="M12 4l22 22" fill="none" stroke="#ffe27a" stroke-width="2.500"/><circle cx="33" cy="33" r="10.500" fill="#ffd964"/><path d="M33 26l1.800 4.600 5 .4-3.800 3.200 1.200 4.800-4.200-2.600-4.200 2.600 1.200-4.800-3.800-3.200 5-.4z" fill="#e8485a" stroke="none"/>',
  helper: '<circle cx="17" cy="14" r="7" fill="#ffc9d6"/><path d="M4 40q0-14 13-14t13 14z" fill="#8fe0a8"/><path d="M36 14v14M29 21h14" fill="none" stroke="#ffd964" stroke-width="5"/>',
  season: '<g fill="#ffc9d6">' + R(0, '<ellipse cx="24" cy="12" rx="6.500" ry="9"/>') + R(72, '<ellipse cx="24" cy="12" rx="6.500" ry="9"/>') + R(144, '<ellipse cx="24" cy="12" rx="6.500" ry="9"/>') + R(216, '<ellipse cx="24" cy="12" rx="6.500" ry="9"/>') + R(288, '<ellipse cx="24" cy="12" rx="6.500" ry="9"/>') + '</g><circle cx="24" cy="24" r="4.500" fill="#ffd964"/>',
  interlude: '<path d="M4 6h40v7H4z" fill="#a52a3a"/><path d="M6 13q10 9 4 29H6zM42 13q-10 9-4 29h4z" fill="#e8485a"/><path d="M19 42l5-16 5 16z" fill="#ffd964"/>',
  fest: '<path d="M24 4l5 10 11 1.500-8 7.500 2 11-10-5.500L14 34l2-11-8-7.500L19 14z" fill="#ffd964"/><circle cx="24" cy="43" r="2.500" fill="#e8485a" stroke="none"/>',
  launch: '<path d="M24 4l5 10 11 1.500-8 7.500 2 11-10-5.500L14 34l2-11-8-7.500L19 14z" fill="#ffd964"/><circle cx="24" cy="43" r="2.500" fill="#e8485a" stroke="none"/>',
  reader: '<path d="M24 4l5 10 11 1.500-8 7.500 2 11-10-5.500L14 34l2-11-8-7.500L19 14z" fill="#ffd964"/><circle cx="24" cy="43" r="2.500" fill="#e8485a" stroke="none"/>',
  extreme: '<path d="M24 4q-12 12-12 22a12 12 0 0 0 24 0q0-10-12-22z" fill="#ff6a3a"/><path d="M24 18q-6 7-6 12a6 6 0 0 0 12 0q0-5-6-12z" fill="#ffd964"/>',
  intro: '<path d="M24 42V22" fill="none" stroke-width="3"/><path d="M24 24q-14 0-16-14 14 0 16 14z" fill="#62cd8d"/><path d="M24 28q12 0 14-12-12 0-14 12z" fill="#8fe0a8"/>',
  reset: '<path d="M9 24a15 15 0 1 1 5 11" fill="none" stroke="#fff" stroke-width="4.500"/><path d="M5 34l2-13 11 7z" fill="#ffd964"/><path d="M24 15l2.500 6 6.500.5-5 4.200 1.600 6.300L24 28.500l-5.600 3.500 1.600-6.300-5-4.200 6.500-.5z" fill="#ffd964" stroke="none"/>',
};
A.UI = { summon: 1, battle: 1, mats: 1, trials: 1, swarm: 1, hidden: 1, tower: 1, team: 1, charm: 1, shop: 1, quest: 1, expl: 1, zukan: 1, person: 1, bond: 1, story: 1, ach: 1, sched: 1, bell: 1, menu: 1, rev: 1, set: 1, data: 1, event: 1, descent: 1, fest: 1, launch: 1, reader: 1, intro: 1, season: 1, interlude: 1, helper: 1, reset: 1, home: 1 }; // 画像がある札（img/ui/ui_{id}.webp）
A.mi = (k, t) => { const c = MT[t] || MT.play;
  const glyph = A.UI[k] ? `<image href="img/ui/ui_${k}.webp" x="12" y="11" width="40" height="40"/>` : `<g transform="translate(14 14) scale(.75)" stroke="#1b1a3a" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round">${MI[k] || ''}</g>`;
  return `<svg class="mi" viewBox="0 0 64 64"><defs><radialGradient id="mg-${t}" cx=".35" cy=".28" r=".95"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient><linearGradient id="mr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2bd"/><stop offset=".45" stop-color="#c8923a"/><stop offset="1" stop-color="#f4cd6a"/></linearGradient></defs><circle cx="32" cy="32" r="31" fill="#1b1a3a"/><circle cx="32" cy="32" r="29" fill="url(#mr)"/><circle cx="32" cy="32" r="25.500" fill="url(#mg-${t})" stroke="#1b1a3a" stroke-width="1.500"/><path d="M13 27a20 20 0 0 1 28-12" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>${glyph}</svg>`; };
A.MI_KEYS = Object.keys(MI);

// 場面の背景（img/bg/ の絵）
A.scene = k => `<div class="bg sc-${k}"><img src="img/bg/${k}.webp" alt="" draggable="false"></div>`;
})(window);
