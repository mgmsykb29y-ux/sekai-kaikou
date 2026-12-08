(function () {
const $ = (q, el = document) => el.querySelector(q);
const store = (() => { try { localStorage.setItem('_t', '1'); return localStorage; } catch (e) { const m = {}; return { getItem: k => m[k] || null, setItem: (k, v) => m[k] = v }; } })();
let S = K.load(store, Date.now());
let tab = 'home', battle = null, timer = null, sel = null, slotSel = null, banner = 0;
const f = K.fmt;
const save = () => K.save(S, store);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stars = r => '<span class="star">' + '★'.repeat(r) + '</span>';
const chip = a => `<span class="chip" style="background:${D.ATTRS[a].color}">${D.ATTRS[a].name}</span>`;
const orb = a => `<span class="orb" style="--a:${D.ATTRS[a].color}">${D.ATTRS[a].name}</span>`;
const ic = n => A.ic(n);
const INK = v => ic('ink') + f(v), PAPER = v => ic('paper') + f(v), SHIORI = v => ic('shiori') + f(v);
const attrColor = id => D.ATTRS[D.charById(id).attr].color;
// キャラの札。tag は <div> か <button>
function card(id, stage, br, { tag = 'div', attrs = '', cls = '', extra = '', name } = {}) {
  const c = D.charById(id);
  return `<${tag} class="cell r${c.rarity} ${cls}" style="--a:${D.ATTRS[c.attr].color}" ${attrs}><div class="pic">${A.char(id, stage, br)}</div>${orb(c.attr)}<span class="st">${stars(c.rarity)}</span><span class="nm">${name || c.name}</span>${extra}</${tag}>`;
}
const partyCards = (tag, attr) => `<div class="slots">${S.party.map((id, i) => {
  const pos = `<span class="pos">${i < 2 ? '前' : '後'}</span>`, a = attr(i);
  return id ? card(id, S.chars[id].stage, S.chars[id].br, { tag, attrs: a.attrs, cls: a.cls, extra: pos, name: `Lv${S.chars[id].lv}` })
    : `<${tag} class="cell empty ${a.cls}" ${a.attrs}>空き${pos}</${tag}>`; }).join('')}</div>`;

// ---- 共通 ----
function drawTop() {
  const rank = D.HERO_RANKS[K.heroRank(S)];
  $('#top').innerHTML = `<div class="face">${A.hero(S.hero.g, 0)}</div>
    <div class="who">${esc(S.hero.name)}<small>書き換え：${rank.name}</small></div>
    <div class="res"><span>${ic('power')}${f(K.power(S))}</span><span>${ic('ink')}${f(S.ink)}</span><span>${ic('paper')}${f(S.paper)}</span><span>${ic('shiori')}${f(S.shiori)}</span></div>`;
}
const TABS = [['home', 'ホーム', 'home'], ['battle', '戦闘', 'battle'], ['team', '仲間', 'team'], ['summon', '召喚', 'summon'], ['more', '図鑑・他', 'book']];
const alerts = () => ({ home: S.bank > 600, team: Object.keys(S.chars).some(id => K.canEvolve(S, id) || K.canAwaken(S, id)), summon: S.shiori >= 1000 });
function drawTabs() {
  const dot = alerts();
  $('#tabs').innerHTML = TABS.map(([k, n, i]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''} ${dot[k] && tab !== k ? 'dot' : ''}">${ic(i)}${n}</button>`).join('');
}
function go(t) { if (tab === 'battle' && t !== 'battle') stopBattle(); tab = t; sel = null; slotSel = null; render(); $('#view').scrollTop = 0; }
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.t); });
function setBg() {
  const n = stageSel || Math.min(K.MAX_STAGE, S.cleared + 1);
  $('#view').className = { team: 'bg-inn', more: 'bg-library', battle: 'bg-' + K.stageInfo(n).ch.id }[tab] || '';
}
function render() { drawTop(); drawTabs(); setBg(); ({ home, battle: battleView, team, summon, more })[tab](); }
function overlay(html, bg = 'title') { const o = $('#overlay'); o.className = 'bg-' + bg; o.innerHTML = `<div class="box">${html}</div>`; o.hidden = false; o.scrollTop = 0; return o; }
const closeOverlay = () => { $('#overlay').hidden = true; $('#overlay').innerHTML = ''; };
function pop(parent, x, y, html, cls = '') {
  if (parent.querySelectorAll('.pop').length > 28) parent.querySelector('.pop').remove();
  const d = document.createElement('div'); d.className = 'pop ' + cls; d.innerHTML = html; d.style.left = x + 'px'; d.style.top = y + 'px';
  parent.appendChild(d); setTimeout(() => d.remove(), 900);
}

