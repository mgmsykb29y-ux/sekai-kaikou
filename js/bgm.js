// 音楽。曲は下の譜面からその場で鳴らす（素材ファイルは持たない）
// 章を足すときは、章の id の曲を TRACKS に足す
(function (g) {
const BGM = {};
BGM.volume = 2; // 0=切 1=小 2=大
// mel: 1小節を8分音符で区切る（4拍子は8個、3拍子は6個）。'.'休み '-'のばす
// lead/pad/bass: 音色。drum: x=太鼓 s=小太鼓 h=刻み。arp: 和音を分けて鳴らす順
const T = (bpm, chords, mel, o = {}) => Object.assign({ bpm, beats: 4, chords: chords.split(' '), mel: mel.split('|').map(b => b.trim().split(/\s+/)), lead: 'triangle', pad: 'sine', bass: 'triangle', drum: '', arp: '', leadVol: 1, padVol: 1 }, o);
const TRACKS = {
  title: T(76, 'F G Em Am F G C C', 'a4 - c5 - f5 - e5 d5|d5 - - b4 g4 - - -|g4 - b4 - e5 - d5 b4|c5 - - - a4 - - -|a4 - c5 - f5 - g5 a5|g5 - - d5 b4 - d5 -|e5 - - - c5 - - -|c5 - - - - - . .', { arp: '0.1.2.1.' }),
  home: T(108, 'C Am F G C Am Dm G', 'e5 g5 . g5 a5 g5 e5 .|c5 e5 . e5 g5 e5 c5 .|a4 c5 f5 - e5 c5 a4 .|b4 d5 g5 - - . d5 e5|g5 . e5 c5 d5 e5 g5 .|a5 . g5 e5 c5 - e5 .|f5 e5 d5 f5 a5 - f5 d5|g5 - d5 b4 c5 d5 . .', { lead: 'square', leadVol: .55, drum: 'x.h.s.h.', arp: '..1...2.' }),
  team: T(88, 'F Am Bb C F Dm Gm C', 'c5 - a4 - f4 - a4 c5|e5 - - c5 a4 - - -|d5 - f5 - d5 - bb4 -|c5 - - - g4 - - -|a4 - c5 - f5 - e5 -|d5 - - a4 f4 - - -|g4 - bb4 - d5 - c5 bb4|c5 - - - - - . .', { arp: '0.2.1.2.', drum: '..h...h.' }),
  summon: T(124, 'Am F G E Am F Dm E', 'a5 e5 c5 e5 a5 e5 c6 e5|a5 f5 c5 f5 a5 f5 c6 f5|b5 g5 d5 g5 b5 g5 d6 g5|b5 g#5 e5 g#5 b5 d6 c6 b5|a5 - - e5 c6 - b5 a5|c6 - - a5 f5 - a5 -|d6 - - a5 f5 - d5 f5|e5 g#5 b5 d6 e6 - - -', { lead: 'sine', drum: 'x.hhx.hh', arp: '01210121' }),
  library: T(72, 'Dm Am Bb F Gm Dm Em A', 'f4 - a4 - d5 - - -|e5 - c5 - a4 - - -|d5 - f5 - bb4 - - -|c5 - - a4 f4 - - -|bb4 - d5 - g5 - f5 -|f5 - d5 - a4 - - -|g4 - b4 - e5 - - -|c#5 - - - a4 - . .', { arp: '0.1.2.1.', padVol: 1.2 }),
  shop: T(96, 'G Em C D G Bm Am D', 'b4 d5 g5 . d5 . b4 .|g4 b4 e5 . b4 . g4 .|c5 e5 g5 - e5 c5 . e5|f#5 - d5 - a4 - . .|b4 . d5 g5 . b5 a5 g5|f#5 - d5 b4 . d5 f#5 .|e5 . c5 a4 . c5 e5 g5|f#5 - - d5 a4 . . .', { drum: 'x...s...', arp: '..1...1.' }),
  story: T(66, 'Am Em F C Dm Am E E', 'e5 - - - c5 - - -|b4 - - - g4 - - -|a4 - - c5 f5 - - -|e5 - - - - - - -|d5 - - - f5 - e5 -|c5 - - - a4 - - -|b4 - - - g#4 - - -|b4 - - - . . . .', { arp: '0...1...', leadVol: .8 }),
  boss: T(152, 'Dm Dm Bb A Dm F Gm A', 'd5 . d5 f5 a5 - g5 f5|d5 . d5 f5 a5 - c6 a5|bb5 - f5 d5 bb4 d5 f5 bb5|a5 - e5 c#5 a4 c#5 e5 a5|d6 - - a5 f5 - a5 d6|c6 - - a5 f5 - c5 f5|bb5 - g5 d5 g5 bb5 d6 -|c#6 - a5 - e5 - c#5 e5', { lead: 'sawtooth', leadVol: .6, bass: 'sawtooth', drum: 'xhshxxsh', arp: '' }),
  // 特別なボスの曲：合唱と地鳴りを重ねる
  nushi1: T(144, 'Cm Cm Ab G Cm Eb Fm G Ab Bb Cm Cm Fm Ab G G', 'c5 - - g5 - - d#5 -|c5 d5 d#5 g5 c6 - b5 g5|g#5 - - d#6 - - c6 -|b5 - g5 - d5 - g5 b5|c6 - - g5 c6 d6 d#6 -|d#6 - d6 c6 a#5 - g5 -|g#5 - f5 g#5 c6 - f6 -|d6 - - - b5 - g5 -|d#6 - - - c6 - g#5 -|f6 - - - d6 - a#5 -|g6 - - d#6 - - c6 -|g5 c6 d#6 g6 - - . .|f6 - d#6 - c6 - g#5 -|d#6 - c6 - g#5 - d#5 -|d6 - - - g5 - b5 -|d6 - g6 - - - . .', { lead: 'sawtooth', leadVol: .5, bass: 'sawtooth', drum: 'T.xhs.xxT.xhsxss', arp: '02120212', choir: 1, drone: .8, bell: 4 }),
  nushi2: T(120, 'Am F Dm E Am C Bb E', 'e5 - - a5 - - c6 -|a5 - - f5 - c5 f5 -|d6 - - a5 - f5 a5 -|g#5 - - b5 - e6 - -|a5 c6 e6 - d6 c6 b5 a5|g5 - c6 - e6 - g6 -|f6 - d6 - a#5 - f5 -|e6 - - - g#5 - b5 -', { lead: 'square', leadVol: .45, bass: 'sawtooth', drum: 'T..hT.hhs..hTxsx', arp: '01210121', choir: 1.2, drone: .8, bell: 2 }),
  saigo: T(160, 'Dm Bb Gm A Dm F Bb A Gm Dm Eb A Dm C# D A', 'd5 . a5 . d6 - c#6 a5|a#5 - - f5 d5 f5 a#5 -|g5 . d6 . g6 - f6 d6|e6 - - c#6 a5 - e5 a5|f6 - e6 d6 a5 - d6 f6|a6 - - f6 c6 - f6 -|a#5 d6 f6 a#6 - a6 f6 d6|e6 - - - c#6 - a5 -|d6 - - - a#5 - g5 -|a5 - - - d6 - f6 -|g6 - - d#6 a#5 - d#6 -|c#6 - e6 - a6 - - -|d6 d6 . d6 f6 - a6 -|g#6 - - f6 c#6 - g#5 -|a6 - f#6 - d6 - a5 -|c#6 - e6 - a5 - . .', { lead: 'sawtooth', leadVol: .55, bass: 'sawtooth', drum: 'c.xxsxxhTxxhsxsx', arp: '01230123', choir: 1.4, drone: 1, bell: 2 }),
  ura1: T(134, 'Cm Db Cm G Fm Db Ab G', 'c5 - c#5 - g5 - f#5 -|f5 - g#5 - c#6 - c6 g#5|g5 - d#5 - c5 d#5 g5 c6|b5 - - f5 d5 - g4 -|g#5 - f5 g#5 c6 - f6 -|f6 - c#6 - g#5 - f5 -|d#6 - c6 - g#5 - d#5 -|d6 - b5 - g5 - . .', { lead: 'square', leadVol: .45, bass: 'sawtooth', drum: 'x.sxTxs.', arp: '02120212', choir: .8, drone: 1 }),
  ura2: T(108, 'Em Eb Em C Am F B B', 'b5 - g5 - e5 - b5 -|a#5 - g5 - d#5 - a#5 -|e6 - b5 - g5 - e6 -|c6 - g5 - e5 - g5 c6|a5 - c6 - e6 - a6 -|f6 - c6 - a5 - f5 -|d#6 - b5 - f#5 - b5 d#6|f#6 - - - b5 - . .', { lead: 'sine', leadVol: 1.2, bass: 'sawtooth', drum: 'T...x..hT.x.s...', arp: '0.1.2.1.', choir: 1, drone: .9, bell: 1 }),
  ura3: T(148, 'F#m F#m D C# F#m G F#m C#', 'f#5 . f#5 g5 f#5 . c#6 -|a5 . f#5 c#5 f#5 a5 c#6 f#6|d6 - a5 - f#5 a5 d6 -|f6 - c#6 - g#5 - c#6 f6|f#6 - - c#6 a5 - f#5 -|g6 - d6 - b5 - g5 -|a5 c#6 f#6 a6 - g#6 f#6 c#6|f6 - g#6 - c#6 - . .', { lead: 'sawtooth', leadVol: .5, bass: 'square', drum: 'c.xhsxxxTxshsxss', arp: '02130213', choir: .9, drone: 1 }),
  // 果てなき書庫：同じ型をくり返しながら、少しずつ追い立てる
  shoko: T(124, 'Am Am F G Am C Dm E', 'a4 e5 a5 e5 c6 e5 a5 e5|b4 e5 b5 e5 d6 e5 b5 e5|c5 f5 c6 f5 a5 f5 c6 f5|d5 g5 d6 g5 b5 g5 d6 g5|e6 - - c6 a5 - e6 -|g6 - - e6 c6 - g5 -|f6 - e6 d6 a5 - d6 f6|e6 - - - g#5 - b5 -', { lead: 'triangle', leadVol: .7, bass: 'sawtooth', drum: 'x.hhs.hxx.hhshsh', arp: '01210121', choir: .5, bell: 4 }),
  // 章ごとの戦いの曲
  gendai: T(132, 'Em C D B Em G Am B', 'e5 g5 b5 . a5 g5 e5 .|g5 . e5 c5 e5 g5 c6 -|a5 . f#5 d5 f#5 a5 d6 -|b5 - f#5 - d#5 - f#5 b5|e6 - b5 g5 . b5 e6 .|d6 - b5 g5 . b5 d6 .|c6 b5 a5 e5 a5 c6 e6 -|d#6 - b5 - f#5 - . .', { lead: 'square', leadVol: .5, drum: 'x.h.s.hx', arp: '..2...1.' }),
  ikai: T(100, 'Am Am Dm E Am F Dm E', 'e5 - f5 e5 c5 - b4 -|a4 - b4 c5 e5 - - -|f5 - a5 f5 e5 - d5 -|e5 - - - b4 - - -|a5 - b5 a5 f5 - e5 -|f5 - e5 c5 a4 - c5 -|d5 - f5 - a5 - b5 a5|g#5 - e5 - - - . .', { drum: 'x..x..s.', arp: '0..1..2.' }),
  makai: T(126, 'Cm Cm Ab G Cm Fm Ab G', 'c4 . c4 d#4 g4 - f#4 g4|c5 - g4 d#4 c4 - d4 d#4|g#4 - c5 - d#5 - d5 c5|b4 - - g4 d4 - g4 b4|c5 . c5 d#5 g5 - f5 d#5|f5 - c5 g#4 f4 - g#4 c5|d#5 - c5 - g#4 - c5 d#5|d5 - - - b4 - g4 -', { lead: 'sawtooth', leadVol: .65, bass: 'sawtooth', drum: 'x.x.s.x.', padVol: 1.2 }),
  shinkai: T(104, 'D A Bm F#m G D Em A', 'f#5 - a5 - d6 - c#6 a5|e5 - - a5 c#6 - - -|d6 - b5 - f#5 - b5 d6|c#6 - - a5 f#5 - - -|b5 - d6 - g6 - f#6 d6|a5 - - f#5 d5 - f#5 a5|g5 - b5 - e6 - d6 b5|c#6 - - - e6 - . .', { lead: 'sine', drum: 'x...s.h.', arp: '01210121' }),
  tajigen: T(118, 'F#m D A E F#m D Bm C#', 'c#5 - f#5 g#5 a5 - g#5 f#5|f#5 - d5 - a4 d5 f#5 -|e5 - a5 b5 c#6 - b5 a5|g#5 - - e5 b4 - e5 g#5|a5 - f#5 c#5 f#5 a5 c#6 -|d6 - - a5 f#5 - d5 -|b5 - f#5 d5 f#5 b5 d6 b5|c#6 - g#5 - f5 - g#5 -', { drum: 'x.hhs.hh', arp: '02120212' }),
  hakushi: T(84, 'Cmaj7 Am7 Fmaj7 G Cmaj7 Em7 Fmaj7 G', 'e5 . . . b4 . . .|c5 . . . g4 . . .|a4 . . e5 . . . .|d5 . . . . . . .|g5 . . . e5 . . .|d5 . . . b4 . . .|c5 . . a4 . . e5 .|d5 - - - . . . .', { lead: 'sine', leadVol: 1.2, arp: '0.1.2.3.', drum: '....h...' }),
  dowa: T(138, 'Am E Am Dm Am E F E', 'e5 - a5 - c6 -|b5 - g#5 - e5 -|a5 - c6 - e6 -|d6 - - - f6 -|e6 - c6 - a5 -|g#5 - b5 - d6 -|c6 - a5 - f5 -|e5 - g#5 - b5 -', { beats: 3, lead: 'sine', arp: '0.1.2.', drum: 'x.h.h.', leadVol: 1.1 }),
  sakuin: T(96, 'Dm Bb F C Dm Gm A Dm', 'd5 - a4 - f5 - e5 d5|d5 - f5 - a#4 - - .|c5 - a4 c5 f5 - a5 -|g5 - - e5 c5 - - .|f5 - e5 f5 a5 - d5 -|g5 - d5 - a#4 d5 g5 -|a5 - e5 - c#5 - e5 .|d5 - - - a4 - d4 .', { lead: 'triangle', leadVol: .55, bass: 'sine', drum: 'x...h...', arp: '012.012.' }),
  yume: T(112, 'F Am Bb C Dm Am Bb C', 'a5 - c6 - a5 -|e5 - - - a5 -|d6 - a#5 - f5 -|g5 - - - e5 -|f5 - a5 - d6 -|c6 - a5 - e5 -|d5 - f5 - a#5 -|c6 - - - . .', { beats: 3, lead: 'sine', leadVol: 1.1, bass: 'sine', arp: '012321', drum: '....h.' }),
  hyoko: T(92, 'Dm Bb Gm A Dm F Gm A', 'a5 - - d6 - - f6 -|e6 - d6 - a#5 - - -|d6 - - a#5 - - g5 -|a5 - - - c#6 - e6 -|f6 - e6 - d6 - a5 -|c6 - - a5 f5 - - -|g5 - a#5 - d6 - g6 -|a5 - - - . . . .', { lead: 'sine', leadVol: 1.15, bass: 'sine', arp: '0.1.2.3.', drum: '....h...' }),
  sabaku: T(104, 'Em F Em B Em F Dm Em', 'e5 - f5 g#5 b5 - g#5 f5|a5 - - g#5 f5 - e5 -|b4 e5 f5 e5 g#5 - e5 -|d#5 - f#5 - b5 - - -|e6 - d6 c6 b5 - g#5 -|a5 c6 a5 - f5 - e5 -|d5 f5 a5 - g#5 f5 d5 -|e5 - - - . . b4 .', { lead: 'triangle', arp: '0.2.0.1.', drum: 'x..hs.h.' }),
  sumi: T(98, 'Cm Cm Ab G Cm Fm Ab G', 'c4 . c4 . d#4 . c4 .|g4 - . f4 d#4 - . .|g#4 . g#4 . c5 . d#5 .|d5 - - - b4 - g4 -|c5 . d#5 - g5 - . .|f5 - g#5 - f5 - c5 -|d#5 - c5 - g#4 - c5 -|g4 - b4 - d5 - . .', { lead: 'square', leadVol: .4, bass: 'square', drum: 'x...s..h', arp: '0..1..2.' }),
  shosai: T(86, 'Am F C G Am F Dm E', 'e5 - - a5 - - c6 -|a5 - - - f5 - - -|g5 - - c6 - - e6 -|d6 - - - b5 - g5 -|c6 - b5 - a5 - e5 -|f5 - a5 - c6 - - -|d6 - c6 - a5 - f5 -|g#5 - - - b5 - - -', { lead: 'sine', leadVol: 1.2, bass: 'sine', arp: '01232100', drum: '........' }),
  tenkai: T(112, 'C G Am F C G F G', 'e5 - g5 - c6 - g5 e5|d5 - g5 - b5 - g5 d5|c5 - e5 - a5 - e5 c5|a4 - c5 - f5 - a5 c6|e6 - c6 - g5 - e5 g5|d6 - b5 - g5 - b5 d6|c6 - a5 - f5 - a5 c6|b5 - d6 - g6 - - .', { lead: 'triangle', leadVol: 1.05, drum: 'x...s...', arp: '01210121', choir: .5, bell: 4 }),
  hajime: T(118, 'D A Bm G D F#m G A', 'f#5 - a5 - d6 - - -|c#6 - a5 - e5 - a5 c#6|d6 - - b5 f#5 - b5 -|g5 - b5 - d6 - g6 -|a6 - f#6 - d6 - a5 -|c#6 - - a5 f#5 - c#6 -|b5 - d6 - g6 - f#6 d6|e6 - - - a5 - . .', { lead: 'triangle', leadVol: 1.1, drum: 'x.h.s.h.', arp: '01210121', choir: .6, bell: 4 }),
  kikai: T(128, 'Em Em C D Em G Am B', 'e4 e5 . e4 g4 . b4 .|e4 e5 . e4 a4 . g4 .|c5 . g4 c5 e5 - c5 .|d5 . a4 d5 f#5 - d5 .|e5 e5 b4 e5 g5 - f#5 e5|g5 . d5 g5 b5 - g5 .|a5 - e5 c5 a4 c5 e5 a5|b5 - f#5 - d#5 - b4 .', { lead: 'square', leadVol: .45, bass: 'square', drum: 'x.hhs.hh', arp: '0.2.1.2.' }),
};
BGM.TRACKS = TRACKS;
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
// 'f#5' → 周波数
const freq = n => { const m = /^([a-g])(#|b)?(\d)$/.exec(n); if (!m) return 0; const midi = (Number(m[3]) + 1) * 12 + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * Math.pow(2, (midi - 69) / 12); };
// 'F#m' 'Cmaj7' → 低い方から並べた周波数
const chord = name => {
  const m = /^([A-G])(#|b)?(maj7|m7|m|7)?$/.exec(name); if (!m) return null;
  const root = 48 + NOTE[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const iv = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] }[m[3] || ''];
  return iv.map(i => 440 * Math.pow(2, (root + i - 69) / 12));
};
BGM.freq = freq; BGM.chord = chord;

let ac = null, master = null, bus = null, cur = '', want = '', step = 0, next = 0, timer = 0, noiseBuf;
const level = () => [0, 0.2, 0.42][BGM.volume] || 0;
function init() {
  if (!g.SFX) return false;
  const c = SFX.context(); if (!c) return false;
  if (ac) return true;
  ac = c; master = ac.createGain(); master.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
const note = (f, t, len, type, vol, attack = 0.015) => {
  const o = ac.createOscillator(), gn = ac.createGain();
  o.type = type; o.frequency.value = f;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + attack); gn.gain.setValueAtTime(vol * .8, t + Math.max(attack, len * .6)); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(gn); gn.connect(bus); o.start(t); o.stop(t + len + 0.02);
};
// 特別な曲の厚み：少しずらした声を重ねた合唱、低いうなり、鐘
const choir = (f, t, len, vol) => {
  const lp = ac.createBiquadFilter(), gn = ac.createGain();
  lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 3;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + len * .3); gn.gain.setValueAtTime(vol, t + len * .7); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
  lp.connect(gn); gn.connect(bus);
  [-9, 0, 8].forEach(c => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(lp); o.start(t); o.stop(t + len + 0.05); });
};
const bell = (f, t, vol) => [[1, 1], [2.76, .45], [5.4, .2]].forEach(([r, v]) => note(f * r, t, 1.8 / r + .2, 'sine', vol * v, .004));
const timpani = (f, t, vol) => { const o = ac.createOscillator(), gn = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + .08); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + .5); o.connect(gn); gn.connect(bus); o.start(t); o.stop(t + .52); };
const hat = (t, vol, from, len) => {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = from;
  gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f); f.connect(gn); gn.connect(bus); s.start(t); s.stop(t + len);
};
const kick = (t, vol) => { const o = ac.createOscillator(), gn = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + .18); o.connect(gn); gn.connect(bus); o.start(t); o.stop(t + .2); };
// step 番目の8分音符を時刻 t に置く
function put(tr, i, t, e) {
  const per = tr.beats * 2, bar = Math.floor(i / per) % tr.mel.length, k = i % per, ch = chord(tr.chords[bar % tr.chords.length]);
  if (k === 0) ch.forEach(f => note(f, t, e * per * 1.02, tr.pad, .05 * tr.padVol, .08));
  if (k === 0 || k === (tr.beats === 4 ? 4 : 3)) note(ch[0] / 2, t, e * (tr.beats === 4 ? 3.2 : 2.4), tr.bass, tr.bass === 'sawtooth' ? .09 : .17);
  else if (tr.bpm > 120 && k % 2 === 0) note(ch[0] / 2, t, e * .9, tr.bass, tr.bass === 'sawtooth' ? .06 : .1);
  const m = tr.mel[bar][k];
  if (m && m !== '.' && m !== '-') { let n = 1; while (tr.mel[bar][k + n] === '-') n++; note(freq(m), t, e * n * .96, tr.lead, .13 * tr.leadVol); }
  const a = tr.arp[k % (tr.arp.length || 1)];
  if (a && a !== '.') note(ch[Number(a) % ch.length] * 2, t, e * .85, 'triangle', .05);
  const d = tr.drum[k % (tr.drum.length || 1)];
  if (tr.choir && k === 0) ch.forEach(f => choir(f, t, e * per * 1.05, .022 * tr.choir));
  if (tr.drone && k === 0) note(ch[0] / 4, t, e * per * 1.05, 'sawtooth', .09 * tr.drone, .2);
  if (tr.bell && k === 0 && bar % tr.bell === 0) bell(ch[0] * 2, t, .09);
  if (d === 'T') { timpani(ch[0] / 2, t, .3); hat(t, .05, 900, .1); }
  else if (d === 'c') { kick(t, .22); hat(t, .1, 3000, .7); }
  else if (d === 'x') kick(t, .22); else if (d === 's') hat(t, .09, 1500, .12); else if (d === 'h') hat(t, .045, 7000, .05);
}
function tick() {
  if (!ac || ac.state !== 'running' || !cur) return;
  const tr = TRACKS[cur], e = 30 / tr.bpm;
  if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.35) { put(tr, step++, next, e); next += e; }
}
function start() {
  if (!BGM.volume || !want || !init()) return;
  if (cur === want && bus) return;
  const t = ac.currentTime;
  // 前の曲はすっと消す
  if (bus) { const old = bus; old.gain.cancelScheduledValues(t); old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + 0.5); setTimeout(() => old.disconnect(), 900); }
  bus = ac.createGain(); bus.gain.setValueAtTime(0.0001, t); bus.gain.linearRampToValueAtTime(1, t + 0.6); bus.connect(master);
  master.gain.value = level();
  cur = want; step = 0; next = t + 0.08;
  if (!timer) timer = setInterval(tick, 90);
}
BGM.play = id => { want = TRACKS[id] ? id : ''; BGM.current = want; start(); };
BGM.setVolume = v => {
  BGM.volume = v;
  if (!v) { if (bus) { bus.disconnect(); bus = null; } cur = ''; return; }
  if (master) master.gain.value = level();
  start();
};
// 勝利の音などのあいだ小さくする
BGM.duck = (sec = 2) => { if (!master || !BGM.volume) return; const t = ac.currentTime, v = level(); master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(v * .25, t); master.gain.setValueAtTime(v * .25, t + sec); master.gain.linearRampToValueAtTime(v, t + sec + 0.8); };
if (typeof document !== 'undefined') {
  ['pointerdown', 'touchend', 'click'].forEach(t => document.addEventListener(t, () => setTimeout(start, 30), true));
  document.addEventListener('visibilitychange', () => { if (!g.SFX) return; const c = ac; if (!c) return; if (document.hidden) c.suspend(); else c.resume(); });
}
g.BGM = BGM;
if (typeof module !== 'undefined') module.exports = BGM;
})(typeof window !== 'undefined' ? window : globalThis);
