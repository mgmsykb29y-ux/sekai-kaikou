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

// ---- 共通 ----
function drawTop() {
  $('#top').innerHTML = `<span>戦力 ${f(K.power(S))}</span><span>💧${f(S.ink)}</span><span>📄${f(S.paper)}</span><span>🔖${f(S.shiori)}</span>`;
}
const TABS = [['home', 'ホーム'], ['battle', '戦闘'], ['team', '仲間'], ['summon', '召喚'], ['more', '図鑑・他']];
function drawTabs() {
  const dot = { home: S.bank > 600, team: Object.keys(S.chars).some(id => K.canEvolve(S, id)), summon: S.shiori >= 1000 };
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''} ${dot[k] && tab !== k ? 'dot' : ''}">${n}</button>`).join('');
}
function go(t) { if (tab === 'battle' && t !== 'battle') stopBattle(); tab = t; sel = null; slotSel = null; render(); $('#view').scrollTop = 0; }
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.t); });
function render() { drawTop(); drawTabs(); ({ home, battle: battleView, team, summon, more })[tab](); }
function overlay(html) { const o = $('#overlay'); o.innerHTML = `<div class="box">${html}</div>`; o.hidden = false; o.scrollTop = 0; return o; }
const closeOverlay = () => { $('#overlay').hidden = true; $('#overlay').innerHTML = ''; };
function pop(parent, x, y, text, cls = '') {
  if (parent.querySelectorAll('.pop').length > 28) parent.querySelector('.pop').remove();
  const d = document.createElement('div'); d.className = 'pop ' + cls; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px';
  parent.appendChild(d); setTimeout(() => d.remove(), 900);
}
const sceneBg = ch => `style="background:linear-gradient(${ch.sky[0]},${ch.sky[1]})"`;
const bgParts = ch => `<div class="cloud" style="top:8%;animation-delay:-4s"></div><div class="cloud" style="top:20%;animation-delay:-19s;scale:.7"></div><div class="ground" style="background:${ch.ground}"></div>`;

// ---- ホーム ----
function home() {
  const ch = K.stageInfo(Math.min(K.MAX_STAGE, S.cleared + 1)).ch;
  const ids = S.party.filter(Boolean);
  const pos = [[2, 42], [72, 44], [14, 68], [60, 69], [74, 16]];
  const loot = K.idleLoot(S), rank = D.HERO_RANKS[K.heroRank(S)], next = D.HERO_RANKS[K.heroRank(S) + 1];
  $('#view').innerHTML = `
  <div class="scene" id="plaza" ${sceneBg(ch)}>${bgParts(ch)}
    <div class="actor bob" data-hero style="left:calc(50% - 55px);top:30%;width:110px;height:110px">${A.hero(S.hero.g, K.heroRank(S))}</div>
    ${ids.map((id, i) => `<div class="actor bob" data-c="${id}" style="left:${pos[i][0]}%;top:${pos[i][1]}%;animation-delay:-${i * .33}s">${A.char(id, S.chars[id].stage, S.chars[id].br)}</div>`).join('')}
    <div style="position:absolute;left:8px;top:6px;font-weight:800;font-size:12px;background:#fffc;border-radius:10px;padding:2px 8px">画面をタップでインク集め</div>
  </div>
  <div class="pad">
    <div class="card"><div class="row"><div class="grow"><h2>仲間の巡回</h2>
      <div>💧${f(loot.ink)}　📄${f(loot.paper)}</div><div class="sub">${Math.floor(S.bank / 3600)}時間${Math.floor(S.bank / 60) % 60}分ぶん（最大8時間）</div></div>
      <button class="btn pri" id="claim">まとめて受取</button></div></div>
    <div class="row" style="margin-bottom:10px"><button class="btn red grow" id="toBattle">出撃する（${K.stageInfo(Math.min(K.MAX_STAGE, S.cleared + 1)).label}）</button><button class="btn" id="train">まとめて育成</button></div>
    <div class="card"><h2>${esc(S.hero.name)}の能力「書き換え」：${rank.name}</h2><div class="sub">${rank.note}</div>
      ${next ? `<div class="sub">次の段階「${next.name}」まで あと${next.at - S.cleared}ステージ（${next.note}）</div>` : ''}</div>
  </div>`;
  const plaza = $('#plaza');
  plaza.addEventListener('pointerdown', e => {
    const r = plaza.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const v = K.tap(S); pop(plaza, x, y - 24, '+' + f(v), 'coin');
    const a = e.target.closest('.actor');
    if (a) { a.classList.remove('jump'); void a.offsetWidth; a.classList.add('jump');
      const id = a.dataset.c; const lines = ['！', 'やるぞ！', 'えへへ', 'まかせて', 'なでた？', '今日もがんばる'];
      pop(plaza, a.offsetLeft + a.offsetWidth / 2, a.offsetTop, (id ? D.charById(id).name + '「' : '「') + lines[Math.floor(Math.random() * lines.length)] + '」'); }
    drawTop();
  });
  $('#claim').onclick = () => { K.accrue(S, Date.now()); const l = K.claim(S); save(); render();
    const v = $('#view'); pop(v, v.clientWidth / 2, v.clientHeight * .5, `💧+${f(l.ink)}  📄+${f(l.paper)}`, 'crit'); };
  $('#train').onclick = () => { const before = K.power(S), n = K.trainAll(S); save(); render();
    const v = $('#view'); pop(v, v.clientWidth / 2, v.clientHeight * .4, n ? `Lv+${n}！ 戦力 ${f(before)}→${f(K.power(S))}` : 'インクが足りないか、上限です', n ? 'crit' : ''); };
  $('#toBattle').onclick = () => go('battle');
}