// ---- ホーム（町） ----
// 町の絵 img/bg/town.webp（1024×1536）の上の位置。建物は [左, 上, 幅, 高さ]
const MAP = { w: 1024, h: 1536, need: 1330 };
const PLACES = {
  tower: [335, 45, 350, 435], inn: [10, 420, 380, 330], gate: [640, 400, 378, 365],
  library: [8, 870, 420, 385], forge: [590, 820, 425, 430],
};
// 足元の中心。先頭は主人公、あとは仲間
const SPOTS = [[512, 905], [372, 800], [655, 800], [430, 1065], [598, 1065], [512, 1235]];
const pct = (v, all) => (v / all * 100).toFixed(2) + '%';
function fitTown() {
  const map = $('#map'); if (!map) return;
  const W = map.parentElement.clientWidth, H = map.parentElement.clientHeight;
  // 画面いっぱいに敷く。低い画面では建物が切れないように縮める
  const k = Math.min(Math.max(W / MAP.w, H / MAP.h), H / MAP.need);
  const w = MAP.w * k, h = MAP.h * k;
  map.style.cssText = `width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${Math.min(0, Math.max(H - h, H / 2 - 690 * k))}px`;
}
window.addEventListener('resize', fitTown);
function home() {
  const ids = S.party.filter(Boolean), dot = alerts();
  const loot = K.idleLoot(S), next = D.HERO_RANKS[K.heroRank(S) + 1], rank = D.HERO_RANKS[K.heroRank(S)];
  const stage = K.stageInfo(Math.min(K.MAX_STAGE, S.cleared + 1)).label;
  const bld = (kind, label, attrs, isNew) => { const [x, y, w, h] = PLACES[kind];
    return `<button class="bld ${isNew ? 'new' : ''}" style="left:${pct(x, MAP.w)};top:${pct(y, MAP.h)};width:${pct(w, MAP.w)};height:${pct(h, MAP.h)}" ${attrs}><span>${label}</span></button>`; };
  const actor = (i, size, attrs, html) => { const [x, y] = SPOTS[i];
    return `<div class="actor bob" ${attrs} style="left:${pct(x - size / 2, MAP.w)};top:${pct(y - size, MAP.h)};width:${pct(size, MAP.w)};height:${pct(size, MAP.h)};z-index:${3 + Math.round(y / 100)};animation-delay:-${i * .33}s">${html}</div>`; };
  $('#view').innerHTML = `<div class="town">
  <div id="plaza"><img class="blur" src="img/bg/town.webp" alt="">
    <div id="map"><img src="img/bg/town.webp" alt="町" draggable="false">
      ${bld('tower', '召喚の塔', 'data-go="summon"', dot.summon)}
      ${bld('inn', '仲間の宿', 'data-go="team"', dot.team)}
      ${bld('gate', '出撃の門', 'data-go="battle"')}
      ${bld('library', '改稿の書庫', 'data-go="more"')}
      ${bld('forge', '育成の工房', 'id="train"')}
      ${actor(0, 220, 'data-hero', A.hero(S.hero.g, K.heroRank(S)))}
      ${ids.map((id, i) => actor(i + 1, 180, `data-c="${id}"`, A.char(id, S.chars[id].stage, S.chars[id].br))).join('')}
    </div>
    <button class="badge" id="ability">能力<b>${rank.name}</b></button>
    <div class="tip">町をタップでインク集め</div>
  </div>
  <div class="dock">
    <div class="loot"><div class="grow">仲間の巡回　${INK(loot.ink)} ${PAPER(loot.paper)}<div class="sub">${Math.floor(S.bank / 3600)}時間${Math.floor(S.bank / 60) % 60}分ぶん（最大8時間）</div></div>
      <button class="btn pri small" id="claim">まとめて受取</button></div>
    <button class="btn red giant wide" id="toBattle">出撃する　${stage}</button>
  </div></div>`;
  fitTown();
  const plaza = $('#plaza');
  plaza.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const r = plaza.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const v = K.tap(S); pop(plaza, x, y - 24, '+' + f(v), 'coin');
    const a = e.target.closest('.actor');
    if (a) { a.classList.remove('jump'); void a.offsetWidth; a.classList.add('jump');
      const id = a.dataset.c; const lines = ['！', 'やるぞ！', 'えへへ', 'まかせて', 'なでた？', '今日もがんばる'];
      pop(plaza, plaza.clientWidth / 2, a.getBoundingClientRect().top - r.top - 12, (id ? D.charById(id).name : esc(S.hero.name)) + '「' + lines[Math.floor(Math.random() * lines.length)] + '」'); }
    drawTop();
  });
  plaza.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  const say = (html, cls) => { const v = $('#plaza'); pop(v, v.clientWidth / 2, v.clientHeight * .5, html, cls); };
  $('#claim').onclick = () => { K.accrue(S, Date.now()); const l = K.claim(S); save(); render(); say(`${INK(l.ink)}　${PAPER(l.paper)}`, 'crit'); };
  $('#train').onclick = () => { const before = K.power(S), n = K.trainAll(S); save(); render();
    say(n ? `Lv+${n}！ 戦力 ${f(before)}→${f(K.power(S))}` : 'インクが足りないか、上限です', n ? 'crit' : ''); };
  $('#toBattle').onclick = () => go('battle');
  $('#ability').onclick = () => { const o = overlay(`<div class="card"><h2>${esc(S.hero.name)}の能力「書き換え」</h2><b>${rank.name}</b><div class="sub">${rank.note}</div>
    ${next ? `<p>次の段階「${next.name}」まで あと${next.at - S.cleared}ステージ<br><span class="sub">${next.note}</span></p>` : ''}</div><button class="btn pri" id="c">閉じる</button>`);
    $('#c', o).onclick = closeOverlay; };
}

