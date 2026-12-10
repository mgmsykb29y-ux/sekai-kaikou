// 効果音。音の素材は持たず、その場で作る（Web Audio）。派手な演出ほど層と余韻を重ねる
(function (g) {
const SFX = {};
let ac = null, out, wet, noiseBuf, last = {};
SFX.volume = 2; // 0=切 1=小 2=大
SFX.log = null; // テスト用
function init() {
  if (ac) return true;
  const AC = g.AudioContext || g.webkitAudioContext; if (!AC) return false;
  ac = new AC();
  out = ac.createGain(); const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 6; out.connect(comp); comp.connect(ac.destination);
  // 余韻（こだま）
  wet = ac.createGain(); const delay = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter();
  delay.delayTime.value = 0.13; fb.gain.value = 0.38; lp.type = 'lowpass'; lp.frequency.value = 3200;
  wet.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(out);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
// iPhone は画面に触れたときでないと音を出し始められない
const wanted = () => SFX.volume || (g.BGM && g.BGM.volume);
SFX.unlock = () => { if (!wanted() || !init()) return; if (ac.state !== 'running') ac.resume(); };
SFX.context = () => ac;
if (typeof document !== 'undefined') ['pointerdown', 'touchend', 'click'].forEach(t => document.addEventListener(t, SFX.unlock, true));

const env = (node, t, dur, vol, attack = 0.005, echo = 0) => {
  const gn = ac.createGain();
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  node.connect(gn); gn.connect(out);
  if (echo) { const e = ac.createGain(); e.gain.value = echo; gn.connect(e); e.connect(wet); }
};
// 音程のある音
const tone = (f, dur, { type = 'sine', vol = 0.2, at = 0, to, attack, echo } = {}) => {
  const t = ac.currentTime + at, o = ac.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  env(o, t, dur, vol, attack, echo); o.start(t); o.stop(t + dur + 0.05);
};
// 風・衝撃などの雑音
const noise = (dur, { vol = 0.2, at = 0, from = 2000, to, q = 1, type = 'bandpass', attack, echo } = {}) => {
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  s.connect(f); env(f, t, dur, vol, attack, echo); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
};
const boom = (v, at = 0, dur = 0.4) => { tone(130, dur, { vol: v, at, to: 34 }); noise(dur * .8, { vol: v * .8, at, from: 900, to: 90, type: 'lowpass' }); };
const chime = (notes, { step = 0.07, dur = 0.35, vol = 0.14, at = 0, type = 'triangle', echo = 0.5 } = {}) => notes.forEach((n, i) => tone(n, dur, { type, vol, at: at + i * step, echo }));
const sparkle = (n, v, at = 0) => { for (let i = 0; i < n; i++) tone(2000 + Math.random() * 2600, 0.12, { vol: v, at: at + i * 0.035, echo: 0.6 }); };

// 攻撃の型 → 音の仲間
const FAMILY = {
  slash: 'blade', twin: 'blade', dance: 'blade', scythe: 'blade', shuriken: 'blade', claw: 'blade',
  spear: 'pierce', arrow: 'bow', spike: 'pierce', feather: 'pierce', shard: 'glass',
  smash: 'heavy', shield: 'metal', fist: 'punch', charge: 'punch', drill: 'drill', piece: 'wood',
  flame: 'fire', petal: 'fire', bomb: 'blast', cannon: 'blast', ball: 'blast',
  beam: 'laser', flash: 'laser', light: 'holy', star: 'holy', cross: 'holy', orb: 'magic', moon: 'magic', dark: 'dark', ink: 'dark', chain: 'metal',
  water: 'water', bubble: 'bubble', potion: 'bubble', sound: 'song', bell: 'bell', drum: 'drum', thunder: 'thunder',
  ice: 'glass', snow: 'glass', rock: 'heavy', quake: 'heavy', wind: 'wind', curse: 'dark', whip: 'blade', heart: 'holy', comet: 'blast', rain: 'water', eye: 'laser',
  paper: 'paper', tag: 'paper', card: 'paper', ribbon: 'wind', line: 'water', firework: 'blast', leaf: 'wind', vine: 'wind', coin: 'coin', time: 'tick',
};
SFX.FAMILY = FAMILY;
const SWING = {
  blade: v => noise(0.14, { vol: v, from: 1200, to: 6000, q: 2 }),
  pierce: v => noise(0.1, { vol: v, from: 3000, to: 7000, q: 5 }),
  bow: v => { tone(320, 0.12, { type: 'triangle', vol: v, to: 150 }); noise(0.12, { vol: v * .6, at: 0.03, from: 2500, to: 5000, q: 4 }); },
  punch: v => noise(0.09, { vol: v * .7, from: 600, to: 1600 }),
  heavy: v => noise(0.18, { vol: v * .8, from: 300, to: 1100 }),
  metal: v => noise(0.16, { vol: v * .7, from: 500, to: 2000 }),
  drill: v => tone(180, 0.18, { type: 'sawtooth', vol: v * .5, to: 700 }),
  fire: v => noise(0.22, { vol: v, from: 400, to: 1800, type: 'lowpass' }),
  blast: v => tone(500, 0.16, { type: 'square', vol: v * .3, to: 120 }),
  laser: v => tone(1700, 0.16, { type: 'sawtooth', vol: v * .35, to: 300 }),
  holy: v => chime([1047, 1568], { step: 0.03, dur: 0.18, vol: v * .5, echo: 0.3 }),
  magic: v => tone(420, 0.2, { vol: v, to: 1300, echo: 0.3 }),
  dark: v => tone(220, 0.22, { type: 'sawtooth', vol: v * .4, to: 70 }),
  water: v => noise(0.18, { vol: v, from: 900, to: 300, q: 3 }),
  bubble: v => { tone(300, 0.09, { vol: v, to: 900 }); tone(420, 0.09, { vol: v * .8, at: 0.06, to: 1200 }); },
  song: v => chime([660, 880, 990], { step: 0.05, dur: 0.14, vol: v * .7, echo: 0.2 }),
  bell: v => { tone(1320, 0.4, { vol: v * .8, echo: 0.4 }); tone(1980, 0.3, { vol: v * .4 }); },
  drum: v => { tone(170, 0.2, { vol: v * 1.6, to: 80 }); noise(0.06, { vol: v * .6, from: 1500 }); },
  thunder: v => { noise(0.1, { vol: v, from: 6000, q: .5, type: 'highpass' }); tone(90, 0.16, { type: 'square', vol: v * .3, to: 40 }); },
  paper: v => { noise(0.07, { vol: v, from: 4000, q: 2 }); noise(0.07, { vol: v * .8, at: 0.06, from: 5200, q: 2 }); },
  wind: v => noise(0.22, { vol: v * .8, from: 800, to: 2600, q: 1.5, attack: 0.05 }),
  coin: v => { tone(1568, 0.08, { type: 'square', vol: v * .25 }); tone(2093, 0.22, { type: 'square', vol: v * .25, at: 0.06, echo: 0.3 }); },
  glass: v => sparkle(4, v * .5),
  wood: v => tone(520, 0.07, { type: 'triangle', vol: v * 1.3, to: 340 }),
  tick: v => { tone(1900, 0.03, { type: 'square', vol: v * .3 }); tone(1400, 0.03, { type: 'square', vol: v * .3, at: 0.08 }); },
};
const HIT = {
  blade: v => { noise(0.09, { vol: v, from: 5200, q: 1 }); tone(2400, 0.1, { type: 'triangle', vol: v * .35, to: 1200 }); },
  pierce: v => { noise(0.06, { vol: v, from: 6500, q: 2 }); tone(900, 0.08, { type: 'square', vol: v * .2, to: 200 }); },
  bow: v => { noise(0.05, { vol: v, from: 2600, q: 2 }); tone(260, 0.1, { type: 'triangle', vol: v, to: 90 }); },
  punch: v => { tone(190, 0.12, { vol: v * 1.4, to: 60 }); noise(0.05, { vol: v * .7, from: 1400 }); },
  heavy: v => boom(v * 1.2, 0, 0.26),
  metal: v => { boom(v, 0, 0.2); tone(740, 0.22, { type: 'square', vol: v * .22 }); tone(1113, 0.2, { type: 'square', vol: v * .16 }); },
  drill: v => { tone(640, 0.14, { type: 'sawtooth', vol: v * .35, to: 120 }); noise(0.12, { vol: v * .6, from: 2200 }); },
  fire: v => noise(0.24, { vol: v, from: 2400, to: 200, type: 'lowpass' }),
  blast: v => boom(v * 1.3, 0, 0.35),
  laser: v => { boom(v * .8, 0, 0.2); tone(900, 0.1, { type: 'square', vol: v * .2, to: 200 }); },
  holy: v => { chime([1319, 1760, 2637], { step: 0.025, dur: 0.22, vol: v * .5 }); },
  magic: v => { tone(700, 0.16, { vol: v, to: 180 }); sparkle(3, v * .3); },
  dark: v => { tone(120, 0.28, { type: 'sawtooth', vol: v * .6, to: 45 }); noise(0.2, { vol: v * .4, from: 500, to: 120, type: 'lowpass' }); },
  water: v => noise(0.24, { vol: v, from: 3200, to: 350, q: .8 }),
  bubble: v => tone(900, 0.08, { vol: v, to: 250 }),
  song: v => tone(1175, 0.16, { type: 'triangle', vol: v * .6, echo: 0.4 }),
  bell: v => { tone(1568, 0.35, { vol: v * .6, echo: 0.4 }); noise(0.04, { vol: v * .5, from: 3000 }); },
  drum: v => boom(v * 1.1, 0, 0.22),
  thunder: v => { noise(0.28, { vol: v * 1.2, from: 5000, to: 200, type: 'lowpass' }); boom(v, 0.02, 0.3); },
  paper: v => noise(0.08, { vol: v, from: 2800, q: 1 }),
  wind: v => noise(0.12, { vol: v, from: 3500, to: 1500, q: 2 }),
  coin: v => tone(2349, 0.14, { type: 'square', vol: v * .22, echo: 0.3 }),
  glass: v => { noise(0.08, { vol: v * .6, from: 7000, type: 'highpass' }); sparkle(5, v * .4); },
  wood: v => { tone(300, 0.09, { type: 'triangle', vol: v * 1.4, to: 150 }); noise(0.04, { vol: v * .5, from: 1800 }); },
  tick: v => { tone(1200, 0.05, { type: 'square', vol: v * .3 }); boom(v * .6, 0.03, 0.18); },
};
// 同じ音が一度に重なりすぎないようにしてから鳴らす
const play = (key, gap, fn) => {
  if (SFX.log) SFX.log.push(key);
  if (!SFX.volume || !ac || ac.state !== 'running') return;
  const now = ac.currentTime; if (now - (last[key] || -9) < gap) return; last[key] = now;
  out.gain.value = SFX.volume === 2 ? 0.75 : 0.35;
  fn();
};
const up = t => 0.75 + t * 0.25; // 段階が上がるほど大きく

// ---- 戦闘 ----
SFX.swing = (st, t = 0) => { const f = FAMILY[st] || 'punch'; play('s' + f, 0.07, () => { SWING[f](0.11 * up(t)); if (t >= 2) noise(0.2, { vol: 0.06, from: 600, to: 5000, q: 3 }); }); };
SFX.hit = (st, t = 0, crit) => { const f = FAMILY[st] || 'punch'; play('h' + f, 0.05, () => {
  HIT[f](0.17 * up(t));
  if (t >= 1) sparkle(1 + t, 0.035);
  if (t >= 2) boom(0.12 + t * 0.03, 0, 0.24);
  if (crit) { boom(0.25, 0, 0.3); tone(1760, 0.2, { type: 'square', vol: 0.09, echo: 0.5 }); tone(2637, 0.25, { type: 'triangle', vol: 0.1, at: 0.04, echo: 0.5 }); }
}); };
SFX.foe = boss => play('foe' + !!boss, 0.09, () => { if (boss) { boom(0.34, 0.1, 0.45); tone(95, 0.4, { type: 'sawtooth', vol: 0.15, to: 55 }); noise(0.2, { vol: 0.12, from: 1800, to: 300 }); } else { noise(0.08, { vol: 0.1, at: 0.1, from: 2200, to: 700, q: 2 }); tone(150, 0.1, { vol: 0.1, at: 0.1, to: 60 }); } });
SFX.heal = () => play('heal', 0.12, () => chime([784, 988, 1319], { step: 0.05, dur: 0.3, vol: 0.09, type: 'sine' }));
SFX.shatter = big => play('die' + !!big, 0.07, () => { if (big) { boom(0.5, 0, 0.9); noise(0.7, { vol: 0.2, from: 5000, to: 300, echo: 0.5 }); sparkle(12, 0.07, 0.1); } else { noise(0.16, { vol: 0.12, from: 3800, to: 900 }); sparkle(2, 0.05); } });
SFX.cutin = t => play('cut', 0.1, () => { noise(0.3, { vol: 0.16 * up(t), from: 300, to: 7000, q: 2, attack: 0.12 }); chime([523, 784, 1047].concat(t >= 2 ? [1568, 2093] : []), { step: 0.045, dur: 0.3, vol: 0.09 * up(t), type: 'square' }); if (t >= 2) boom(0.3, 0.22, 0.4); });
SFX.ultCharge = t => play('chg', 0.1, () => { tone(180, 0.42, { type: 'sawtooth', vol: 0.08 * up(t), to: 900 + t * 300, attack: 0.3 }); noise(0.42, { vol: 0.07, from: 500, to: 6000, attack: 0.35 }); });
SFX.ultHit = (st, t = 0) => play('ult', 0.12, () => {
  const f = FAMILY[st] || 'punch';
  boom(0.4 + t * 0.07, 0, 0.5 + t * 0.2); HIT[f](0.22 * up(t));
  noise(0.5 + t * 0.15, { vol: 0.14, from: 6000, to: 250, echo: 0.4 });
  if (t >= 1) { HIT[f](0.15); chime([523, 659, 784], { step: 0, dur: 0.6, vol: 0.07 * up(t), type: 'sawtooth' }); }
  if (t >= 2) { boom(0.35, 0.18, 0.7); sparkle(10, 0.07, 0.1); }
  if (t >= 3) chime([1047, 1319, 1568, 2093], { step: 0.06, dur: 0.6, vol: 0.09, at: 0.2 });
});
const SUP = {
  heal: [[523, 659, 784, 1047, 1319], 'triangle'], guard: [[294, 440, 587, 880], 'square'], rally: [[392, 523, 659, 988], 'triangle'],
  revive: [[392, 523, 659, 784, 1047, 1568], 'sine'], drain: [[880, 659, 523], 'triangle'], freeze: [[2093, 1760, 1319, 1047], 'sine'],
  curse: [[196, 185, 147, 98], 'sawtooth'], charge: [[659, 784, 988, 1319, 1760], 'square'], haste: [[523, 659, 784, 1047, 1319, 1568], 'triangle'],
  multi: [[1319, 1568], 'square'], execute: [[98, 73], 'sawtooth'],
};
SFX.SUP = SUP;
SFX.support = type => play('sup' + type, 0.15, () => { const [n, w] = SUP[type] || SUP.rally; chime(n, { step: type === 'haste' || type === 'charge' ? 0.04 : 0.07, dur: type === 'curse' || type === 'execute' ? 0.7 : 0.5, vol: 0.11, type: w }); if (type === 'freeze') sparkle(6, 0.05); if (type === 'curse' || type === 'execute') boom(0.2, 0, 0.5); });
SFX.yearSig = () => play('yearSig', 0.6, () => { boom(0.9, 0, 1.6); boom(0.7, 0.25, 1.3); boom(0.6, 0.55, 1.1); tone(70, 1.6, { type: 'sawtooth', vol: 0.18, to: 30 }); tone(880, 1.2, { type: 'triangle', vol: 0.1, at: 0.15, to: 440 }); tone(1320, 0.9, { type: 'sine', vol: 0.08, at: 0.35, to: 660 }); noise(1.4, { vol: 0.2, from: 5000, to: 120, q: 2, echo: 0.5 }); });
SFX.dread = () => play('dread', 0.4, () => { boom(0.7, 0, 1.4); boom(0.5, 0.35, 1.1); tone(55, 1.3, { type: 'sawtooth', vol: 0.2, to: 38 }); tone(58, 1.3, { type: 'sawtooth', vol: 0.14, to: 41 }); noise(1.1, { vol: 0.16, from: 2600, to: 90, q: 3, echo: 0.4 }); });
SFX.warning = () => play('warn', 0.5, () => { for (let i = 0; i < 3; i++) { tone(330, 0.22, { type: 'sawtooth', vol: 0.17, at: i * 0.3, to: 220 }); boom(0.2, i * 0.3, 0.2); } });
SFX.page = () => play('page', 0.12, () => { noise(0.28, { vol: 0.16, from: 500, to: 4200, q: 0.8 }); noise(0.12, { vol: 0.09, at: 0.2, from: 3000, to: 900 }); });
SFX.warp = () => play('warp', 0.5, () => { noise(1.0, { vol: 0.18, from: 200, to: 5000, q: 2, attack: 0.5 }); tone(90, 1.0, { type: 'sawtooth', vol: 0.07, to: 520, echo: 0.5 }); boom(0.3, 0.92, 0.5); });
SFX.march = () => play('march', 0.4, () => { for (let i = 0; i < 4; i++) noise(0.06, { vol: 0.12, at: i * 0.13, from: 700, to: 160, type: 'lowpass' }); });
SFX.fanfare = kind => play('fan', 0.3, () => {
  if (kind === 'hidden') { boom(0.42, 0, 0.8); chime([196, 185, 147], { step: 0.2, dur: 0.6, vol: 0.14, type: 'sawtooth' }); return; }
  const n = { chapter: [392, 523, 659, 784], clear: [523, 659, 784, 1047, 1319], part: [392, 523, 659, 784, 1047, 1319], rank: [440, 554, 659, 880, 1109], unlock: [659, 880, 1319] }[kind] || [523, 784];
  boom(0.22, 0, 0.4); chime(n, { step: 0.11, dur: 0.7, vol: 0.15 }); sparkle(10, 0.05, 0.35);
});
SFX.wave = () => play('wave', 0.2, () => chime([440, 660], { step: 0.09, dur: 0.2, vol: 0.1 }));
SFX.win = () => play('win', 0.5, () => { chime([523, 659, 784, 1047], { step: 0.11, dur: 0.3, vol: 0.14, type: 'square' }); chime([523, 659, 784, 1047, 1319], { step: 0, dur: 0.9, vol: 0.08, at: 0.46 }); sparkle(8, 0.05, 0.5); });
SFX.lose = () => play('lose', 0.5, () => chime([392, 330, 262, 196], { step: 0.2, dur: 0.5, vol: 0.13, type: 'triangle' }));

// ---- 画面の操作 ----
SFX.skill = () => play('sk', 0.06, () => { chime([988, 1319], { step: 0.06, dur: 0.22, vol: 0.12, type: 'triangle' }); noise(0.06, { vol: 0.05, from: 5000, to: 2500 }); });
SFX.link = n => play('lk' + Math.min(n, 6), 0.05, () => { noise(0.1, { vol: 0.09, from: 3500, to: 900 }); chime([784 * Math.pow(1.1225, Math.min(n, 6) - 1)], { step: 0, dur: 0.38, vol: 0.14, type: 'triangle' }); });
SFX.linkEnd = n => play('lke', 0.3, () => { boom(0.3, 0, 0.5); chime([784, 988, 1175, 1568, 1976].slice(0, n + 1), { step: 0.07, dur: 0.6, vol: 0.14 }); noise(0.5, { vol: 0.12, from: 6000, to: 400, echo: 0.4 }); });
SFX.doodle = k => play('dd' + k, 0.08, () => { noise(0.22, { vol: 0.16, from: k === 'tate' ? 2500 : 4200, to: 500 }); if (k === 'en') chime([523, 784, 1047], { step: 0.07, dur: 0.4, vol: 0.12 }); else { boom(0.2, 0, 0.3); tone(k === 'tate' ? 220 : 330, 0.2, { type: 'sawtooth', vol: 0.1, to: 120 }); } });
SFX.tap = () => play('tap', 0.04, () => tone(660, 0.06, { type: 'triangle', vol: 0.08, to: 880 }));
SFX.coin = () => play('coin', 0.05, () => HIT.coin(0.2));
SFX.charge = () => play('boost', 0.05, () => tone(900, 0.08, { vol: 0.1, to: 1500 }));
SFX.levelUp = () => play('lv', 0.1, () => { chime([523, 659, 784, 1047, 1319], { step: 0.045, dur: 0.18, vol: 0.12, type: 'square' }); });
SFX.claim = () => play('claim', 0.2, () => { for (let i = 0; i < 5; i++) tone(1600 + i * 180, 0.12, { type: 'square', vol: 0.06, at: i * 0.055 }); });

// ---- 召喚と進化 ----
const R = [0, [880, 1319], [659, 880, 1109, 1319], [523, 659, 784, 1047, 1319, 1568]];
SFX.bookTap = () => play('bk', 0.1, () => { tone(200, 0.15, { vol: 0.25, to: 90 }); noise(0.1, { vol: 0.12, from: 2500 }); });
SFX.gather = r => play('gather', 0.3, () => { noise(0.45, { vol: 0.09 + r * 0.02, from: 400, to: 5000, q: 3, attack: 0.35 }); tone(200, 0.45, { vol: 0.07, to: 800 + r * 200, attack: 0.3 }); });
SFX.upgrade = r => play('up', 0.1, () => { boom(0.3 + r * 0.05, 0, 0.45); chime(r === 3 ? [784, 988, 1175, 1568, 1976, 2349] : [659, 880, 1175, 1319], { step: 0.05, vol: 0.14, type: 'square' }); sparkle(r * 4, 0.06, 0.1); });
SFX.open = r => play('open', 0.3, () => { noise(0.8, { vol: 0.18, from: 300, to: 8000, echo: 0.5, attack: 0.3 }); boom(0.28 + r * 0.08, 0.38, 0.6); if (r === 3) sparkle(14, 0.07, 0.4); });
SFX.flip = r => play('flip', 0.03, () => { noise(0.05, { vol: 0.12, from: 3500 }); if (r >= 2) chime(R[r], { step: 0.03, dur: 0.2, vol: 0.08 + r * 0.02 }); else tone(520, 0.07, { type: 'triangle', vol: 0.08 }); });
SFX.reveal = r => play('reveal', 0.2, () => {
  boom(0.14 + r * 0.1, 0, 0.3 + r * 0.15);
  chime(R[r], { step: r === 3 ? 0.085 : 0.06, dur: 0.4 + r * 0.1, vol: 0.14, type: r === 3 ? 'square' : 'triangle' });
  if (r >= 2) sparkle(r * 4, 0.05, 0.15);
  if (r === 3) { chime([523, 659, 784, 1047, 1319], { step: 0, dur: 1.4, vol: 0.1, at: 0.55, type: 'sawtooth' }); boom(0.35, 0.55, 0.8); sparkle(18, 0.06, 0.6); }
});
SFX.heartbeat = () => play('beat', 1, () => { [0, 0.42, 0.78, 1.06].forEach((at, i) => { boom(0.3 + i * 0.08, at, 0.25); boom(0.18 + i * 0.05, at + 0.13, 0.2); }); noise(2.3, { vol: 0.09, from: 150, to: 6000, attack: 2.0 }); tone(55, 2.3, { type: 'sawtooth', vol: 0.09, to: 440, attack: 1.8 }); });
SFX.epic = () => play('epic', 1, () => { boom(0.6, 0, 1.2); noise(1.2, { vol: 0.2, from: 8000, to: 300, echo: 0.5 }); [[392, 494, 587, 784], [440, 554, 659, 880], [523, 659, 784, 1047, 1319]].forEach((n, i) => { chime(n, { step: 0, dur: i === 2 ? 1.8 : 0.32, vol: 0.09, at: 0.5 + i * 0.34, type: 'sawtooth' }); boom(0.3, 0.5 + i * 0.34, 0.4); }); chime([1047, 1319, 1568, 2093, 2637], { step: 0.09, dur: 0.6, vol: 0.1, at: 1.55, type: 'square' }); sparkle(30, 0.06, 0.7); });
SFX.star = i => play('star' + i, 0.02, () => tone(1319 * Math.pow(1.26, i), 0.2, { type: 'triangle', vol: 0.14, echo: 0.5 }));
SFX.confirm = () => play('confirm', 1, () => { noise(0.35, { vol: 0.3, from: 8000, to: 500 }); boom(0.55, 0.1, 0.9); chime([392, 523, 659, 784, 1047, 1319, 1568, 2093], { step: 0.07, dur: 0.6, vol: 0.12, at: 0.4, type: 'sawtooth' }); sparkle(20, 0.07, 0.5); });
SFX.evoCharge = (final, len) => play('evoc', 1, () => { tone(90, len, { type: 'sawtooth', vol: 0.12, to: final ? 760 : 520, attack: len * .8 }); noise(len, { vol: 0.1, from: 200, to: 6000, attack: len * .85 }); for (let t = 0, gap = 0.26; t < len - 1.3; t += gap, gap = Math.max(0.06, gap * .84)) tone(900 + t * 500, 0.07, { type: 'square', vol: 0.06, at: 1.3 + t }); });
SFX.evolve = final => play('evo', 0.5, () => {
  boom(0.55, 0, 0.9); noise(0.9, { vol: 0.22, from: 7000, to: 300, echo: 0.5 });
  chime([523, 659, 784, 1047], { step: 0.1, dur: 0.4, vol: 0.15, at: 0.12, type: 'square' });
  chime([659, 784, 1047, 1319], { step: 0, dur: 1.3, vol: 0.09, at: 0.55, type: 'sawtooth' });
  if (final) { boom(0.5, 0.38, 1.1); chime([784, 1047, 1319, 1568, 2093], { step: 0.09, dur: 0.7, vol: 0.13, at: 0.9, type: 'square' }); sparkle(22, 0.07, 0.4); }
});
SFX.count = () => play('count', 0.03, () => tone(1500, 0.035, { type: 'square', vol: 0.05 }));
g.SFX = SFX;
if (typeof module !== 'undefined') module.exports = SFX;
})(typeof window !== 'undefined' ? window : globalThis);