// ---- 戦闘 ----
let stageSel = null;
function battleView() {
  if (battle) return;
  const n = stageSel || Math.min(K.MAX_STAGE, S.cleared + 1), info = K.stageInfo(n);
  const maxR = K.maxRewrites(S); S.rewrites = S.rewrites.slice(0, maxR);
  const boss = info.ch.boss;
  $('#view').innerHTML = `<div class="pad">
    <div class="card center"><div class="row"><button class="btn small" id="prev" ${n <= 1 ? 'disabled' : ''}>◀</button>
      <div class="grow"><div class="big" style="font-size:22px">${info.label}${info.boss ? '　ボス' : ''}</div><div class="sub">${n <= S.cleared ? 'クリア済み' : '初クリアで🔖と3倍の報酬'}</div></div>
      <button class="btn small" id="next" ${n > S.cleared || n >= K.MAX_STAGE ? 'disabled' : ''}>▶</button></div>
      <div style="margin-top:6px">敵の性質：${info.traits.length ? info.traits.map(t => `<b class="chip" style="background:#1d1b3a">${D.TRAITS[t]}</b> `).join('') : 'なし'}</div>
      <div class="sub">出やすい敵の属性：${[...new Set(info.ch.enemies.map(e => e[1]).concat(info.boss ? boss[1] : []))].map(chip).join(' ')}</div></div>
    <div class="card"><h2>改稿（${maxR}つまで）</h2><div class="row">${D.REWRITES.map(r => r.unlock <= S.cleared
      ? `<button class="btn small ${S.rewrites.includes(r.id) ? 'on' : ''}" data-rw="${r.id}">${r.from}→${r.to}</button>`
      : `<button class="btn small" disabled>？？？（${r.unlock}クリア）</button>`).join('')}</div>
      <div class="sub">敵の性質と合う改稿ほど効果が大きい</div></div>
    <div class="card"><div class="row"><h2 class="grow">編成　戦力 ${f(K.power(S))}</h2><button class="btn small" id="auto-p">おまかせ</button></div>
      <div class="slots">${S.party.map((id, i) => `<div class="cell ${id ? 'r' + D.charById(id).rarity : ''}"><div class="tag">${i < 2 ? '前' : '後'}</div>${id ? `<div class="pic">${A.char(id, S.chars[id].stage, S.chars[id].br)}</div>${D.charById(id).name}` : '<div class="pic"></div>空き'}</div>`).join('')}</div>
      <div class="sub">${K.partyMods(S).list.length ? '発動中：' + K.partyMods(S).list.join('・') : '特定の組み合わせで特殊効果'}</div></div>
    <button class="btn red" id="start" style="width:100%;font-size:19px">出撃！</button>
    <label class="row sub" style="justify-content:center;margin-top:12px;font-size:14px"><input type="checkbox" id="autonext" ${S.auto ? 'checked' : ''}> 勝ったら自動で次へ</label>
  </div>`;
  $('#prev').onclick = () => { stageSel = n - 1; render(); };
  $('#next').onclick = () => { stageSel = n + 1; render(); };
  $('#view').querySelectorAll('[data-rw]').forEach(b => b.onclick = () => {
    const id = b.dataset.rw, i = S.rewrites.indexOf(id);
    if (i >= 0) S.rewrites.splice(i, 1); else { S.rewrites.push(id); if (S.rewrites.length > maxR) S.rewrites.shift(); }
    save(); render(); });
  $('#auto-p').onclick = () => { K.autoParty(S); save(); render(); };
  $('#autonext').onchange = e => { S.auto = e.target.checked; save(); };
  const start = () => {
    const ci = info.ci, key = 'ch' + ci;
    if (!S.seen[key]) { S.seen[key] = 1; save(); story(info.ch.name, info.ch.intro, () => startBattle(n)); } else startBattle(n);
  };
  $('#start').onclick = start;
}
function story(title, lines, done) {
  let i = 0;
  const show = () => {
    const o = overlay(`<div class="sub">${title}</div><div style="font-size:17px;line-height:2">${lines.slice(0, i + 1).map(l => `<p>${l}</p>`).join('')}</div><button class="btn pri">${i < lines.length - 1 ? 'つづき' : '進む'}</button>`);
    $('button', o).onclick = () => { if (++i < lines.length) show(); else { closeOverlay(); done && done(); } };
  };
  show();
}
const stopBattle = () => { clearInterval(timer); timer = null; battle = null; };
function startBattle(n) {
  stopBattle();
  battle = K.newBattle(S, n);
  const info = battle.info;
  $('#view').innerHTML = `<div class="scene" id="field" ${sceneBg(info.ch)} style="height:100%">${bgParts(info.ch)}<div id="actors"></div>
    <div style="position:absolute;top:6px;left:8px;right:8px;display:flex;justify-content:space-between;font-weight:800;z-index:10">
      <span id="winfo" style="background:#fffc;border-radius:10px;padding:2px 10px"></span>
      <span class="row"><button class="btn small" id="spd">×${S.speed}</button><button class="btn small" id="skip">スキップ</button><button class="btn small" id="quit">撤退</button></span></div>
    <div style="position:absolute;bottom:10px;left:0;right:0;text-align:center;font-weight:800;color:#fff;text-shadow:0 2px 3px #000">タップで必殺ゲージを後押し</div></div>`;
  $('#view .scene').style.cssText += ';height:100%';
  const field = $('#field');
  const els = new Map();
  const W = field.clientWidth, H = field.clientHeight;
  const place = (u) => {
    const d = document.createElement('div'); d.className = 'unit' + (u.side ? ' foeu' : '') + (u.boss ? ' bossu' : '');
    let x, y, size = 74;
    if (u.side === 0) { x = u.slot < 2 ? W * .27 : W * .04; y = u.slot < 2 ? H * (.34 + u.slot * .24) : H * (.22 + (u.slot - 2) * .22); }
    else if (u.boss) { size = Math.min(170, W * .42); x = W - size - 12; y = H * .34; }
    else { const col = u.slot % 2; x = W - 80 - (col ? 0 : 72) ; x = col ? W - 76 : W - 146; y = H * (.2 + Math.floor(u.slot / 2) * .22 + col * .07); size = 66; }
    d.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
    d.innerHTML = `<div class="pic"><div class="bob" style="width:100%;height:100%;animation-delay:-${Math.random()}s">${u.side ? A.enemy(u) : A.char(u.id, u.stage, u.br)}</div></div><div class="bar"><i style="width:100%"></i></div>${u.side ? '' : '<div class="bar g"><i style="width:0"></i></div>'}`;
    $('#actors').appendChild(d); els.set(u, { d, x: x + size / 2, y, hp: $('.bar i', d), g: u.side ? null : $('.bar.g i', d) });
  };
  battle.units.forEach(place);
  const placeFoes = () => { els.forEach((v, u) => { if (u.side) { v.d.remove(); els.delete(u); } }); battle.enemies.forEach(place); $('#winfo').textContent = `${info.label}　${battle.wave}/${battle.waves}波`; };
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
        pop(field, t.x + (Math.random() * 30 - 15), t.y + Math.random() * 20, f(e.v), e.from.side ? 'bad' : e.ult ? 'ult' : e.crit ? 'crit' : '');
        if (e.crit && !e.from.side) blink(field, 'shake', 300);
      } else if (e.type === 'heal') { const t = els.get(e.to); if (t && e.v > 1) pop(field, t.x, t.y, '+' + f(e.v), 'heal'); }
      else if (e.type === 'ult') { say(`${e.from.name}「${e.name}」`); const a = els.get(e.from); if (a) blink(a.d, 'jump', 350); blink(field, 'shake', 300); }
      else if (e.type === 'wave') { placeFoes(); say(info.boss && battle.wave === battle.waves ? '強敵出現：' + info.ch.boss[0] : `第${battle.wave}波`); }
    }
  };
  const paint = () => els.forEach((v, u) => { v.hp.style.width = Math.max(0, u.hp / u.max * 100) + '%'; if (v.g) v.g.style.width = u.gauge + '%'; v.d.classList.toggle('dead', u.hp <= 0); });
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
    $('#a', o).onclick = () => { K.trainAll(S); save(); closeOverlay(); startBattle(b.n); drawTop(); };
    $('#b', o).onclick = () => { closeOverlay(); stopBattle(); stageSel = b.n; render(); };
    return;
  }
  const rankUp = K.heroRank(S) > rankBefore ? D.HERO_RANKS[K.heroRank(S)] : null;
  const canNext = b.n < K.MAX_STAGE;
  const o = overlay(`<div class="huge reveal">勝利！</div><div class="card center">💧+${f(got.ink)}　📄+${f(got.paper)}${got.shiori ? `　🔖+${got.shiori}` : ''}</div>
    ${rankUp ? `<div class="card center"><b>能力が進化：「${rankUp.name}」</b><br>${rankUp.note}<br>戦力 ${f(before)} → <b>${f(K.power(S))}</b></div>` : ''}
    ${canNext ? '<button class="btn pri" id="a">次のステージへ</button>' : '<div>いまの版の最後まで到達しました。</div>'}<button class="btn" id="b">もどる</button>`);
  $('#b', o).onclick = close;
  const next = () => { closeOverlay(); stageSel = null; startBattle(b.n + 1); drawTop(); };
  if (canNext) $('#a', o).onclick = next;
  const info = b.info;
  if (got.first && info.no === D.STAGES_PER_CHAPTER) { close(); story(info.ch.name + '　幕引き', [info.ch.outro]); return; }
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
  const cell = id => { const c = D.charById(id), o = S.chars[id]; return `<button class="cell r${c.rarity}" data-id="${id}"><div class="tag">${chip(c.attr)}</div>${S.party.includes(id) ? '<div class="in">出撃中</div>' : ''}<div class="pic">${A.char(id, o.stage, o.br)}</div>${c.name}<br>Lv${o.lv}${K.canEvolve(S, id) ? ' <b style="color:#e5483f">進化可</b>' : ''}</button>`; };
  $('#view').innerHTML = `<div class="pad">
    <div class="card"><div class="row"><h2 class="grow">編成（枠を2つ押すと入れ替え）</h2></div>
      <div class="slots">${S.party.map((id, i) => `<button class="cell ${slotSel === i ? 'sel' : ''}" data-slot="${i}"><div class="tag">${i < 2 ? '前' : '後'}</div>${id ? `<div class="pic">${A.char(id, S.chars[id].stage, S.chars[id].br)}</div>${D.charById(id).name}` : '<div class="pic"></div>空き'}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><button class="btn small grow" id="auto-p">おまかせ編成</button><button class="btn small pri grow" id="train">まとめて育成</button>${slotSel !== null && S.party[slotSel] ? '<button class="btn small" id="off">外す</button>' : ''}</div></div>
    <div class="row" style="margin-bottom:8px">${[['all', '全']].concat(Object.entries(D.ATTRS).map(([k, v]) => [k, v.name])).map(([k, n]) => `<button class="btn small ${filter === k ? 'on' : ''}" data-f="${k}">${n}</button>`).join('')}</div>
    <div class="sub">${slotSel !== null ? '入れたい仲間か、入れ替える枠を押す' : '仲間を押すと育成'}</div>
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
  const c = D.charById(id), o = S.chars[id], t = K.stats(S, id), cap = K.LV_CAP[o.stage];
  const up = n => { let ink = S.ink, c = 0; for (let l = o.lv; l < cap && c < n; l++, c++) { const x = K.lvCost(l); if (ink < x) break; ink -= x; } return c; };
  $('#view').innerHTML = `<div class="pad">
    <button class="btn small" id="back">◀ 一覧</button>
    <div class="card center"><div id="pic" class="bob" style="height:180px">${A.char(id, o.stage, o.br)}</div>
      <div>${stars(c.rarity)} ${chip(c.attr)} ${D.RACES[c.race].name}・${D.ROLES[c.role].name}役　限界突破${o.lb}/5</div>
      <div class="big" style="font-size:22px">${c.name}</div><div>${K.formName(S, id)}（進化${o.stage + 1}/3）</div>
      <div class="sub">攻撃 ${f(t.atk)}　体力 ${f(t.hp)}　戦力 ${f(K.charPower(S, id))}</div>
      <div class="sub">属性：${D.ATTRS[c.attr].strong.map(a => D.ATTRS[a].name).join('')}に強い／種族：${D.RACES[D.RACES[c.race].strong].name}に強い</div></div>
    <div class="card"><h2>レベル ${o.lv} / ${cap}</h2><div class="sub">次のLv：💧${f(K.lvCost(o.lv))}</div>
      <div class="row"><button class="btn grow" id="l1" ${up(1) ? '' : 'disabled'}>+1</button><button class="btn grow" id="l10" ${up(10) ? '' : 'disabled'}>+${up(10) || 10}</button><button class="btn pri grow" id="lmax" ${up(999) ? '' : 'disabled'}>最大</button></div></div>
    <div class="card"><h2>必殺技「${K.ultName(S, id)}」Lv${o.ult}</h2><div class="sub">${D.ULTS[o.stage === 2 && o.br === 1 ? 'burst' : c.ult]}</div>
      ${o.ult < 10 ? `<button class="btn" id="ult" ${S.paper >= K.ultCost(o.ult) ? '' : 'disabled'}>強化 📄${f(K.ultCost(o.ult))}</button>` : '最大'}</div>
    <div class="card"><h2>進化</h2>${o.stage < 2 ? `<div>必要：Lv${cap}と📄${f(K.evoCost(S, id))}</div><div class="sub">能力が${o.stage ? 30 : 20}倍になり、姿が変わる</div>
      <button class="btn red" id="evo" style="width:100%;margin-top:6px" ${K.canEvolve(S, id) ? '' : 'disabled'}>進化する</button>` : '最終進化です'}</div></div>`;
  $('#back').onclick = () => { sel = null; render(); };
  const lv = n => { const before = K.charPower(S, id), k = K.levelUp(S, id, n); if (!k) return; save(); render(); const p = $('#pic'); p.classList.add('jump'); pop($('#view'), $('#view').clientWidth / 2, 150, `Lv+${k} 戦力+${f(K.charPower(S, id) - before)}`, 'crit'); };
  $('#l1').onclick = () => lv(1); $('#l10').onclick = () => lv(10); $('#lmax').onclick = () => lv(999);
  const ub = $('#ult'); if (ub) ub.onclick = () => { K.ultUp(S, id); save(); render(); };
  const eb = $('#evo'); if (eb) eb.onclick = () => {
    if (o.stage === 1 && D.BRANCH[id]) {
      const ov = overlay(`<div class="big" style="font-size:20px">進化先を選ぶ</div><div class="sub">一度選ぶと変えられません</div>
        <div class="row" style="align-items:stretch">${[0, 1].map(br => `<button class="btn grow" data-br="${br}" style="flex-basis:0"><div style="height:110px">${A.char(id, 2, br)}</div>${br ? D.BRANCH[id][0] : c.forms[2]}<div class="sub">${br ? '体力型・単体必殺' : '攻撃型'}</div></button>`).join('')}</div><button class="btn" id="no">やめる</button>`);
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
  $('#view').innerHTML = `<div class="pad">
    <div class="row" style="margin-bottom:10px">${list.map((x, i) => `<button class="btn small ${i === banner ? 'on' : ''}" data-b="${i}">${x.name}</button>`).join('')}</div>
    <div class="card center"><h2>${b.name}</h2><div style="height:170px;font-size:90px" class="bob">${b.pick ? A.char(b.pick, S.chars[b.pick] ? S.chars[b.pick].stage : 0) : '📖'}</div>
      <div>★3 3%　★2 17%　★1 80%</div>
      <div class="sub">${b.pick ? '★3が出ると50%で注目の仲間' : b.attr ? 'この属性の仲間だけが出る' : '全員が出る'}</div>
      <div><b>あと${K.PITY - S.pity}回で★3確定</b></div><div class="sub">10回は★2以上を1体保証。重なると限界突破（+25%）</div></div>
    <div class="row"><button class="btn grow" id="p1" ${S.shiori >= 100 ? '' : 'disabled'}>1回<br>🔖100</button><button class="btn pri grow" id="p10" ${S.shiori >= 1000 ? '' : 'disabled'}>10回<br>🔖1,000</button></div>
    <div class="sub center">🔖はステージの初クリアで手に入る</div></div>`;
  $('#view').querySelectorAll('[data-b]').forEach(x => x.onclick = () => { banner = +x.dataset.b; render(); });
  const doPull = n => {
    const r = K.pull(S, b, n); if (!r) return; save(); drawTop();
    const best = Math.max(...r.map(x => x.rarity));
    const o = overlay(`<div class="reveal" style="font-size:96px">📖</div><div class="big">${best === 3 ? '<span class="star">ページが金色に輝く…！</span>' : 'ページをめくる…'}</div><button class="btn pri">めくる</button>`);
    $('button', o).onclick = () => {
      const o2 = overlay(`<div class="grid" style="color:#1d1b3a;grid-template-columns:repeat(${n > 1 ? 4 : 1},1fr)">${r.map((x, i) => `<div class="cell r${x.rarity} reveal" style="animation-delay:${i * .12}s"><div class="pic">${A.char(x.id, 0)}</div>${stars(x.rarity)}<br>${D.charById(x.id).name}<br><span style="color:#e5483f">${x.isNew ? 'NEW' : x.bonus ? '📄+' + x.bonus : '限界突破' + x.lb}</span></div>`).join('')}</div><button class="btn pri" id="ok">OK</button><button class="btn" id="again" ${S.shiori >= 100 * n ? '' : 'disabled'}>もう一度</button>`);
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
    <div class="card"><h2>図鑑 ${own}/${D.CHARS.length}</h2><div class="grid">${D.CHARS.map(c => { const o = S.chars[c.id]; return `<div class="cell r${c.rarity}"><div class="pic ${o ? '' : 'unknown'}">${A.char(c.id, o ? o.stage : 0, o ? o.br : 0)}</div>${o ? c.name : '？？？'}</div>`; }).join('')}</div></div>
    <div class="card"><h2>相性と組み合わせ</h2><div class="sub">紅→翠→蒼→紅（矢印の先に強い）。金と紫は互いに強い。同じ属性3体、または5色そろいで効果。</div>
      ${D.BONDS.map(b => `<div class="sub">・${b.name}：${b.need.every(n => S.chars[n]) ? b.need.map(n => D.charById(n).name).join('＋') : '？？？'}</div>`).join('')}</div>
    <div class="card"><h2>これから追加</h2><div class="sub">拠点「余白堂」、特殊攻略と裏ボス、転生「改訂版」、装備、覚醒</div></div>
    <div class="card"><h2>データ</h2><div class="sub">自動で保存されます。機種変更や不具合に備えて、ときどき書き出してください。</div>
      <div class="row"><button class="btn small" id="exp">書き出し</button><button class="btn small" id="imp">読み込み</button><button class="btn small" id="reset">最初から</button></div>
      <button class="btn small" id="gallery">絵の確認（試作用）</button>
      <div class="sub">版 ${D.VERSION}</div></div></div>`;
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
    const o = overlay(`<div class="huge" style="font-size:32px">セカイ改稿録</div><div>主人公を選んでください</div>
      <div class="row" style="align-items:stretch">${['m', 'f'].map(x => `<button class="btn grow ${gender === x ? 'pri' : ''}" data-g="${x}"><div style="height:120px">${A.hero(x, 0)}</div>${x === 'm' ? '男の子' : '女の子'}</button>`).join('')}</div>
      <input maxlength="8" placeholder="名前（8文字まで）" value="${esc(name)}"><button class="btn red" id="ok">はじめる</button>`);
    o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { gender = b.dataset.g; draw($('input', o).value); });
    $('#ok', o).onclick = () => { S.hero = { g: gender, name: $('input', o).value.trim() || (gender === 'm' ? 'ツヅル' : 'シオリ') }; save(); closeOverlay(); go('home');
      story('はじまり', ['いつもの帰り道。見慣れた物の上に、短い「説明文」が浮かんで見える。', 'あなたの力は、その文を一文字だけ書き換える「改稿」。', 'まずは仲間と出撃しよう。🔖がたまっているので、召喚で仲間も増やせる。']); };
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