// ---- 戦闘の準備 ----
let stageSel = null;
function battleView() {
  if (battle) return;
  const n = stageSel || Math.min(K.MAX_STAGE, S.cleared + 1), info = K.stageInfo(n);
  const maxR = K.maxRewrites(S); S.rewrites = S.rewrites.slice(0, maxR);
  const boss = info.ch.boss;
  const foe = e => A.enemy({ name: e[0], attr: e[1], shape: e[3], img: e[4] });
  const preview = info.boss ? [info.ch.enemies[0], boss, info.ch.enemies[1]] : info.ch.enemies.slice(0, 4);
  $('#view').innerHTML = `<div class="pad">
    <div class="stage">${A.scene(info.ch.id)}
      <div class="head"><button class="btn small" id="prev" ${n <= 1 ? 'disabled' : ''}>◀</button>
        <div class="center"><div class="big stroke">${info.label}${info.boss ? '　ボス' : ''}</div></div>
        <button class="btn small" id="next" ${n > S.cleared || n >= K.MAX_STAGE ? 'disabled' : ''}>▶</button></div>
      <div class="foes">${preview.map(e => `<div class="${e === boss ? 'b' : ''}">${foe(e)}</div>`).join('')}</div></div>
    <div class="card"><h2>敵の情報</h2><div>性質：${info.traits.length ? info.traits.map(t => `<span class="chip" style="background:#1b1a3a">${D.TRAITS[t]}</span> `).join('') : 'なし'}</div>
      <div>属性：${[...new Set(info.ch.enemies.map(e => e[1]).concat(info.boss ? boss[1] : []))].map(orb).join(' ')}</div>
      <div class="sub">${n <= S.cleared ? 'クリア済み' : '初クリアで' + ic('shiori') + 'と3倍の報酬'}</div></div>
    <div class="card"><h2>改稿（${maxR}つまで）</h2><div class="rws">${D.REWRITES.filter(r => r.unlock < K.MAX_STAGE).map(r => r.unlock <= S.cleared
      ? `<button class="btn small grow ${S.rewrites.includes(r.id) ? 'on' : ''}" data-rw="${r.id}">${r.from}→${r.to}</button>`
      : `<button class="btn small grow" disabled>？？？（${r.unlock}クリア）</button>`).join('')}</div>
      <div class="sub">敵の性質と合う改稿ほど効果が大きい</div></div>
    <div class="card"><h2>編成　戦力 ${f(K.power(S))}</h2>${partyCards('div', () => ({ attrs: '', cls: '' }))}
      <div class="row" style="margin-top:7px"><div class="sub grow">${K.partyMods(S).list.length ? '発動中：' + K.partyMods(S).list.join('・') : '特定の組み合わせで特殊効果'}</div><button class="btn blue small" id="auto-p">おまかせ</button></div></div>
    <button class="btn red giant wide" id="start">出撃！</button>
    <label class="row" style="justify-content:center;margin-top:12px;color:#fff"><input type="checkbox" id="autonext" ${S.auto ? 'checked' : ''}> 勝ったら自動で次へ</label>
    <div class="card" style="margin-top:14px"><h2>裏の頁</h2>${D.HIDDEN.map(h => K.hiddenOpen(S, h)
      ? `<button class="btn wide secret" data-h="${h.id}"><span class="th"><img src="img/c/${h.img}.webp" alt=""></span><span class="grow">${h.name}<small>${S.beaten[h.id] ? '撃破済み（何度でも挑める）' : '初撃破で' + SHIORI(h.shiori)}</small></span>${orb(h.attr)}</button>`
      : `<button class="btn wide secret" disabled><span class="th">？</span><span class="grow">？？？<small>${h.hint}</small></span></button>`).join('')}</div>
  </div>`;
  $('#prev').onclick = () => { stageSel = n - 1; render(); };
  $('#next').onclick = () => { stageSel = n + 1; render(); };
  $('#view').querySelectorAll('[data-rw]').forEach(b => b.onclick = () => {
    const id = b.dataset.rw, i = S.rewrites.indexOf(id);
    if (i >= 0) S.rewrites.splice(i, 1); else { S.rewrites.push(id); if (S.rewrites.length > maxR) S.rewrites.shift(); }
    save(); render(); });
  $('#auto-p').onclick = () => { K.autoParty(S); save(); render(); };
  $('#autonext').onchange = e => { S.auto = e.target.checked; save(); };
  $('#start').onclick = () => enterStage(n);
  $('#view').querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const h = K.hidden(b.dataset.h), key = 'h_' + h.id;
    if (!S.seen[key]) { S.seen[key] = 1; save(); story(h.name, h.intro, () => startBattle(h.stage, h.id), h.bg); } else startBattle(h.stage, h.id);
  });
}
// 読んでいない場面があれば先に見せてから戦う
function enterStage(n) {
  const list = K.scenesBefore(S, n), bg = K.stageInfo(n).ch.id;
  const run = () => { const sc = list.shift(); if (!sc) { startBattle(n); drawTop(); return; }
    S.seen[sc.key] = 1; save(); story(sc.title, sc.lines, run, bg); };
  run();
}
function story(title, lines, done, bg) {
  let i = 0;
  const show = () => {
    const o = overlay(`<div class="card"><h2>${title}</h2><div style="font:16px/2 var(--m)">${lines.slice(0, i + 1).map(l => `<p>${l}</p>`).join('')}</div></div><button class="btn pri">${i < lines.length - 1 ? 'つづき' : '進む'}</button>`, bg);
    $('button', o).onclick = () => { if (++i < lines.length) show(); else { closeOverlay(); done && done(); } };
  };
  show();
}
const stopBattle = () => { clearInterval(timer); timer = null; battle = null; };
function startBattle(n, hid) {
  stopBattle();
  battle = hid ? K.newHidden(S, hid) : K.newBattle(S, n);
  const info = battle.info;
  const allies = battle.units.filter(u => !u.side).sort((a, b) => a.slot - b.slot);
  $('#view').innerHTML = `<div class="battle"><div id="field">${A.scene(info.ch.id)}<div id="actors"></div>
    <div class="hud"><span id="winfo"></span>
      <span class="row"><button class="btn blue small" id="spd">×${S.speed}</button><button class="btn pri small" id="skip">スキップ</button><button class="btn small" id="quit">撤退</button></span></div>
    <div class="hint">タップで必殺ゲージを後押し</div></div>
    <div class="party">${allies.map(u => `<div class="pc r${D.charById(u.id).rarity}" data-pc="${u.slot}" style="--a:${attrColor(u.id)}"><div class="pic">${A.char(u.id, u.stage, u.br)}</div><span class="nm">${D.charById(u.id).name}</span><div class="bar"><i style="width:100%"></i></div><div class="bar g"><i style="width:0"></i></div></div>`).join('')}</div></div>`;
  const field = $('#field');
  const els = new Map();
  const W = field.clientWidth, H = field.clientHeight;
  const place = (u) => {
    const d = document.createElement('div'); d.className = 'unit' + (u.side ? ' foeu' : '') + (u.boss ? ' bossu' : '');
    let x, y, size = 84;
    if (u.side === 0) { x = u.slot < 2 ? W * .27 : W * .04; y = u.slot < 2 ? H * (.47 + u.slot * .23) : H * (.33 + (u.slot - 2) * .21); }
    else if (u.boss) { size = Math.min(170, W * .42); x = W - size - 12; y = H * .46; }
    else { const col = u.slot % 2; x = W - 80 - (col ? 0 : 72) ; x = col ? W - 76 : W - 146; y = H * (.34 + Math.floor(u.slot / 2) * .19 + col * .07); size = 76; }
    d.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
    d.innerHTML = `<div class="pic"><div class="bob" style="width:100%;height:100%;animation-delay:-${Math.random()}s">${u.side ? A.enemy(u) : A.char(u.id, u.stage, u.br)}</div></div>${u.side ? '<div class="bar"><i style="width:100%"></i></div>' : ''}`;
    $('#actors').appendChild(d); const pc = u.side ? null : $(`[data-pc="${u.slot}"]`);
    els.set(u, { d, x: x + size / 2, y, pc, hp: $('.bar i', pc || d), g: pc ? $('.bar.g i', pc) : null });
  };
  battle.units.forEach(place);
  const placeFoes = () => { els.forEach((v, u) => { if (u.side) { v.d.remove(); els.delete(u); } }); battle.enemies.forEach(place); $('#winfo').textContent = hid ? info.label : `${info.label}　${battle.wave}/${battle.waves}波`; };
  placeFoes();
  const say = t => { const d = document.createElement('div'); d.className = 'banner'; d.textContent = t; field.appendChild(d); setTimeout(() => d.remove(), 1000); };
  if (battle.rw.length) say('改稿：' + battle.rw.map(id => { const r = D.REWRITES.find(x => x.id === id); return r.from + '→' + r.to; }).join('　'));
  const blink = (d, c, ms) => { d.classList.add(c); setTimeout(() => d.classList.remove(c), ms); };
  const handle = ev => {
    for (const e of ev) {
      if (e.type === 'hit') {
        const a = els.get(e.from), t = els.get(e.to); if (!t) continue;
        if (a && !e.ult) blink(a.d, 'lunge', 250);
        blink(t.d, 'flash', 90);
        pop(field, Math.max(46, Math.min(W - 46, t.x + Math.random() * 30 - 15)), t.y + Math.random() * 20, f(e.v), e.from.side ? 'bad' : e.ult ? 'ult' : e.crit ? 'crit' : '');
        if (e.crit && !e.from.side) blink(field, 'shake', 300);
      } else if (e.type === 'heal') { const t = els.get(e.to); if (t && e.v > 1) pop(field, t.x, t.y, '+' + f(e.v), 'heal'); }
      else if (e.type === 'ult') { say(`${e.from.name}「${e.name}」`); const a = els.get(e.from); if (a) blink(a.d, 'jump', 350); blink(field, 'shake', 300); }
      else if (e.type === 'wave') { placeFoes(); say(info.boss && battle.wave === battle.waves ? '強敵出現：' + info.ch.boss[0] : `第${battle.wave}波`); }
    }
  };
  const paint = () => els.forEach((v, u) => { v.hp.style.width = Math.max(0, u.hp / u.max * 100) + '%'; if (v.g) v.g.style.width = u.gauge + '%'; v.d.classList.toggle('dead', u.hp <= 0); if (v.pc) { v.pc.classList.toggle('dead', u.hp <= 0); v.pc.classList.toggle('full', u.gauge >= 90 && u.hp > 0); } });
  const tick = () => {
    if (!battle || battle.over || document.hidden) return;
    for (let i = 0; i < S.speed && !battle.over; i++) handle(K.step(battle, 0.08));
    paint(); if (battle.over) setTimeout(result, 500);
  };
  timer = setInterval(tick, 80);
  field.addEventListener('pointerdown', e => { if (e.target.closest('button') || !battle || battle.over) return; K.tapBattle(battle); const r = field.getBoundingClientRect(); pop(field, e.clientX - r.left, e.clientY - r.top - 20, '✨', 'coin'); paint(); });
  $('#spd').onclick = e => { S.speed = S.speed % 3 + 1; e.target.textContent = '×' + S.speed; save(); };
  $('#skip').onclick = () => { if (battle.over) return; K.simulate(battle); result(); };
  $('#quit').onclick = () => { stopBattle(); render(); };
}
let resultShown = null;
function result() {
  const b = battle; if (!b || !b.over || resultShown === b) return; resultShown = b;
  clearInterval(timer);
  const before = K.power(S), rankBefore = K.heroRank(S);
  const got = K.finish(S, b); save(); drawTop();
  const close = () => { closeOverlay(); stopBattle(); stageSel = null; render(); };
  if (!got) {
    const o = overlay(`<div class="big">敗北…</div><p>失うものはありません。育成、編成、改稿を見直そう。</p><button class="btn pri" id="a">まとめて育成して再挑戦</button><button class="btn" id="b">編成にもどる</button>`);
    $('#a', o).onclick = () => { K.trainAll(S); save(); closeOverlay(); startBattle(b.n, b.hidden); drawTop(); };
    $('#b', o).onclick = () => { closeOverlay(); stopBattle(); if (!b.hidden) stageSel = b.n; render(); };
    return;
  }
  const rankUp = K.heroRank(S) > rankBefore ? D.HERO_RANKS[K.heroRank(S)] : null;
  const canNext = !b.hidden && b.n < K.MAX_STAGE;
  const o = overlay(`<div class="huge reveal">勝利！</div><div class="card center"><h2>手に入れたもの</h2>${INK(got.ink)}　${PAPER(got.paper)}${got.shiori ? `　${SHIORI(got.shiori)}` : ''}</div>
    ${rankUp ? `<div class="card center"><b>能力が進化：「${rankUp.name}」</b><br>${rankUp.note}<br>戦力 ${f(before)} → <b>${f(K.power(S))}</b></div>` : ''}
    ${canNext ? '<button class="btn pri" id="a">次のステージへ</button>' : b.hidden ? '' : '<div>いまの版の最後まで到達しました。</div>'}<button class="btn" id="b">もどる</button>`);
  $('#b', o).onclick = close;
  const next = () => { closeOverlay(); stageSel = null; enterStage(b.n + 1); };
  if (canNext) $('#a', o).onclick = next;
  const info = b.info;
  if (b.hidden) { if (got.first) { const h = K.hidden(b.hidden); $('#b', o).onclick = () => { closeOverlay(); stopBattle(); render(); story(h.name, [h.outro], null, h.bg); }; } return; }
  if (got.first && info.no === D.STAGES_PER_CHAPTER) {
    const end = D.PART_END.find(p => p.at === b.n);
    close(); story(info.ch.name + '　幕引き', [].concat(info.ch.outro), end ? () => story(end.title, end.lines) : null, info.ch.id); return; }
  if (S.auto && canNext && !rankUp && b.n % D.STAGES_PER_CHAPTER !== 0) {
    const btn = $('#a', o); let left = 3; btn.textContent = `次のステージへ（${left}）`;
    const t = setInterval(() => { if (!btn.isConnected) return clearInterval(t); if (--left <= 0) { clearInterval(t); next(); } else btn.textContent = `次のステージへ（${left}）`; }, 700);
  }
}

