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
  book: '<path d="M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1Z" fill="#c79bf2"/><path d="M12 5v16" fill="none"/>',
};
A.ic = n => `<svg class="ic" viewBox="0 0 24 24" stroke="${N}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${IC[n]}</svg>`;

// 場面の背景（img/bg/ の絵）
A.scene = k => `<div class="bg sc-${k}"><img src="img/bg/${k}.webp" alt="" draggable="false"></div>`;
})(window);