// ---- 仲間 ----
let filter = 'all';
function team() {
  if (sel) return detail(sel);
  const own = Object.keys(S.chars).filter(id => filter === 'all' || D.charById(id).attr === filter).sort((a, b) => K.charPower(S, b) - K.charPower(S, a));
  const cell = id => { const o = S.chars[id]; return card(id, o.stage, o.br, { tag: 'button', attrs: `data-id="${id}"`,
    extra: (S.party.includes(id) ? '<span class="in">出撃中</span>' : '') + (K.canEvolve(S, id) ? '<span class="up">進化できる</span>' : K.canAwaken(S, id) ? '<span class="up">覚醒できる</span>' : ''), name: `${D.charById(id).name} Lv${o.lv}` }); };
  $('#view').innerHTML = `<div class="pad">
    <div class="card"><h2>編成</h2>${partyCards('button', i => ({ attrs: `data-slot="${i}"`, cls: slotSel === i ? 'sel' : '' }))}
      <div class="row" style="margin-top:9px"><button class="btn blue small grow" id="auto-p">おまかせ編成</button><button class="btn pri small grow" id="train">まとめて育成</button>${slotSel !== null && S.party[slotSel] ? '<button class="btn small" id="off">外す</button>' : ''}</div>
      <div class="sub center" style="margin-top:6px">${slotSel !== null ? '入れたい仲間か、入れ替える枠を押す' : '枠を押すと入れ替え。下の仲間を押すと育成'}</div></div>
    <div class="row" style="margin-bottom:10px;gap:4px">${[['all', '全']].concat(Object.entries(D.ATTRS).map(([k, v]) => [k, v.name])).map(([k, n]) => `<button class="btn small grow ${filter === k ? 'on' : ''}" data-f="${k}">${k === 'all' ? n : orb(k)}</button>`).join('')}</div>
    <div class="grid">${own.map(cell).join('')}</div></div>`;
  const v = $('#view');
  v.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; render(); });
  v.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => {
    const i = +b.dataset.slot;
    if (slotSel === null) slotSel = i; else { const p = S.party; [p[i], p[slotSel]] = [p[slotSel], p[i]]; slotSel = null; save(); }
    render(); });
  v.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
    const id = b.dataset.id;
    if (slotSel !== null) { const j = S.party.indexOf(id); if (j >= 0) S.party[j] = S.party[slotSel]; S.party[slotSel] = id; slotSel = null; save(); render(); }
    else { sel = id; render(); v.scrollTop = 0; } });
  $('#auto-p').onclick = () => { K.autoParty(S); slotSel = null; save(); render(); };
  $('#train').onclick = () => { const n = K.trainAll(S); save(); render(); pop($('#view'), $('#view').clientWidth / 2, 200, n ? `Lv+${n}！` : 'インクが足りないか、上限です', 'crit'); };
  const off = $('#off'); if (off) off.onclick = () => { if (S.party.filter(Boolean).length > 1) S.party[slotSel] = null; slotSel = null; save(); render(); };
}
function detail(id) {
  const c = D.charById(id), o = S.chars[id], t = K.stats(S, id), cap = K.cap(o);
  const up = n => { let ink = S.ink, c = 0; for (let l = o.lv; l < cap && c < n; l++, c++) { const x = K.lvCost(l); if (ink < x) break; ink -= x; } return c; };
  const row = (a, b, x, y) => `<tr><th>${a}</th><td>${b}</td><th>${x}</th><td>${y}</td></tr>`;
  $('#view').innerHTML = `<div class="pad">
    <div class="show" style="--a:${D.ATTRS[c.attr].color}"><div id="pic" class="bob">${A.char(id, o.stage, o.br)}</div>
      <button class="btn small corner" id="back">◀ 一覧</button>
      <div class="plate"><small>${K.formName(S, id)}（進化${o.stage + 1}/3${o.aw ? '・覚醒' + o.aw : ''}）</small><b>${c.name}</b>${stars(c.rarity)} ${orb(c.attr)}</div></div>
    <table class="stats" style="margin-bottom:12px">
      ${row('レベル', `${o.lv}/${cap}`, '戦力', f(K.charPower(S, id)))}
      ${row('攻撃', f(t.atk), '体力', f(t.hp))}
      ${row('種族', D.RACES[c.race].name, '役割', D.ROLES[c.role].name)}
      ${row('得意属性', D.ATTRS[c.attr].strong.map(a => D.ATTRS[a].name).join(''), '得意種族', D.RACES[D.RACES[c.race].strong].name)}
      ${row('限界突破', `${o.lb}/5`, '必殺Lv', o.ult)}
      ${row('覚醒', `${o.aw}/${K.awMax(S)}`, 'Lv上限', cap)}</table>
    <div class="card"><h2>レベルアップ</h2><div class="sub">次のLv：${INK(K.lvCost(o.lv))}</div>
      <div class="row" style="margin-top:4px"><button class="btn grow" id="l1" ${up(1) ? '' : 'disabled'}>+1</button><button class="btn blue grow" id="l10" ${up(10) ? '' : 'disabled'}>+${up(10) || 10}</button><button class="btn pri grow" id="lmax" ${up(999) ? '' : 'disabled'}>最大</button></div></div>
    <div class="card"><h2>必殺技「${K.ultName(S, id)}」</h2><div style="margin-bottom:6px">${D.ULTS[o.stage === 2 && o.br === 1 ? 'burst' : c.ult]}</div>
      ${o.ult < 10 ? `<button class="btn green wide" id="ult" ${S.paper >= K.ultCost(o.ult) ? '' : 'disabled'}>強化する ${PAPER(K.ultCost(o.ult))}</button>` : '最大まで強化しました'}</div>
    <div class="card"><h2>進化</h2>${o.stage < 2 ? `<div>必要：Lv${cap}と${PAPER(K.evoCost(S, id))}</div><div class="sub">能力が${o.stage ? 30 : 20}倍になり、姿が変わる</div>
      <button class="btn red giant wide" id="evo" style="margin-top:8px" ${K.canEvolve(S, id) ? '' : 'disabled'}>進化する</button>` : '最終進化です'}</div>
    ${o.stage === 2 ? `<div class="card"><h2>覚醒 ${o.aw}/${K.awMax(S)}</h2>${o.aw < K.awMax(S) ? `<div>必要：Lv${cap}と${PAPER(K.awCost(S, id))}</div><div class="sub">能力が${K.AW_MULT}倍、レベル上限が+${K.AW_LV}</div>
      <button class="btn red giant wide" id="aw" style="margin-top:8px" ${K.canAwaken(S, id) ? '' : 'disabled'}>覚醒する</button>` : (o.aw < K.AW_MAX ? '第1部を読み終えると、さらに覚醒できます' : '最大まで覚醒しました')}</div>` : ''}</div>`;
  $('#back').onclick = () => { sel = null; render(); };
  const lv = n => { const before = K.charPower(S, id), k = K.levelUp(S, id, n); if (!k) return; save(); render(); const p = $('#pic'); p.classList.add('jump'); pop($('#view'), $('#view').clientWidth / 2, 150, `Lv+${k} 戦力+${f(K.charPower(S, id) - before)}`, 'crit'); };
  $('#l1').onclick = () => lv(1); $('#l10').onclick = () => lv(10); $('#lmax').onclick = () => lv(999);
  const ub = $('#ult'); if (ub) ub.onclick = () => { K.ultUp(S, id); save(); render(); };
  const ab = $('#aw'); if (ab) ab.onclick = () => {
    const before = K.charPower(S, id); if (!K.awaken(S, id)) return; save(); render();
    const ov = overlay(`<div class="sub">覚醒</div><div style="height:240px" class="burst">${A.char(id, o.stage, o.br)}</div><div class="huge">覚醒 ${S.chars[id].aw}</div><div class="big" style="font-size:20px">戦力 ${f(before)} → ${f(K.charPower(S, id))}</div><button class="btn pri" id="ok">OK</button>`);
    $('#ok', ov).onclick = closeOverlay;
  };
  const eb = $('#evo'); if (eb) eb.onclick = () => {
    if (o.stage === 1 && D.BRANCH[id]) {
      const ov = overlay(`<div class="big">進化先を選ぶ</div><div class="sub">一度選ぶと変えられません</div>
        <div class="row" style="align-items:stretch">${[0, 1].map(br => `<button class="btn grow" data-br="${br}" style="flex-basis:0"><div style="height:130px">${A.char(id, 2, br)}</div>${br ? D.BRANCH[id][0] : c.forms[2]}<small>${br ? '体力型・単体必殺' : '攻撃型'}</small></button>`).join('')}</div><button class="btn" id="no">やめる</button>`);
      ov.querySelectorAll('[data-br]').forEach(b => b.onclick = () => evolveShow(id, +b.dataset.br));
      $('#no', ov).onclick = closeOverlay;
    } else evolveShow(id, 0);
  };
}
function evolveShow(id, br) {
  const o = S.chars[id], before = K.charPower(S, id), old = A.char(id, o.stage, o.br);
  if (!K.evolve(S, id, br)) return closeOverlay();
  save();
  const after = K.charPower(S, id);
  const ov = overlay(`<div class="sub">進化</div><div id="p" style="height:220px">${old}</div><div class="big" id="n">…</div><div class="huge" id="v">${f(before)}</div><button class="btn pri" id="ok" hidden>OK</button>`);
  setTimeout(() => {
    const p = $('#p', ov); if (!p) return; p.innerHTML = A.char(id, o.stage, o.br); p.className = 'burst';
    $('#n', ov).textContent = K.formName(S, id);
    let i = 0; const t = setInterval(() => { i++; $('#v', ov).textContent = f(before * Math.pow(after / before, i / 24)); if (i >= 24) { clearInterval(t); $('#v', ov).innerHTML = `${f(after)}<div style="font-size:24px">戦力${Math.round(after / before)}倍！</div>`; $('#ok', ov).hidden = false; } }, 45);
  }, 600);
  $('#ok', ov).onclick = () => { closeOverlay(); render(); };
}

// ---- 召喚 ----
function summon() {
  const list = K.banners(Date.now()); const b = list[banner] || list[0];
  const figs = b.pick ? [b.pick] : D.CHARS.filter(c => c.rarity === 3 && (!b.attr || c.attr === b.attr)).concat(D.CHARS.filter(c => c.rarity === 2 && c.attr === b.attr)).slice(0, 3).map(c => c.id);
  const color = b.pick ? attrColor(b.pick) : b.attr ? D.ATTRS[b.attr].color : '#7d4fc4';
  $('#view').innerHTML = `<div class="summon">${A.scene('summon')}<div class="pad">
    <div class="banners">${list.map((x, i) => `<button class="btn small ${i === banner ? 'on' : ''}" data-b="${i}">${x.name}</button>`).join('')}</div>
    <div class="hero-banner" style="--a:${color}"><div class="label stroke">${b.name}</div>
      <div class="figs ${figs.length > 1 ? 'trio' : ''}">${figs.map(id => `<div class="bob">${A.char(id, 2, 0)}</div>`).join('')}</div>
      <div class="foot">${stars(3)} 3%　${stars(2)} 17%　${stars(1)} 80%<br>${b.pick ? `★3が出ると50%で「${D.charById(b.pick).name}」` : b.attr ? 'この属性の仲間だけが出る' : '全員が出る'}（絵は最終進化の姿）</div></div>
    <div class="center">あと<b style="font-size:20px;color:#ffe27a">${K.PITY - S.pity}</b>回で★3確定<div class="meter"><i style="width:${S.pity / K.PITY * 100}%"></i></div></div>
    <div class="row" style="margin-top:10px;align-items:stretch"><button class="btn blue giant grow" id="p1" ${S.shiori >= 100 ? '' : 'disabled'}>1回<small>${SHIORI(100)}</small></button><button class="btn green giant grow" id="p10" ${S.shiori >= 1000 ? '' : 'disabled'}>10回<small>${SHIORI(1000)}</small></button></div>
    <div class="center" style="font-size:11px;margin-top:10px">10回は★2以上を1体保証。重なると限界突破（+25%）<br>${ic('shiori')}はステージの初クリアで手に入る</div></div></div>`;
  $('#view').querySelectorAll('[data-b]').forEach(x => x.onclick = () => { banner = +x.dataset.b; render(); });
  const doPull = n => {
    const r = K.pull(S, b, n); if (!r) return; save(); drawTop();
    const best = Math.max(...r.map(x => x.rarity));
    const o = overlay(`<div class="reveal" style="height:130px">${A.ic('book').replace('class="ic"', '')}</div><div class="big">${best === 3 ? '<span class="star">ページが金色に輝く…！</span>' : 'ページをめくる…'}</div><button class="btn pri">めくる</button>`, 'summon');
    $('button', o).onclick = () => {
      const o2 = overlay(`<div class="grid" style="grid-template-columns:repeat(${n > 1 ? 4 : 1},1fr);${n > 1 ? '' : 'width:200px;margin:auto'}">${r.map((x, i) => card(x.id, 0, 0, { cls: 'reveal', attrs: `data-d="${i}"`, extra: `<span class="in">${x.isNew ? 'NEW' : x.bonus ? '紙+' + x.bonus : '突破' + x.lb}</span>` })).join('')}</div><button class="btn pri" id="ok">OK</button><button class="btn" id="again" ${S.shiori >= 100 * n ? '' : 'disabled'}>もう一度</button>`, 'summon');
      o2.querySelectorAll('[data-d]').forEach(c => c.style.animationDelay = c.dataset.d * .12 + 's');
      $('#ok', o2).onclick = () => { closeOverlay(); render(); };
      $('#again', o2).onclick = () => { closeOverlay(); render(); doPull(n); };
    };
  };
  $('#p1').onclick = () => doPull(1); $('#p10').onclick = () => doPull(10);
}

// ---- 図鑑・他 ----
function more() {
  const own = Object.keys(S.chars).length;
  $('#view').innerHTML = `<div class="pad">
    <div class="card"><h2>図鑑 ${own}/${D.CHARS.length}</h2><div class="grid">${D.CHARS.map(c => { const o = S.chars[c.id]; return o ? card(c.id, o.stage, o.br)
      : `<div class="cell hidden r${c.rarity}"><div class="pic">${A.shadow(c.id)}</div><span class="st">${stars(c.rarity)}</span><span class="nm">？？？</span></div>`; }).join('')}</div></div>
    <div class="card"><h2>相性と組み合わせ</h2><div class="sub">紅→翠→蒼→紅（矢印の先に強い）。金と紫は互いに強い。同じ属性3体、または5色そろいで効果。</div>
      ${D.BONDS.map(b => `<div class="sub">・${b.name}：${b.need.every(n => S.chars[n]) ? b.need.map(n => D.charById(n).name).join('＋') : '？？？'}</div>`).join('')}</div>
    <div class="card"><h2>物語を読み返す</h2>${K.library(S).map((c, i) => `<div style="margin-top:8px"><b>${c.name}</b><div class="rws">${c.list.map((x, j) => `<button class="btn small" data-st="${i}-${j}">${x.title}</button>`).join('')}</div></div>`).join('') || '<div class="sub">出撃すると、ここで読み返せます</div>'}</div>
    <div class="card"><h2>これから追加</h2><div class="sub">8章より先、拠点「余白堂」、装備、転生「改訂版」</div></div>
    <div class="card"><h2>データ</h2><div class="sub">自動で保存されます。機種変更や不具合に備えて、ときどき書き出してください。</div>
      <div class="row"><button class="btn small" id="exp">書き出し</button><button class="btn small" id="imp">読み込み</button><button class="btn small" id="reset">最初から</button></div>
      <button class="btn small" id="gallery">絵の確認（試作用）</button>
      <div class="sub">版 ${D.VERSION}</div></div></div>`;
  const lib = K.library(S);
  $('#view').querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.st.split('-').map(Number), x = lib[i].list[j]; story(lib[i].name + '　' + x.title, x.lines); });
  $('#gallery').onclick = () => { const o = overlay(`<div class="sub">組み込み済みの絵（ネタばれあり）</div><div class="grid" style="grid-template-columns:repeat(2,1fr)">${D.IMAGES.map(k => `<div class="card" style="padding:4px"><div style="height:150px"><img src="img/c/${k}.webp" alt="${k}"></div></div>`).join('')}</div><button class="btn pri" id="c">閉じる</button>`);
    $('#c', o).onclick = closeOverlay; };
  $('#exp').onclick = () => { const o = overlay(`<div>このコードをメモに保存してください</div><textarea rows="8" readonly>${K.exportCode(S)}</textarea><button class="btn pri" id="cp">コピー</button><button class="btn" id="c">閉じる</button>`);
    $('#cp', o).onclick = e => { const t = $('textarea', o); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => e.target.textContent = 'コピーしました', () => e.target.textContent = '長押しでコピーしてください'); };
    $('#c', o).onclick = closeOverlay; };
  $('#imp').onclick = () => { const o = overlay(`<div>保存したコードを貼り付け（今のデータは上書き）</div><textarea rows="8"></textarea><button class="btn pri" id="ok">読み込む</button><button class="btn" id="c">閉じる</button><div id="msg"></div>`);
    $('#ok', o).onclick = () => { try { const s = K.importCode($('textarea', o).value, Date.now()); if (!s.hero) throw 0; S = s; save(); closeOverlay(); go('home'); } catch (e) { $('#msg', o).textContent = 'コードを読めませんでした。全部コピーできているか確認してください。'; } };
    $('#c', o).onclick = closeOverlay; };
  $('#reset').onclick = () => { const o = overlay(`<div class="big" style="font-size:20px">本当に最初からにしますか？</div><div>仲間もすべて消えます。</div><button class="btn red" id="y">消して最初から</button><button class="btn pri" id="n">やめる</button>`);
    $('#y', o).onclick = () => { S = K.newState(Date.now()); save(); closeOverlay(); intro(); };
    $('#n', o).onclick = closeOverlay; };
}

// ---- はじめ ----
function intro() {
  let gender = 'm';
  const draw = (name = '') => {
    const o = overlay(`<div class="logo">セカイ改稿録</div><div>主人公を選んでください</div>
      <div class="row" style="align-items:stretch">${['m', 'f'].map(x => `<button class="btn grow ${gender === x ? 'pri' : ''}" data-g="${x}"><div style="height:120px">${A.hero(x, 0)}</div>${x === 'm' ? '男の子' : '女の子'}</button>`).join('')}</div>
      <input maxlength="8" placeholder="名前（8文字まで）" value="${esc(name)}"><button class="btn red" id="ok">はじめる</button>`);
    o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { gender = b.dataset.g; draw($('input', o).value); });
    $('#ok', o).onclick = () => { S.hero = { g: gender, name: $('input', o).value.trim() || (gender === 'm' ? 'ツヅル' : 'シオリ') }; save(); closeOverlay(); go('home');
      story('はじまり', ['いつもの帰り道。見慣れた物の上に、短い「説明文」が浮かんで見える。', 'あなたの力は、その文を一文字だけ書き換える「改稿」。', 'まずは仲間と出撃しよう。しおりがたまっているので、召喚で仲間も増やせる。']); };
  };
  draw();
}

// ---- 起動 ----
K.accrue(S, Date.now());
if (!S.hero) { S.hero = { g: 'm', name: '' }; render(); S.hero = null; intro(); } else render();
setInterval(() => { K.accrue(S, Date.now()); if (S.hero) save(); if (tab === 'home' && $('#overlay').hidden) drawTabs(); }, 5000);
document.addEventListener('visibilitychange', () => { K.accrue(S, Date.now()); if (S.hero) save(); if (!document.hidden && tab === 'home' && S.hero) render(); });
window.addEventListener('pagehide', () => { K.accrue(S, Date.now()); if (S.hero) save(); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1')) {
  const sw = navigator.serviceWorker;
  let had = !!sw.controller, reloaded = false;
  // 新しい版に切り替わったら読み直す（戦闘中は次に開いたときに反映）
  sw.addEventListener('controllerchange', () => { if (had && !reloaded && tab !== 'battle') { reloaded = true; location.reload(); } had = true; });
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
}
window.__game = { get S() { return S; }, render, go };
})();
