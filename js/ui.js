(function () {
const $ = (q, el = document) => el.querySelector(q);
const store = (() => { try { localStorage.setItem('_t', '1'); return localStorage; } catch (e) { const m = {}; return { getItem: k => m[k] || null, setItem: (k, v) => m[k] = v }; } })();
let S = K.load(store, Date.now());
// 改訂版の演出の色
const SHU = { c: ['#ff4a2f', '#ffd34d', '#fff3c0'], bit: 'star', g: 0 }, VEIL = { c: ['#9fe8ff', '#ffffff', '#5ab8e8'], bit: 'shard', g: 400 }, RAGE = { c: ['#ff2a2a', '#ff8a3a', '#7a0000'], bit: 'shard', g: 0 };
let tab = 'home', battle = null, timer = null, sel = null, slotSel = null, banner = 0, trialSel = null, tierSel = 1;
const f = K.fmt;
const save = () => K.save(S, store);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stars = r => '<span class="star">' + '★'.repeat(r) + '</span>';
const chip = a => `<span class="chip" style="background:${D.ATTRS[a].color}">${D.ATTRS[a].name}</span>`;
const orb = a => `<span class="orb" style="--a:${D.ATTRS[a].color}">${D.ATTRS[a].name}</span>`;
const ic = n => A.ic(n);
// 召喚の本：銀（通常）・金（属性や曜日）・虹（ピックアップや限定）
const bookOf = b => b.pick || b.typo || b.sun || b.lim ? 'rainbow' : b.attr || b.day ? 'gold' : 'silver';
const bookImg = (k, cls = 'bkimg') => `<img class="${cls}" src="img/ui/bk_${k}.webp" alt="">`;
const emb = a => pic('at_' + a, 'emb');
const SUMI = v => ic('sumi') + f(v);
const INK = v => ic('ink') + f(v), PAPER = v => ic('paper') + f(v), SHIORI = v => ic('shiori') + f(v);
// 描き下ろしの印（種族・役割・性質・施設）。画像のないものは空にして文字だけにする
const TIC = { hard: 'tr_hard', fast: 'tr_fast', big: 'tr_big', sharp: 'tr_sharp', regen: 'tr_regen', pack: 'tr_pack', thorn: 'tr_thorn', veil: 'tr_veil', rage: 'tr_rage' };
const pic = (k, cls = 'mk') => k ? `<img class="${cls}" src="img/ui/${k}.webp" alt="">` : '';
const raceIc = r => pic('rc_' + r), roleIc = r => ({ atk: pic('ro_atk'), def: pic('ro_def'), heal: pic('ro_heal'), sup: pic('ro_sup') })[r] || '';
const traitIc = t => pic(TIC[t]), traitTxt = t => traitIc(t) + D.TRAITS[t];
const attrColor = id => D.ATTRS[D.charById(id).attr].color;
// キャラの札。tag は <div> か <button>
function card(id, stage, br, { tag = 'div', attrs = '', cls = '', extra = '', name } = {}) {
  const c = D.charById(id);
  return `<${tag} class="cell r${c.rarity} ${cls}" style="--a:${D.ATTRS[c.attr].color}" data-lp="${id}" ${attrs}><div class="pic">${A.char(id, stage, br)}</div>${orb(c.attr)}<span class="st">${stars(c.rarity)}</span><span class="nm">${name || (S.chars[id] && D.EVO_NAMES[id] ? K.dispName(S, id) : c.name)}</span>${extra}${S.chars[id] && S.chars[id].shu ? '<span class="shumark">朱</span>' : ''}${S.chars[id] && S.chars[id].lb > 0 ? `<span class="lbmark">+${S.chars[id].lb}</span>` : ''}${S.fresh[id] ? '<span class="newbadge">NEW</span>' : ''}</${tag}>`;
}
const obadge = id => { const o = K.origin(id); return o && o.k !== 'nor' ? `<span class="obadge o-${o.k}">${o.t}</span>` : ''; };
// 敵との相性の印：▲ 有利　▼ 不利（敵全体の平均）
const affMark = (id, foes) => {
  if (!foes || !foes.length) return '';
  const c = D.charById(id), v = foes.reduce((a, e) => a + K.affinity(c, { attr: e[1], race: e[2] }), 0) / foes.length;
  return v > 1.15 ? '<span class="aff up">▲</span>' : v < 0.9 ? '<span class="aff down">▼</span>' : '';
};
const partyCards = (tag, attr, foes) => `<div class="slots">${S.party.map((id, i) => {
  const pos = `<span class="pos">${i < 2 ? '前' : '後'}</span>${id ? affMark(id, foes) : ''}`, a = attr(i);
  return id ? card(id, S.chars[id].stage, S.chars[id].br, { tag, attrs: a.attrs, cls: a.cls, extra: pos, name: `Lv${S.chars[id].lv}` })
    : `<${tag} class="cell empty ${a.cls}" ${a.attrs}>空き${pos}</${tag}>`; }).join('')}</div>`;

// ---- 共通 ----
const HERO = () => S.hero || { g: 'm', name: '' };
function drawTop() {
  const rank = D.HERO_RANKS[K.heroRank(S)];
  const t = K.title(S);
  $('#top').innerHTML = `<div class="face${t ? ' title' + Math.min(4, S.rev) : ''}">${A.hero(HERO().g, 0)}</div>
    <div class="who">${esc(HERO().name)}<small>読者Lv${K.rkLv(S)}　${t || K.towerTitle(S.tower) || K.dsTitle(S) || K.nmTitle(S) || K.mrTitle(S) ? `<b class="ttl">${[t, K.towerTitle(S.tower), K.dsTitle(S), K.nmTitle(S), K.mrTitle(S)].filter(Boolean).join('・')}</b>` : '書き換え：' + rank.name}</small></div>
    <div class="res"><span>${ic('power')}${f(K.power(S))}</span><span>${ic('ink')}${f(S.ink)}</span><span>${ic('paper')}${f(S.paper)}</span><span>${ic('shiori')}${f(S.shiori)}</span></div>`;
}
const alerts = () => ({ home: S.bank > 600, team: Object.keys(S.chars).some(id => K.canEvolve(S, id) || K.canAwaken(S, id) || K.canShu(S, id)), summon: S.shiori >= 1000 });
// ホーム以外では、上の帯の下に「ホーム」「メニュー」だけを出す（ホームとメニューの画面では出さない）
function drawTabs() {
  const nav = $('#nav'), show = tab !== 'home' && tab !== 'more';
  nav.hidden = !show; if (!show) return;
  nav.innerHTML = `<button id="nvMenu"><img class="tic" src="img/ui/ui_menu.webp" alt="">メニューへ</button><button id="nvHome"><img class="tic" src="img/ui/ui_home.webp" alt="">ホームへ</button>`;
}
const OPLOG = [], ERRLOG = [];
const logOp = t => { OPLOG.push(new Date().toTimeString().slice(0, 8) + ' ' + t); if (OPLOG.length > 30) OPLOG.shift(); };
window.addEventListener('error', e => { ERRLOG.push((e.message || '') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || '')); if (ERRLOG.length > 5) ERRLOG.shift(); });
function bugMemo() {
  const p = S.party.filter(Boolean).map(id => { const c = D.charById(id), o = S.chars[id] || {}; return c.name + ' Lv' + (o.lv || '?'); }).join('、');
  return ['【セカイ改稿録 不具合メモ】', '版：' + D.VERSION, '日時：' + new Date().toLocaleString('ja-JP'), '端末：' + navigator.userAgent.slice(0, 120), '画面：' + tab + (msub ? '/' + msub : ''),
    '進行：読了' + S.cleared + '／版' + ((S.rev || 0) + 1) + '／' + (S.hero ? S.hero.name : '未作成'), '編成：' + p, '設定：速度×' + S.speed + (S.lite ? '／ひかえめ' : ''),
    '直前の操作：', ...OPLOG.slice(-12), ERRLOG.length ? 'エラー：' : '', ...ERRLOG, '', '（ここに、何が起きたかを書いてください）'].filter(x => x !== '').join('\n');
}
let prevTab = null, backTo = null; // prevTab=直前の画面、backTo=メニュー内のページから戻る先
const BL = () => (prevTab && prevTab !== tab && prevTab !== 'more') ? '◀ 戻る' : '◀ メニューへ';
const goBack = () => go(prevTab && prevTab !== tab ? prevTab : 'more');
const openSub = k => { const f = tab; go('more'); if (f !== 'more') backTo = f; sub(k); };
function go(t) { logOp('画面:' + t); if (t !== tab) prevTab = tab; backTo = null; if (tab === 'battle' && t !== 'battle') stopBattle(); tab = t; msub = null; sel = null; slotSel = null; trialSel = null; PRESS.reset(); render(); $('#view').scrollTop = 0; }
$('#nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.id === 'nvHome' ? 'home' : 'more'); });
document.addEventListener('click', e => { if (e.target.closest('button')) SFX.tap(); });
// 出撃前の「編成」欄（仲間の絵）を押すと、編成の画面へ移る
document.addEventListener('click', e => { const c = e.target.closest('.tapteam'); if (!c || e.target.closest('button,select,input,label,a')) return; if (tab === 'team') return; go('team'); });
function setBg() {
  const n = stageSel || Math.min(K.MAX_STAGE, S.cleared + 1);
  document.body.dataset.rev = Math.min(3, S.rev);
  $('#view').className = { team: 'bg-inn', more: 'bg-library', shop: 'bg-yohaku', quest: 'bg-yohaku', battle: 'bg-' + (trialSel === 'tower' ? K.towerInfo(S.tower + 1).ch.id : trialSel && K.charm(trialSel) ? K.charm(trialSel).bg : K.stageInfo(n).ch.id) }[tab] || '';
}
function secretCheck() {
  const list = K.newSecrets(S); if (!list.length || GUIDE.active() || !$('#overlay').hidden) return;
  list.forEach(b => { S.secrets[b.name] = 1; }); save();
  SHOW.cards(list.map(b => ({ kind: 'unlock', kicker: 'ひみつの組み合わせを発見', title: b.name, sub: `${b.need.map(n => D.charById(n).name).join('＋')}<br>攻撃 +${Math.round(b.atk * 100)}%　体力 +${Math.round(b.hp * 100)}%`, bg: 'yohaku' })));
}
function render() { document.documentElement.classList.toggle('big', !!S.big); K.dqSync(S, Date.now()); drawTop(); drawTabs(); setBg(); ({ home, battle: battleView, team, summon, more, shop, quest: questView })[tab](); syncBgm(); fsave(); setTimeout(() => { GUIDE.check(); secretCheck(); }, 250); }
function overlay(html, bg = 'title') { const o = $('#overlay'); o.onclick = null; o.className = 'bg-' + bg; o.innerHTML = `<div class="box">${html}</div>`; o.hidden = false; o.scrollTop = 0; if (pendingRk) { const r = pendingRk; pendingRk = null; rkMeter(o, r); } if (pendingGoal) { const g = pendingGoal; pendingGoal = null; const btn = o.querySelector('.box button'); if (btn) { const d = document.createElement('div'); d.className = 'goalbar'; d.innerHTML = `<small>次の目標</small>${esc(g.t)}<button class="btn small pri" id="goalgo" style="display:block;margin:6px auto 0">次の目標へ</button>`; btn.parentNode.insertBefore(d, btn); d.querySelector('#goalgo').onclick = () => { closeOverlay(); stopBattle(); stageSel = null; GOTO(g.to); }; } } return o; }
let pendingGoal = null;
// 戦闘後の「読者ランク」メーター。overlay() が結果の画面を作るとき、ボタンの手前に差し込んで伸ばす
let pendingRk = null;
function rkMeter(o, r) {
  const btn = o.querySelector('.box button'); if (!btn) return;
  const card = document.createElement('div'); card.className = 'card center rkm loot-in';
  let cur = { lv: r.before.lv, xp: r.before.xp, need: r.before.need }, left = r.gain;
  const pct = c => c.need ? Math.min(100, Math.round(c.xp / c.need * 100)) : 100;
  card.innerHTML = `<div class="rkm-h"><span class="rkm-t">読者ランク</span> <b class="rkm-lv">Lv${cur.lv}</b> <span class="rkm-g">+${r.gain}</span></div><div class="rkm-bar"><i style="width:${pct(cur)}%"></i><u></u></div><div class="rkm-s sub"></div>`;
  btn.parentNode.insertBefore(card, btn);
  const bar = card.querySelector('i'), lvEl = card.querySelector('.rkm-lv'), sEl = card.querySelector('.rkm-s'), tEl = card.querySelector('.rkm-t');
  const note = () => { sEl.textContent = cur.need ? `${K.rkTitle(cur.lv)}　次のランクまで あと ${cur.need - cur.xp}` : `${K.rkTitle(cur.lv)}　最高ランク`; };
  note();
  let hops = 0;
  const hop = () => {
    if (!card.isConnected || left <= 0 || !cur.need) return;
    const fill = Math.min(left, cur.need - cur.xp); left -= fill; cur.xp += fill; bar.style.transition = `width ${hops > 3 ? 220 : 650}ms cubic-bezier(.2,.8,.2,1)`; bar.style.width = pct(cur) + '%';
    setTimeout(() => {
      if (!card.isConnected) return;
      if (cur.xp >= cur.need) {
        const oldT = K.rkTitle(cur.lv); cur.lv++; cur.xp = 0; cur.need = cur.lv >= D.READER_MAX ? 0 : K.rkNeed(cur.lv);
        const big = cur.lv % 10 === 0, titleUp = K.rkTitle(cur.lv) !== oldT, rect = card.getBoundingClientRect(), x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
        lvEl.textContent = 'Lv' + cur.lv; lvEl.classList.remove('pop'); void lvEl.offsetWidth; lvEl.classList.add('pop'); card.classList.add('lvup');
        FX.ring(x, y, '#ffe27a', 160, { width: 10, life: 700 }); FX.spark(x, y, FX.THEME.kin, 30, { speed: 280, size: 9, bit: 'star', grav: 0 });
        SFX.reveal(big || titleUp ? 3 : 2);
        if (big || titleUp) { SFX.epic(); FX.rays(x, y, '#ffd34d', { n: 22, r: 560, life: 2400, rainbow: true }); FX.confetti(130); tEl.textContent = titleUp ? `称号「${K.rkTitle(cur.lv)}」` : 'RANK UP!'; card.classList.add('grand'); }
        else tEl.textContent = 'RANK UP!';
        bar.style.transition = 'none'; bar.style.width = '0%'; note();
        { const rw = K.rkReward(cur.lv); sEl.insertAdjacentHTML('beforeend', `<br>${SHIORI(rw.shiori)}${rw.paper ? '　' + PAPER(rw.paper) : ''}${rw.sumi ? '　' + SUMI(rw.sumi) : ''}${rw.gp ? '　交換pt ' + f(rw.gp) : ''}`); }
      } else note();
      hops++; if (left > 0) setTimeout(hop, cur.xp === 0 ? 520 : 100);
    }, hops > 3 ? 240 : 700);
  };
  setTimeout(hop, 650);
}
const closeOverlay = () => { $('#overlay').onclick = null; $('#overlay').hidden = true; $('#overlay').innerHTML = ''; };
function pop(parent, x, y, html, cls = '') {
  if (parent.querySelectorAll('.pop').length > 28) parent.querySelector('.pop').remove();
  const d = document.createElement('div'); d.className = 'pop ' + cls; d.innerHTML = html; d.style.left = x + 'px'; d.style.top = y + 'px';
  parent.appendChild(d); setTimeout(() => d.remove(), 900);
}

// 一覧の絵は、見える所から読み込む
const lazy = html => html.replace(/<img /g, '<img loading="lazy" ');
function noticePop() { const t = K.today(S, Date.now());
    const o = overlay(`<div class="card"><h2>${t.date}（${t.name}）の予定</h2>
      <div class="sub">今日開いている召喚</div>${t.banners.map(b => `<div class="shoprow">${bookImg(bookOf(b), 'shbk')}<div class="grow"><b>${b.name}${b.day ? `（${b.day}）` : ''}</b></div></div>`).join('')}
      <div class="sub" style="margin-top:8px">受け取れるもの</div><div class="shoprow"><div class="grow">${t.ready ? '頼まれごとが受け取れます（拠点へ）' : '頼まれごとは受け取り済み／進行中'}</div></div>
      <div class="shoprow"><div class="grow">ログイン：連続${S.login.streak}日／通算${S.login.total}日${K.freeReady(S, Date.now()) ? '　無料召喚が引けます' : '　無料召喚は引いた'}</div></div>
      <div class="shoprow"><div class="grow">素材ステージの再勝利：今日あと${t.left}回</div></div>
      <div class="sub" style="margin-top:8px">今週のイベント</div><div class="shoprow"><div class="grow"><b>${K.evNow(Date.now()).week}</b><div class="sub">${K.evNow(Date.now()).name}（あと${Math.floor(K.evLeft(Date.now()) / 86400000)}日${Math.floor(K.evLeft(Date.now()) / 3600000) % 24}時間）${K.evOpen(S) ? '' : '　' + K.EV_OPEN + 'ステージで開く'}</div></div></div>
      <div class="sub" style="margin-top:8px">今日の助っ人</div><div class="shoprow"><div class="grow">${K.helperToday(S, Date.now()) ? D.charById(K.helperToday(S, Date.now())).name + '（編成全体+10%）' : 'まだ選んでいません（メニューの助っ人から）'}</div></div>
      <div class="sub" style="margin-top:8px">これからの召喚</div>${t.next.map(n => `<div class="shoprow"><div class="grow">${D.DAYS[n.dow]}曜　${n.text}</div></div>`).join('')}
      <div class="sub" style="margin-top:8px">更新情報</div>${D.NOTES.map(n => `<div class="shoprow"><div class="grow"><b>v${n[0]}（${n[1]}）</b>${n[2].map(x => `<div class="sub">${x}</div>`).join('')}</div></div>`).join('')}
    </div><button class="btn pri" id="c">閉じる</button>`); $('#c', o).onclick = closeOverlay; }
function calendarPop() {
  const cal = K.calendar(S, Date.now()), TAG = { sum: '召喚', lim: '限定', ev: '週替', sea: '季節', fes: '祭り' };
  const o = overlay(`<div class="card calcard"><h2>これからの1週間</h2>${cal.map(d => `<div class="calrow ${d.i === 0 ? 'today' : ''} ${d.dow === 0 ? 'sun' : d.dow === 6 ? 'sat' : ''}"><div class="cald"><b>${d.date}</b><small>${d.name}${d.i === 0 ? '・今日' : ''}</small></div><div class="calc">${d.items.map(x => `<span class="chip ${x.k}${x.mon ? ' new' : ''}"><i>${TAG[x.k]}</i>${esc(x.t)}</span>`).join('')}</div></div>`).join('')}
    <div class="sub" style="margin-top:6px">週替わりは月曜に切り替わります。季節・祭りは開催期間のあいだだけ並びます。</div></div><button class="btn pri" id="c">閉じる</button>`); $('#c', o).onclick = closeOverlay; }
function abilityPop() {
  const next = D.HERO_RANKS[K.heroRank(S) + 1], rank = D.HERO_RANKS[K.heroRank(S)];
  const o = overlay(`<div class="card"><h2>${esc(HERO().name)}の能力「書き換え」</h2><b>${rank.name}</b><div class="sub">${rank.note}</div>
    ${next ? `<p>次の段階「${next.name}」まで あと${next.at - K.reach(S)}ステージ<br><span class="sub">${next.note}</span></p>` : ''}</div><button class="btn pri" id="c">閉じる</button>`);
  $('#c', o).onclick = closeOverlay;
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
const GOTO = to => { // 「次の目標」から、その場所へ
  if (to === 'login' || to === 'profile' || to === 'ach') return openSub(to);
  if (['event', 'descent', 'season', 'fest', 'tower'].includes(to)) { go('battle'); trialSel = to; render(); $('#view').scrollTop = 0; return; }
  go(to);
};
function home() {
  const ids = S.party.filter(Boolean), dot = alerts(), nn = newsCount();
  const loot = K.idleLoot(S), next = D.HERO_RANKS[K.heroRank(S) + 1], rank = D.HERO_RANKS[K.heroRank(S)];
  const stage = (S.rev ? `第${S.rev + 1}版　` : '') + K.stageInfo(Math.min(K.MAX_STAGE, S.cleared + 1)).label;
  const bld = (kind, label, attrs, isNew) => { const [x, y, w, h] = PLACES[kind];
    return `<button class="bld ${isNew ? 'new' : ''}" style="left:${pct(x, MAP.w)};top:${pct(y, MAP.h)};width:${pct(w, MAP.w)};height:${pct(h, MAP.h)}" ${attrs}><span>${label}</span></button>`; };
  const actor = (i, size, attrs, html) => { const [x, y] = SPOTS[i];
    return `<div class="actor bob" ${attrs} style="left:${pct(x - size / 2, MAP.w)};top:${pct(y - size, MAP.h)};width:${pct(size, MAP.w)};height:${pct(size, MAP.h)};z-index:${3 + Math.round(y / 100)};animation-delay:-${i * .33}s">${html}</div>`; };
  $('#view').innerHTML = `<div class="town">
  <div id="plaza"><img class="blur" src="img/bg/town.webp" alt="">
    <div id="map"><img src="img/bg/town.webp" alt="町" draggable="false">
      ${actor(0, 220, 'data-hero' + (S.rev ? ' data-title="' + Math.min(4, S.rev) + '"' : ''), A.hero(HERO().g, K.heroRank(S)))}
      ${ids.map((id, i) => actor(i + 1, 180, `data-c="${id}"`, A.char(id, S.chars[id].stage, S.chars[id].br))).join('')}
    </div>
    <div class="hub hubL"><button class="hubb" id="calBtn">${A.mi('sched', 'know')}<span>カレンダー</span></button><button class="hubb ${nn ? 'new' : ''}" id="sched">${A.mi('bell', 'know')}<span>おしらせ</span>${nn ? `<b class="mb">${nn}</b>` : ''}</button></div>
    <div class="hub hubM"><button class="hubb ${K.helperToday(S, Date.now()) ? '' : 'new'}" id="hpBtn">${A.mi('person', 'know')}<span>助っ人</span>${K.helperToday(S, Date.now()) ? '' : '<b class="mb">!</b>'}</button></div>
    <div class="hub hubR">      <button class="hubb big" id="menuBtn">${A.mi('menu', 'play')}<span>メニュー</span></button></div>
    <div class="tip">町をタップでインク集め</div>
  </div>
  <div class="dock">
    ${(() => { const p = K.nextPreview(Date.now()); return p ? `<div class="nextev">${ic('hourglass')}次の催し：<b>${esc(p.t)}</b>　あと${p.days}日</div>` : ''; })()}
    <button class="goalband" id="goal"><small>次の目標</small><span>${esc(K.nextGoal(S, Date.now()).t)}</span><i>›</i></button>
    <div class="loot"><div class="grow">巡回　${INK(loot.ink)} ${PAPER(loot.paper)} ${SHIORI(loot.shiori)}<div class="sub">${ic('hourglass')}${Math.floor(S.bank / 3600)}時間${Math.floor(S.bank / 60) % 60}分ぶん（最大8時間）</div></div>
      <button class="btn pri small ${K.questReady(S) ? 'questdot' : ''}" id="claim">${ic('chest')}まとめて受取</button></div>
    <button class="btn red giant wide" id="toBattle"><span class="cta">出撃する</span><small>${stage}</small></button>
  </div></div>`;
  fitTown();
  const plaza = $('#plaza');
  plaza.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const r = plaza.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const v = K.tap(S); SFX.coin(); pop(plaza, x, y - 24, '+' + f(v), 'coin');
    const a = e.target.closest('.actor');
    if (a) { a.classList.remove('jump'); void a.offsetWidth; a.classList.add('jump');
      const id = a.dataset.c; const lines = ['！', 'やるぞ！', 'えへへ', 'まかせて', 'なでた？', '今日もがんばる'];
      pop(plaza, plaza.clientWidth / 2, a.getBoundingClientRect().top - r.top - 12, (id ? D.charById(id).name : esc(HERO().name)) + '「' + lines[Math.floor(Math.random() * lines.length)] + '」'); }
    drawTop();
  });
  plaza.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  const say = (html, cls) => { const v = $('#plaza'); pop(v, v.clientWidth / 2, v.clientHeight * .5, html, cls); };
  $('#claim').onclick = () => { K.accrue(S, Date.now()); const l = K.claim(S), q = K.claimAllQuests(S); save(); render(); questNews(); say(`${INK(l.ink)}　${PAPER(l.paper)}　${SHIORI(l.shiori + q)}${q ? '（頼まれごと込み）' : ''}${l.dojo ? `　控えがLv+${l.dojo}` : ''}`, 'crit'); SFX.claim(); sparkle($('#claim'), FX.THEME.kin, true); sparkle($('#top .res'), FX.THEME.kin); };
  const aw = $('#autow'); if (aw) aw.onclick = () => { const n = K.autoWear(S); save(); render(); SFX.levelUp(); pop($('#view'), $('#view').clientWidth / 2, 200, `${n}体に飾りを付けた！`, 'crit'); };
  $('#toBattle').onclick = () => go('battle');
  if (S.rkCatch && !titleUp && S.hero && S.hero.name) { const g = S.rkCatch; S.rkCatch = null; save(); setTimeout(() => { SFX.epic(); FX.confetti(80); const o = overlay(`<div class="big">読者ランクの報酬が増えました</div><div class="card center"><p>読者Lv${g.lv}までの報酬が見直されました。差額を届けます。</p><div class="big">${SHIORI(g.shiori)}　${PAPER(g.paper)}${g.sumi ? '　' + SUMI(g.sumi) : ''}${g.gp ? '　交換pt ' + f(g.gp) : ''}</div></div><button class="btn pri" id="rc">受け取る</button>`, 'asa'); $('#rc', o).onclick = () => { closeOverlay(); drawTop(); }; }, 500); }
  if (K.loginReady(S, Date.now()) && !loginShown && !titleUp && S.hero && S.hero.name) { loginShown = true; setTimeout(loginLater, 350); }
  $('#sched').onclick = noticePop;
  $('#calBtn').onclick = calendarPop;
  $('#menuBtn').onclick = () => go('more');
  $('#hpBtn').onclick = helperPop;
  $('#goal').onclick = () => GOTO(K.nextGoal(S, Date.now()).to);
}

// 推奨戦力と自分の戦力
function loseHint(rec) {
  const mine = K.power(S), g = K.safeGap(mine, rec);
  if (g && g.ok > 0) return `戦力が足りません。あと +${f(g.ok)} で適正です。「まとめて育成」で届くか試そう。`;
  return '戦力は足ります。敵の属性に強い仲間を入れる、必殺をためてから使う、回復役を足す、のどれかを試そう。';
}
function powerLine(rec) {
  if (!rec) return '';
  const mine = K.power(S), d = K.danger(mine, rec);
  return `<div class="power"><div>推奨戦力<b>${f(rec)}</b></div><div>あなた<b class="p-${d}">${f(mine)}</b></div><span class="tag p-${d}">${{ easy: '余裕', ok: '適正', hard: '危険' }[d]}</span></div>${(() => { const g = K.safeGap(mine, rec); if (!g) return ''; const pct = Math.min(100, Math.round(g.ratio / 1.15 * 100)); return `<div class="safebar"><i class="p-${d}" style="width:${pct}%"></i><u></u></div><div class="sub center">${d === 'easy' ? '安全圏です' : d === 'ok' ? '余裕まで あと戦力 +' + f(g.easy) : '適正まで あと戦力 +' + f(g.ok) + '（余裕は +' + f(g.easy) + '）'}</div>`; })()}<div class="hintline">見どころ：${esc(K.partyHint(S))}</div>`;
}

// 探索所：控えを送り出して、時間がたったら受け取る
let explPick = [];
function explCard() {
  const now = Date.now(), going = S.expl.ids.length, slots = K.explSlots(S);
  if (going) {
    const left = K.explLeft(S, now), ready = left <= 0;
    return `<div class="card" data-g="expl"><h2>探索所</h2><div class="row">${S.expl.ids.map(id => card(id, S.chars[id].stage, S.chars[id].br, { tag: 'div', name: K.dispName(S, id) })).join('')}</div>
      <div class="sub center">${ready ? '帰ってきました！' : `あと ${Math.floor(left / 3600)}時間${Math.floor(left / 60) % 60}分`}</div>
      <button class="btn pri wide" id="exget" ${ready ? '' : 'disabled'}>持ち帰りを受け取る</button></div>`;
  }
  explPick = explPick.filter(id => S.chars[id] && !S.party.includes(id)).slice(0, slots);
  const bench = Object.keys(S.chars).filter(id => !S.party.includes(id)).sort((a, b) => D.charById(b).rarity - D.charById(a).rarity || S.chars[b].lv - S.chars[a].lv);
  return `<div class="card" data-g="expl"><h2>探索所　${explPick.length}/${slots}人</h2><div class="sub">控えの仲間を送ると、4時間後にインク・紙・しおり飾りを持ち帰ります</div>
    <div class="grid exgrid">${bench.slice(0, 30).map(id => card(id, S.chars[id].stage, S.chars[id].br, { tag: 'button', attrs: `data-ex="${id}"`, cls: explPick.includes(id) ? 'sel' : '', name: K.dispName(S, id) })).join('') || '<div class="sub">控えの仲間がいません</div>'}</div>
    <button class="btn blue wide" id="exgo" ${explPick.length ? '' : 'disabled'}>送り出す</button></div>`;
}
// まとめて強化（戦闘・仲間のどちらからも）
function boostAll() {
  const before = K.power(S), r = K.boostAll(S); save(); render();
  const n = r.lv + r.evo + r.aw + r.ult;
  popTop(innerWidth / 2, innerHeight * .35, n ? `強化！ 戦力 ${f(before)}→${f(K.power(S))}` : 'インクか紙が足りないか、上限です', n ? 'crit' : '');
  if (n) { SFX.levelUp(); $('#view').querySelectorAll('.slots .cell:not(.empty)').forEach(x => sparkle(x, FX.THEME.sui)); if (r.evo || r.aw) SFX.reveal(2); }
}
// ---- 余白堂（拠点） ----
function dqCard() {
  const l = K.dqList(S, Date.now()), row = q => `<div class="shoprow" data-row="${q.id}"><div class="grow"><b>${q.name}</b>${q.got ? '<div class="sub">受け取り済み</div>' : `<div class="meter"><i style="width:${q.have / q.goal * 100}%"></i></div><div class="sub">${f(q.have)}/${f(q.goal)}</div>`}</div>${q.got ? '' : `<button class="btn pri small" data-dq="${q.id}" ${q.done ? '' : 'disabled'}>${SHIORI(q.shiori)}</button>`}</div>`;
  return `<div class="card" data-g="dq"><h2>今日の頼まれごと</h2>${l.day.map(row).join('')}<div class="shoprow"><div class="grow"><b>3つ全部で追加</b></div>${l.allGot ? '<span class="sub">受け取り済み</span>' : `<button class="btn pri small" data-dq="all" ${l.all ? '' : 'disabled'}>${SHIORI(D.DQ_ALL)}</button>`}</div></div>
    <div class="card"><h2>今週の頼まれごと</h2><div class="sub">月曜に新しくなります</div>${l.week.map(row).join('')}</div>`;
}
function shop() {
  const open = K.shopOpen(S), cap = K.shopCap(S);
  const pct1 = x => Math.round(x * 100);
  $('#view').innerHTML = `<div class="pad">
    <div class="card center"><h2>古書店「余白堂」</h2><div class="sub">消されかけた物語が集まる店。紙で改装すると、仲間がずっと強くなる</div></div>
    <div class="card" data-g="shop"><h2>改装（上限Lv${cap}）</h2>${D.SHOP.map(x => { const lv = K.shopLv(S, x.id), cost = K.shopCost(lv);
      if (!K.shopUnlocked(S, x)) return `<div class="shoprow"><div class="grow"><b>？？？</b><div class="sub">${x.open}ステージまで読むと開く</div></div></div>`;
      return `<div class="shoprow" data-row="${x.id}"><div class="grow">${pic('sh_' + x.id, 'shic')}<b>${x.name}</b> Lv${lv}<div class="sub">${x.text ? `${x.note}<br>${lv ? x.text(lv) : '未建設'}${lv < cap ? ` → ${x.text(lv + 1)}` : ''}` : `${x.note} +${pct1(x.per * lv)}%${lv < cap ? ` → +${pct1(x.per * (lv + 1))}%` : ''}`}</div></div>
        ${lv >= K.SHOP_MAX ? '<span class="sub">最大</span>' : `<button class="btn green small" data-up="${x.id}" ${open && lv < cap && S.paper >= cost ? '' : 'disabled'}>${lv >= cap ? '読み進めて解放' : PAPER(cost)}</button>`}</div>`; }).join('')}</div>
    ${K.shopLv(S, 'expl') ? explCard() : ''}
  </div>`;
  const burst = (el, th, text) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    FX.rate = 1; FX.lite = !!S.lite; FX.glow(x, y, th.c[0], 90); FX.ring(x, y, th.c[1], 110, { width: 10 }); FX.spark(x, y, th, 36, { speed: 360, size: 10, life: 900 }); popTop(x, y - 40, text, 'crit'); };
  $('#view').querySelectorAll('[data-up]').forEach(b => b.onclick = () => {
    const id = b.dataset.up, before = K.power(S), x = D.SHOP.find(i => i.id === id);
    if (!K.shopUp(S, id)) return; save(); render(); SFX.levelUp(); SFX.gather(2);
    const row = $(`[data-row="${id}"]`); row.classList.add('flashrow');
    burst(row, FX.THEME.sui, K.power(S) > before ? `戦力 ${f(before)}→${f(K.power(S))}` : `${x.name} Lv${K.shopLv(S, id)}！`);
  });
  $('#view').querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { const id = b.dataset.ex, i = explPick.indexOf(id); if (i >= 0) explPick.splice(i, 1); else if (explPick.length < K.explSlots(S)) explPick.push(id); render(); });
  const eg = $('#exgo'); if (eg) eg.onclick = () => { if (K.explStart(S, explPick, Date.now())) { explPick = []; save(); render(); SFX.march(); popTop(innerWidth / 2, innerHeight * .4, '探索に出発！', 'crit'); } };
  const ex = $('#exget'); if (ex) ex.onclick = () => { const got = K.explClaim(S, Date.now()); if (!got) return; save(); render(); SFX.claim(); SFX.reveal(3); FX.confetti(60);
    popTop(innerWidth / 2, innerHeight * .35, `${INK(got.ink)} ${PAPER(got.paper)} ${SHIORI(got.shiori)}${got.charm ? '　しおり飾り！' : ''}`, 'crit'); };
}


// ---- 頼まれごと（余白堂から独立） ----
function questView() {
  const list = K.quests(S);
  $('#view').innerHTML = `<div class="pad">
    <div class="card center"><h2>頼まれごと</h2><div class="sub">達成するとしおりがもらえます。日替わり・週替わり・ずっと続くものがあります</div></div>
    ${K.questReady(S) ? '<button class="btn pri wide" id="qall" style="margin-bottom:8px">頼まれごとをまとめて受け取る</button>' : ''}
    ${dqCard()}
    <div class="card" data-g="quest"><h2>頼まれごと</h2>${list.map(q => `<div class="shoprow" data-row="${q.id}"><div class="grow"><b>${q.name}</b>${q.end ? '<div class="sub">すべて達成</div>' : `<div class="meter"><i style="width:${q.have / q.goal * 100}%"></i></div><div class="sub">${f(q.have)}/${f(q.goal)}${q.unit}${q.chr ? `　<b style="color:#ffe27a">報酬：仲間「${D.charById(q.chr).name}」</b>` : ''}</div>`}</div>
      ${q.end ? '' : `<button class="btn pri small" data-q="${q.id}" ${q.done ? '' : 'disabled'}>${SHIORI(q.shiori)}</button>`}</div>`).join('')}</div>
    </div>`;
  const burst = (el, th, text) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    FX.rate = 1; FX.lite = !!S.lite; FX.glow(x, y, th.c[0], 90); FX.ring(x, y, th.c[1], 110, { width: 10 }); FX.spark(x, y, th, 36, { speed: 360, size: 10, life: 900 }); popTop(x, y - 40, text, 'crit'); };
  $('#view').querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
    const id = b.dataset.q, got = K.claimQuest(S, id); if (!got) return; save(); render(); questNews(); SFX.claim(); SFX.reveal(2);
    burst($(`[data-row="${id}"]`), FX.THEME.kin, `${SHIORI(got)}`);
  });
  $('#view').querySelectorAll('[data-dq]').forEach(b => b.onclick = () => { const g = K.dqClaim(S, b.dataset.dq, Date.now()); if (!g) return; save(); render(); SFX.claim(); popTop(innerWidth / 2, innerHeight * .4, SHIORI(g), 'crit'); });
  const qa = $('#qall'); if (qa) qa.onclick = () => { const got = K.claimAllQuests(S); save(); render(); questNews(); SFX.claim(); SFX.reveal(2); popTop(innerWidth / 2, innerHeight * .4, SHIORI(got), 'crit'); };
}

// ---- 曲 ----
let telling = false;
function syncBgm() {
  if (telling) return BGM.play('story');
  if (!S.hero || !HERO().name) return BGM.play('title');
  if (battle) return BGM.play(battle.special && battle.wave === battle.waves ? battle.special.bgm : battle.info.boss && battle.wave === battle.waves ? 'boss' : battle.tower ? 'shoko' : battle.info.ch.id);
  if (tab === 'battle' && trialSel === 'tower') return BGM.play('shoko');
  BGM.play(tab === 'battle' ? K.stageInfo(stageSel || Math.min(K.MAX_STAGE, S.cleared + 1)).ch.id : { home: 'home', team: 'team', summon: 'summon', more: 'library', shop: 'shop', quest: 'shop' }[tab]);
}

// ---- 戦闘の準備 ----
let stageSel = null;
function battleView() {
  if (battle) return;
  if (trialSel === 'tower') return towerPage();
  if (trialSel === 'side') return sidePage();
  if (trialSel === 'swarm') return swarmPage();
  if (trialSel === 'event') return eventPage();
  if (trialSel === 'descent') return descentPage();
  if (trialSel === 'season') return seasonPage();
  if (trialSel === 'fest') return festPage();
  if (trialSel) return trialSel === 'list' ? trialList() : trialSel === 'mat' ? matPage() : trialPage(K.charm(trialSel));
  const n = stageSel || Math.min(K.MAX_STAGE, S.cleared + 1), info = K.infoFor(S, n); rwTraits = info.traits;
  if (!K.diffOpen(S, n, diffSel)) diffSel = 0; const diff = diffSel;
  const maxR = K.maxRewrites(S); S.rewrites = S.rewrites.slice(0, maxR);
  const boss = info.ch.boss;
  const foe = e => A.enemy({ name: e[0], attr: e[1], shape: e[3], img: e[4] });
  const preview = info.boss ? [info.ch.enemies[0], boss, info.ch.enemies[1]] : info.ch.enemies.slice(0, 4);
  $('#view').innerHTML = `<div class="pad">
    ${K.canRevise(S) ? `<button class="btn red giant wide" id="revise" style="margin-bottom:12px"><span class="cta">第${S.rev + 2}版へ進む</span><small>改訂版：仲間は残り、敵が新しくなる</small></button>` : ''}
    <div class="stage ${S.rev ? 'revfoe' : ''}">${A.scene(info.ch.id)}${S.rev ? `<span class="edition">第${S.rev + 1}版・${K.theme(S).name}　${SUMI(S.sumi)}${K.vowOf(S) ? '　誓約：' + K.vowOf(S).name : ''}</span>` : ''}
      <div class="head"><button class="btn small" id="prev" ${n <= 1 ? 'disabled' : ''}>◀</button>
        <div class="center"><div class="big stroke">${info.label}${info.boss ? '　ボス' : ''}</div><div class="rec stroke p-${K.danger(K.power(S), K.recommendFor(S, n, diff))}">推奨戦力 ${f(K.recommendFor(S, n, diff))}</div></div>
        <button class="btn small" id="next" ${n > S.cleared || n >= K.MAX_STAGE ? 'disabled' : ''}>▶</button></div>
      <div class="foes">${preview.map(e => `<div class="${e === boss ? 'b' : ''}">${foe(e)}</div>`).join('')}</div></div>
    <div class="card" data-g="diff"><h2>難易度</h2><div class="rws">${D.DIFFS.map((x, i) => K.diffOpen(S, n, i) ? `<button class="btn small grow diff${i} ${i === diff ? 'on' : ''}" data-diff="${i}">${x.name}${i ? `<small>敵×${x.mult}・ごほうび×${x.reward}</small>` : ''}</button>` : `<button class="btn small grow" disabled>${x.name}<small>${i === 1 ? '読み終えると挑める' : i === 2 ? 'HARDで読み終えると挑める' : 'VERY HARDで読み終えると挑める'}</small></button>`).join('')}</div></div>
    <div class="card" data-g="foe"><h2>敵の情報</h2>${powerLine(K.recommendFor(S, n, diff))}<div>性質：${info.traits.length ? info.traits.map(t => `<span class="chip" style="background:#1b1a3a">${traitTxt(t)}</span> `).join('') : 'なし'}</div>
      <div>属性：${[...new Set(info.ch.enemies.map(e => e[1]).concat(info.boss ? boss[1] : []))].map(orb).join(' ')}</div>
      <div class="sub">${n <= S.cleared ? `クリア済み（再勝利の${ic('shiori')}は今日あと${K.repeatLeft(S, Date.now())}回）` : '初クリアで' + ic('shiori') + 'と3倍の報酬' + (S.rev && K.sumiDrop(n) ? `。${SUMI(K.sumiDrop(n))}` : '')}</div></div>
    <div class="card" data-g="rw"><h2>${ic('rewrite')}改稿（${maxR}つまで）${maxR > 2 ? '' : ''}</h2><div class="rws">${D.REWRITES.filter(r => (r.unlock < K.MAX_STAGE || r.secret) && (S.rev || !r.rev)).map(r => K.rwOpen(S, r)
      ? `<button class="btn small grow ${r.secret ? 'secretrw ' : ''}${S.rewrites.includes(r.id) ? 'on' : ''}" data-rw="${r.id}" data-lp="rw:${r.id}">${r.from}→${r.to}</button>`
      : `<button class="btn small grow" disabled>？？？（${r.secret ? '裏の頁の主を倒す' : r.unlock + 'クリア'}）</button>`).join('')}</div>
      <div class="sub">敵の性質と合う改稿ほど効果が大きい</div></div>
    <div class="card tapteam"><h2>編成　戦力 ${f(K.power(S))}<small class="tapnote">　押すと編成へ ›</small></h2>${partyCards('div', () => ({ attrs: '', cls: '' }), preview)}
      <div class="sub center">▲は敵に有利、▼は不利（属性と種族）</div>
      <div class="row" style="margin-top:7px"><div class="sub grow">${K.partyMods(S).list.length ? '発動中：' + K.partyMods(S).list.join('・') : '特定の組み合わせで特殊効果'}</div></div>
      <div class="row" style="margin-top:6px"><button class="btn blue small grow" id="auto-p">この敵向けおまかせ<small>編成と改稿</small></button><button class="btn pri small grow" id="boost">まとめて強化</button></div>
      ${(a => a ? `<div class="sub center advice">紙のおすすめ：${a.text}（${PAPER(a.cost)}）</div>` : '')(K.advice(S))}</div>
    <button class="btn red giant wide" id="start"><span class="cta">出撃！</span></button>
    <label class="row" style="justify-content:center;margin-top:12px;color:#fff"><input type="checkbox" id="autonext" ${S.auto ? 'checked' : ''}> 勝ったら自動で次へ</label>
    <button class="btn wide sidebtn" id="side" style="margin-top:14px"><span>寄り道の頁へ</span><small>素材・特別な頁・果てなき書庫・裏の頁</small></button>
  </div>`;
  const found = GUIDE.active() ? [] : hiddenNews(); if (found.length) SHOW.cards(found);
  $('#prev').onclick = () => { stageSel = n - 1; render(); };
  $('#next').onclick = () => { stageSel = n + 1; render(); };
  $('#view').querySelectorAll('[data-rw]').forEach(b => b.onclick = () => {
    const id = b.dataset.rw, i = S.rewrites.indexOf(id);
    if (i >= 0) S.rewrites.splice(i, 1); else { S.rewrites.push(id); if (S.rewrites.length > maxR) S.rewrites.shift(); }
    save(); render(); });
  $('#auto-p').onclick = () => { const n = K.autoFor(S, info); save(); render(); popTop(innerWidth / 2, innerHeight * .35, n ? '編成と改稿を決めました' : '編成を決めました', 'crit'); };
  $('#autonext').onchange = e => { S.auto = e.target.checked; save(); };
  $('#view').querySelectorAll('[data-diff]').forEach(b => b.onclick = () => { diffSel = +b.dataset.diff; render(); });
  $('#start').onclick = () => { mainDiff = diff; enterStage(n); };
  const rv = $('#revise'); if (rv) rv.onclick = reviseAsk;
  $('#side').onclick = () => { trialSel = 'side'; render(); $('#view').scrollTop = 0; };
  $('#boost').onclick = () => boostAll();
}
// ---- 助っ人と、最初の召喚のやり直し ----
function helperPop() {
  const now = Date.now(), list = K.helperList(now), cur = K.helperToday(S, now);
  const o = overlay(`<div class="card" data-g="helper"><h2>今日の助っ人</h2><div class="sub center">1人を選ぶと、今日じゅう編成全体の攻撃と体力が10%上がります。同じ属性が2体以上いれば、攻撃がさらに10%。毎日、顔ぶれが替わります。</div>
    ${list.map(c => `<button class="btn wide secret ${cur === c.id ? 'pri' : ''}" data-hp="${c.id}"><span class="th">${A.char(c.id, 0, 0)}</span><span class="grow">${c.name} ${orb(c.attr)}<small>${D.RACES[c.race].name}・${stars(c.rarity)}${cur === c.id ? '<br>今日の助っ人' : ''}</small></span></button>`).join('')}</div><button class="btn pri" id="c">閉じる</button>`, 'inn');
  o.querySelectorAll('[data-hp]').forEach(b => b.onclick = () => { if (!K.helperPick(S, b.dataset.hp, now)) return; save(); SFX.levelUp(); closeOverlay(); render(); popTop(innerWidth / 2, innerHeight * .35, D.charById(b.dataset.hp).name + 'が助っ人に！', 'crit'); });
  $('#c', o).onclick = closeOverlay;
}
function redoAsk() {
  const o = overlay(`<div class="card center"><h2>最初の召喚をやり直す</h2><p>最初の召喚の前の状態に戻します。最初の戦いに出るまで、何度でもできます。</p></div><button class="btn red" id="y">やり直す</button><button class="btn" id="n">やめる</button>`);
  $('#y', o).onclick = () => { if (K.redoFirst(S)) { save(); SFX.page(); closeOverlay(); go('summon'); popTop(innerWidth / 2, innerHeight * .3, '最初の召喚の前に戻りました', 'crit'); } else closeOverlay(); };
  $('#n', o).onclick = closeOverlay;
}
// ---- 週替わりイベント ----
function eventPage() {
  const now = Date.now(), e = K.evNow(now), st = K.evState(S, now), n = Math.max(K.EV_OPEN, K.reach(S)), c = K.charm('c_' + e.attr);
  const left = K.evLeft(now), d = Math.floor(left / 86400000), h = Math.floor(left / 3600000) % 24;
  const wk = ((K.evWeek(now) % D.EVENTS.length) + D.EVENTS.length) % D.EVENTS.length;
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">${BL()}</button>
    <div class="card center" data-g="event"><h2>${e.week}</h2><div class="evimg"><img src="img/c/${e.img}.webp" alt="${e.name}"></div><div class="big">${e.name}</div>
      <div>${orb(e.attr)} ${raceIc(e.race)}${D.RACES[e.race].name}　性質：${e.traits.map(traitTxt).join('・')}</div><div class="sub">${e.text}</div><div class="sub">${ic('hourglass')}入れ替わりまで あと${d}日${h}時間（月曜に新しくなります）</div></div>
    ${K.EV_TIERS.map((T, i) => `<div class="card" data-g="evt"><h2>${T.name}　${['やさしい', 'ふつう', '手ごわい'][i]}</h2>${powerLine(K.recommend(n) * T.rec)}
      <div class="sub">今週の初勝利：${SHIORI(T.shiori)}　${c.name}×${T.copies}${i === 2 && S.rev ? '　' + SUMI(4) : ''}</div>
      <button class="btn red wide" data-ev="${i + 1}">${st.t[i] ? 'もう一度挑む（報酬は少なめ）' : '出撃'}</button>${st.t[i] ? '<div class="sub center">今週は勝利済み</div>' : ''}</div>`).join('')}
    <div class="card"><h2>6週のめぐり</h2>${D.EVENTS.map((x, i) => `<div class="shoprow"><div class="grow"><b>${i === wk ? '▶ ' : ''}${x.week}</b><div class="sub">${x.name}　${orb(x.attr)}${i === wk ? '（今週）' : i === (wk + 1) % D.EVENTS.length ? '（来週）' : ''}</div></div></div>`).join('')}</div></div>`;
  $('#tback').onclick = goBack;
  $('#view').querySelectorAll('[data-ev]').forEach(b => b.onclick = () => {
    const go1 = () => { startBattle(K.reach(S), null, null, 'ev:' + b.dataset.ev); drawTop(); };
    if (!S.seen['ev_' + e.id]) { S.seen['ev_' + e.id] = 1; save(); story(e.week, e.intro, go1, e.bg); } else go1();
  });
}
// ---- 季節イベント ----
K.seasonBossName = () => { const r = K.seasonNow(Date.now()); return r ? r.sea.boss.name : '季節のボス'; };
function seasonPage() {
  const now = Date.now(), r = K.seasonNow(now), nx = K.seasonNext(now);
  if (!r) {
    $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">${BL()}</button><div class="card center" data-g="season"><h2>季節イベント</h2><div class="sub">いまは開催していません。</div>${nx ? `<div class="big">次は「${nx.sea.name}」</div><div class="sub">あと${nx.days}日で始まります（${nx.sea.start[0]}月${nx.sea.start[1]}日〜）</div>` : ''}</div>
      <div class="card"><h2>季節の仲間</h2><div class="sub">四季ごとに、その季節だけの仲間が3体登場します。</div>${D.SEASONS.map(x => `<div class="shoprow"><div class="grow"><b>${x.label}　${x.name}</b><div class="sub">${x.chars.map(id => D.charById(id).name + (S.chars[id] ? '（所持）' : '')).join('・')}　${x.start[0]}月${x.start[1]}日〜${x.end[0]}月${x.end[1]}日</div></div></div>`).join('')}</div></div>`;
    $('#tback').onclick = goBack; return;
  }
  const sea = r.sea, e = sea.boss, st = K.ssState(S, now), left = K.seasonLeft(now), dl = Math.floor(left / 86400000), hl = Math.floor(left / 3600000) % 24, n = Math.max(K.EV_OPEN, K.reach(S));
  const repLeft = st.day === K.day(now) ? Math.max(0, K.SS_DAILY - st.n) : K.SS_DAILY;
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">${BL()}</button>
    <div class="card center" data-g="season"><h2>${sea.name}</h2><div class="evimg"><img src="img/c/${e.img}.webp" alt="${e.name}"></div><div class="big">${e.name}</div>
      <div>${orb(e.attr)} ${raceIc(e.race)}${D.RACES[e.race].name}　性質：${e.traits.map(traitTxt).join('・')}</div><div class="sub">${sea.text}</div>
      <div class="sub">${ic('hourglass')}終了まで あと${dl}日${hl}時間</div><div class="big">季節の栞 ${f(st.pt)}</div></div>
    ${K.EV_TIERS.map((T, i) => `<div class="card"><h2>${T.name}　${['やさしい', 'ふつう', '手ごわい'][i]}</h2>${powerLine(K.recommend(n) * T.rec * 1.15)}
      <div class="sub">初勝利：${SHIORI(T.shiori)}　季節の栞 ${K.SS_PT[i]}　／　2回目以降は栞${K.SS_REPEAT[i]}（1日あと${repLeft}回）</div>
      <button class="btn red wide" data-ss="${i + 1}">${st.t[i] ? 'もう一度挑む' : '出撃'}</button>${st.t[i] ? '<div class="sub center">勝利済み</div>' : ''}</div>`).join('')}
    ${(() => { const yr = sea.year, rc = K.seaRec(S, sea.id), open = K.ssYearOpen(S, now), T = K.YR_TIER; return `<div class="card yrcard" data-g="ssyear"><h2>年版　${yr.name}</h2>${open ? `<div class="evimg"><img src="img/c/${yr.img}.webp" alt="${yr.name}"></div><div class="sub">${yr.text}　大技「${D.SIGS['ss_' + sea.id + '_y'].name}」</div>${powerLine(K.recommend(n) * T.rec * 1.15)}<div class="sub">初勝利：${SHIORI(T.shiori)}　季節の栞 ${K.SS_PT[3]}（2回目以降は${K.SS_REPEAT[3]}）　しおり飾り「${K.charm('c_' + sea.id).name}」×2${rc.yn ? '<br>年の記録：' + rc.yn + '回撃破・最短 ' + rc.best + '秒' : ''}</div><button class="btn red wide" data-ss="4">${st.t[3] ? 'もう一度挑む' : '出撃'}</button>` : `<div class="sub">序・破・急をすべて倒すと現れます。去年より約3倍強く、新しい大技を使います。</div>`}</div>`; })()}
    ${(() => { const ts = D.SEASONS.filter(x => K.seaRec(S, x.id).m & 7).map(x => D.SS_TITLES[x.id]); return ts.length ? `<div class="card center"><div class="sub">季節の称号</div><div class="big">${ts.join('　')}</div></div>` : ''; })()}
    <div class="card"><h2>栞の交換所</h2><div class="sub">期間が終わると、残った栞は消えます。</div>${K.ssShop(sea).map(it => { const c = it.chr ? D.charById(it.chr) : null, own = c && S.chars[c.id];
      return `<div class="shoprow">${c ? `<div class="th" style="width:46px;height:46px;flex:none;margin-right:8px">${A.char(c.id, 0, 0)}</div>` : pic('ic_chest', 'shic')}<div class="grow"><b>${c ? c.name + '（' + '★'.repeat(c.rarity) + '）' : 'しおり ×' + it.shiori}</b><div class="sub">${c ? '限定の仲間。' + D.RACES[c.race].name + '・' + D.ROLES[c.role].name + (own ? '　限界突破 ' + S.chars[c.id].lb + '／' + K.LB_MAX : '') : '残り' + (it.max - (st.sh || 0)) + '回'}</div></div>
        ${own && S.chars[c.id].lb >= K.LB_MAX ? '<span class="sub">最大</span>' : `<button class="btn green small" data-buy="${it.id}" ${st.pt >= K.ssCost(S, it) && (c || (st.sh || 0) < it.max) ? '' : 'disabled'}>${own ? '重ねる　' : ''}栞 ${K.ssCost(S, it)}</button>`}</div>`; }).join('')}</div></div>`;
  $('#tback').onclick = goBack;
  $('#view').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const it = K.ssShop(sea).find(x => x.id === b.dataset.buy); if (K.ssBuy(S, now, b.dataset.buy)) { save(); SFX.unlock(); drawTop(); if (it && it.chr) showGot([it.chr]); else { FX.confetti(70); render(); } } });
  $('#view').querySelectorAll('[data-ss]').forEach(b => b.onclick = () => {
    const go1 = () => { startBattle(K.reach(S), null, null, 'ss:' + b.dataset.ss); drawTop(); };
    if (b.dataset.ss === '4' && !S.seen['ssy_' + sea.id]) { S.seen['ssy_' + sea.id] = 1; save(); story(sea.name + '「' + sea.year.name + '」', [sea.year.text, '去年よりも、ずっと強い。それでも、頁は前へ進む。'], go1, e.bg); return; }
    if (!S.seen['ss_' + sea.id]) { S.seen['ss_' + sea.id] = 1; save(); story(sea.name + '「' + e.name + '」', sea.intro, go1, e.bg); } else go1();
  });
}
K.fesBossName = () => { const r = K.fesNow(Date.now()); return r ? r.sea.boss.name : '祭りのボス'; };
function festPage() {
  const now = Date.now(), r = K.fesNow(now), nx = K.fesNext(now), cal = D.FESTS.map(x => `<div class="shoprow"><div class="grow"><b>${pic('fe_' + x.id, 'ficon')}${x.label}　${x.name}</b><div class="sub">${x.start[0]}月${x.start[1]}日〜${x.end[0]}月${x.end[1]}日　${S.fsd && S.fsd[x.id] ? (S.fsd[x.id] & 2 ? '大祭まで制覇' : '勝利済み') : 'まだ'}</div></div></div>`).join('');
  if (!r) {
    $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">${BL()}</button><div class="card center" data-g="fest"><h2>祭りの暦</h2><div class="sub">いまは開催していません。</div>${nx ? `<div class="big">次は「${nx.fes.name}」</div><div class="sub">あと${nx.days}日で始まります（${nx.fes.start[0]}月${nx.fes.start[1]}日〜）</div>` : ''}</div><div class="card"><h2>祭りの暦</h2>${cal}</div></div>`;
    $('#tback').onclick = goBack; return;
  }
  const f = r.sea, e = f.boss, st = K.fsState(S, now), left = K.fesLeft(now), dl = Math.floor(left / 86400000), hl = Math.floor(left / 3600000) % 24, n = Math.max(K.EV_OPEN, K.reach(S)), repLeft = st.day === K.day(now) ? Math.max(0, K.FS_DAILY - st.n) : K.FS_DAILY;
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">${BL()}</button>
    <div class="card center" data-g="fest"><h2>${pic('fe_' + f.id, 'ficon')}${f.name}</h2><div class="evimg"><img src="img/c/${e.img}.webp" alt="${e.name}"></div><div class="big">${e.name}</div>
      <div>${orb(e.attr)} ${raceIc(e.race)}${D.RACES[e.race].name}　性質：${e.traits.map(traitTxt).join('・')}</div><div class="sub">${f.text}</div><div class="sub">${ic('hourglass')}終了まで あと${dl}日${hl}時間</div></div>
    ${K.FS_TIERS.map((T, i) => `<div class="card"><h2>${T.name}　${['ふつう', '手ごわい'][i]}</h2>${powerLine(K.recommend(n) * T.rec * 1.1)}
      <div class="sub">初勝利：${SHIORI(T.shiori)}　${f.ally ? '＋仲間「' + D.charById(f.ally).name + '」' + (i ? '（持っていれば限界突破）' : '') : ''}<br>再戦は報酬が半分（1日あと${repLeft}回）／毎年、初勝利ごとに仲間が育ちます</div>
      <button class="btn red wide" data-fs="${i + 1}">${st.t[i] ? 'もう一度挑む' : '出撃'}</button>${st.t[i] ? '<div class="sub center">勝利済み</div>' : ''}</div>`).join('')}
    <div class="card"><h2>祭りの暦</h2>${cal}</div></div>`;
  $('#tback').onclick = goBack;
  $('#view').querySelectorAll('[data-fs]').forEach(b => b.onclick = () => {
    const go1 = () => { startBattle(K.reach(S), null, null, 'fs:' + b.dataset.fs); drawTop(); };
    if (!S.seen['fs_' + f.id]) { S.seen['fs_' + f.id] = 1; save(); story(f.name + '「' + e.name + '」', f.intro, go1, e.bg); } else go1();
  });
}
// ---- 降臨クエスト ----
function descentPage() {
  const now = Date.now(), left = K.dsLeft(S, now), n = K.reach(S);
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">${BL()}</button>
    <div class="card center" data-g="descent"><h2>降臨クエスト</h2><div class="sub">常設の高難度ボスです。初めて倒すと大きな報酬。倒したボスには、条件つきの「極の頁」も開きます。倒したあとも、1日${K.DS_DAILY}回までは報酬つきで再戦できます（今日あと${left}回）。</div></div>
    ${D.EMBLEMS.some(em => S.emb && S.emb[em.id]) ? `<div class="card"><h2>刻印</h2>${D.EMBLEMS.filter(em => S.emb && S.emb[em.id]).map(em => `<div class="shoprow"><div class="grow"><b>${pic(em.id, 'ficon')}${em.name}</b>　Lv${S.emb[em.id]}<div class="sub">${em.text}（常に効く）</div></div></div>`).join('')}</div>` : ''}
    ${D.DESCENTS.map((e, i) => { const T = K.DS[i], ok = K.dsOpen(S, i), c = K.charm(e.charm), em = D.EMBLEMS[i];
      return ok ? `<div class="card"><h2>${e.no}</h2><div class="evimg"><img src="img/c/${e.img}.webp" alt="${e.name}"></div><div class="center"><div class="big">${e.name}</div>
        <div>${orb(e.attr)} ${raceIc(e.race)}${D.RACES[e.race].name}　性質：${e.traits.map(traitTxt).join('・')}</div><div class="sub">${e.text}</div></div>
        ${K.DT.map((DT, t) => { const open = K.dsTierOpen(S, i, t), done = K.dsTc(S, i) > t, rw = t === 0 ? `初撃破：${SHIORI(T.shiori)}　${c.name}×${T.copies}` : `初撃破：${SHIORI(T.shiori * DT.sh)}　${c.name}×${T.copies + DT.cp}<br>${em.name}Lv${t}／称号「${D.DS_TITLES[i][t - 1]}」${t >= 2 ? '／' + K.charm(e.gold).name + '×' + (t - 1) : ''}${t === 3 && D.CHARS.some(x => x.id === e.avatar) ? '／仲間「' + D.charById(e.avatar).name + '」' : ''}<br>再戦：${c.name}×${DT.rp}${D.CHARS.some(x => x.id === e.avatar) ? '／化身のかけら×' + DT.fg + '（1日の2回目以降は半分）' : ''}`;
          return `<div class="shoprow ${t === 3 ? 'zetsu' : ''}"><div class="grow"><b>${pic('dt_' + t, 'ficon')}${DT.name}</b>${done ? '　✓' : ''}<div class="sub">推奨戦力 <b>${f(K.recommend(Math.max(T.unlock, n)) * T.rec * DT.rec)}</b></div><div class="sub">${done && t ? (t === 3 && D.CHARS.some(x => x.id === e.avatar) && !S.chars[e.avatar] ? '初撃破の報酬は受け取り済み<br><b>化身「' + D.charById(e.avatar).name + '」はまだいません。もう一度倒すと仲間になります</b>' : '初撃破の報酬は受け取り済み') : rw}</div></div>
          <button class="btn ${t >= 2 ? 'red' : 'green'} small" data-ds="${i}" data-t="${t}" ${open ? '' : 'disabled'}>${open ? (done ? '再挑戦' : '出撃') : '？'}</button></div>`; }).join('')}
        ${(() => { const X = D.XTREME[i], XT = K.XT[i], xo = K.xtOpen(S, i), xd = S.xt && S.xt.f[i], xb = S.xt && S.xt.best[i];
          return xo ? `<div class="shoprow zetsu" data-g="extreme"><div class="grow"><b>極の頁「${X.name}」</b>${xd ? '　✓' : ''}<div class="sub">条件：${X.text}</div><div class="sub">推奨戦力 <b>${f(K.recommend(Math.max(T.unlock, n)) * T.rec * XT.rec)}</b></div><div class="sub">初制覇：${SHIORI(XT.shiori)}${S.rev ? '　' + SUMI(XT.sumi) : ''}${xd ? '<br>最短 ' + xb + '秒' : ''}</div></div><button class="btn red small" data-xt="${i}">${xd ? '再挑戦' : '出撃'}</button></div>` : ''; })()}
        ${S.ds.f[i] ? '<div class="sub center">撃破済み' + (left ? '' : '（今日の再戦報酬は使い切りました）') + '</div>' : ''}</div>`
        : `<div class="card"><h2>${e.no}</h2><div class="center"><div class="big">？？？</div><div class="sub">${T.unlock}ステージまで読むと現れます（いま ${n}）</div></div></div>`; }).join('')}</div>`;
  $('#tback').onclick = goBack;
  $('#view').querySelectorAll('[data-xt]').forEach(b => b.onclick = () => { startBattle(K.reach(S), null, null, 'xt:' + b.dataset.xt); drawTop(); });
  $('#view').querySelectorAll('[data-ds]').forEach(b => b.onclick = () => {
    const e = D.DESCENTS[+b.dataset.ds], go1 = () => { startBattle(K.reach(S), null, null, 'ds:' + (+b.dataset.ds + 10 * (+b.dataset.t || 0))); drawTop(); };
    if (!S.seen['ds_' + e.id]) { S.seen['ds_' + e.id] = 1; save(); story(e.no + '「' + e.name + '」', e.intro, go1, e.bg); } else go1();
  });
}
// ---- 寄り道の頁（素材・特別・書庫・裏の頁をまとめる） ----
function sidePage() {
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">◀ 戦闘へ戻る</button>
    <button class="btn green wide" id="mats" style="margin-top:10px">${K.reach(S) >= K.MAT_OPEN ? `素材の頁へ（残り ${K.matRefresh(S, Date.now()).n}／${K.MAT_MAX}回）` : '素材の頁（' + K.MAT_OPEN + 'クリアで開く）'}</button>
    <button class="btn blue wide" id="trials" style="margin-top:10px">${D.CHARMS.some(c => K.trialOpen(S, c)) ? '特別な頁へ（しおり飾りを集める）' : '特別な頁（' + K.TRIAL_OPEN.attr + 'クリアで開く）'}</button>
    <button class="btn red wide" id="swarm" style="margin-top:10px" ${K.swarmOpen(S) ? '' : 'disabled'}>${K.swarmOpen(S) ? `群れの頁へ（30体を一気に倒す）` : '群れの頁（' + K.SWARM_OPEN + 'クリアで開く）'}</button>
    <button class="btn wide towerbtn" id="tower" style="margin-top:10px" ${K.towerOpen(S) ? '' : 'disabled'}>${K.towerOpen(S) ? `果てなき書庫へ（最高 ${S.tower}階）` : '果てなき書庫（全編を読み終えると開く）'}</button>
    <div class="card" style="margin-top:14px"><h2>裏の頁</h2>${D.HIDDEN.map(h => K.hiddenOpen(S, h)
      ? `<button class="btn wide secret" data-h="${h.id}"><span class="th"><img src="img/c/${h.img}.webp" alt=""></span><span class="grow">${h.name}<small>${S.beaten[h.id] ? '撃破済み（何度でも挑める）' : '初撃破で' + SHIORI(h.shiori)}${h.ally && D.charById(h.ally) ? '<br>仲間「' + D.charById(h.ally).name + '」' + (S.chars[h.ally] ? '（再戦でかけら）' : 'が加わる') : ''}<br>推奨戦力 <b class="p-${K.danger(K.power(S), K.hiddenRecommend(h.id))}">${f(K.hiddenRecommend(h.id))}</b></small></span>${orb(h.attr)}</button>`
      : `<button class="btn wide secret" disabled><span class="th">？</span><span class="grow">？？？<small>${h.hint}</small></span></button>`).join('')}</div>
  </div>`;
  $('#tback').onclick = () => { trialSel = null; render(); };
  $('#mats').disabled = K.reach(S) < K.MAT_OPEN;
  $('#mats').onclick = () => { trialSel = 'mat'; render(); $('#view').scrollTop = 0; };
  $('#trials').disabled = !D.CHARMS.some(c => K.trialOpen(S, c));
  $('#trials').onclick = () => { trialSel = 'list'; render(); $('#view').scrollTop = 0; };
  $('#swarm').onclick = () => { trialSel = 'swarm'; swarmTier = K.swarmMax(S); render(); $('#view').scrollTop = 0; };
  $('#tower').onclick = () => { trialSel = 'tower'; SFX.page(); render(); $('#view').scrollTop = 0; };
  $('#view').querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const h = K.hidden(b.dataset.h), key = 'h_' + h.id;
    const fight = () => { if (!S.seen[key]) { S.seen[key] = 1; save(); story(h.name, h.intro, () => startBattle(h.stage, h.id), h.bg); } else startBattle(h.stage, h.id); };
    SHOW.cards([{ kind: 'hidden', kicker: '裏の頁', title: h.name, sub: '', bg: h.bg, art: `<img src="img/c/${h.img}.webp" alt="">`, short: true }], fight);
  });
}
// ---- 特別な頁（属性・種族）としおり飾り ----
const charmIcon = (c, lv) => `<span class="charm cimg"><img src="img/ui/ch_${c.id.slice(2)}.webp" alt="${c.name}">${lv ? `<i>${lv}</i>` : ''}</span>`;
const myLv = c => K.charmLv(S.charms[c.id] || 0);
const copyLine = c => { const lv = myLv(c), n = S.charms[c.id] || 0; return lv >= K.CHARM_MAX ? 'Lv最大' : `${lv ? 'Lv' + lv : '未入手'}　次のLvまで あと${K.charmNeed(lv) - n}枚`; };
function trialList() {
  const row = c => K.trialOpen(S, c)
    ? `<button class="btn wide secret" data-trial="${c.id}">${charmIcon(c, myLv(c))}<span class="grow">${K.trialName(c)}<small>${c.name}：${c.text}<br>${copyLine(c)}</small></span></button>`
    : `<button class="btn wide secret" disabled>${charmIcon(c)}<span class="grow">${K.trialName(c)}<small>${K.TRIAL_OPEN[c.kind]}ステージまで読むと開く</small></span></button>`;
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">◀ 戦闘へ戻る</button>
    <div class="card" data-g="trial"><h2>属性の頁</h2><div class="sub">同じ属性の仲間は攻撃と体力が${K.TRIAL_BOOST}倍。誰でも出撃できます</div>${D.CHARMS.filter(c => c.kind === 'attr').map(row).join('')}</div>
    <div class="card"><h2>種族の頁</h2><div class="sub">同じ種族の仲間は攻撃と体力が${K.TRIAL_BOOST}倍</div>${D.CHARMS.filter(c => c.kind === 'race').map(row).join('')}</div></div>`;
  $('#tback').onclick = () => { trialSel = 'side'; render(); };
  $('#view').querySelectorAll('[data-trial]').forEach(b => b.onclick = () => { trialSel = b.dataset.trial; tierSel = K.trialMax(S, trialSel); render(); $('#view').scrollTop = 0; });
}
function trialPage(c) {
  rwTraits = null;
  const max = K.trialMax(S, c.id); tierSel = Math.max(1, Math.min(max, tierSel));
  const ch = K.trialChapter(c), rec = K.trialRecommend(tierSel), pow = K.trialPower(S, c), n = K.TIERS[tierSel - 1];
  const traits = K.trialTraits(S, c), maxR = K.maxRewrites(S); S.rewrites = S.rewrites.slice(0, maxR);
  const match = S.party.filter(id => id && K.boosted(c, D.charById(id))).length;
  const own = Object.keys(S.chars).filter(id => K.boosted(c, D.charById(id))).length;
  const need = n > K.reach(S) ? '' : tierSel === max && max < K.TIERS.length ? (K.reach(S) >= K.TIERS[max] ? '勝つと次の難しさへ' : `次の難しさは${K.TIERS[max]}ステージまで読むと挑める`) : '';
  $('#view').innerHTML = `<div class="pad">
    <div class="stage">${A.scene(c.bg)}
      <div class="head"><button class="btn small" id="prev" ${tierSel <= 1 ? 'disabled' : ''}>◀</button>
        <div class="center"><div class="big stroke">${K.trialName(c)} ${tierSel}</div><div class="rec stroke p-${K.danger(pow, rec)}">推奨戦力 ${f(rec)}</div></div>
        <button class="btn small" id="next" ${tierSel >= max ? 'disabled' : ''}>▶</button></div>
      <div class="foes">${[ch.enemies[0], ch.boss, ch.enemies[1]].map((e, i) => `<div class="${i === 1 ? 'b' : ''}">${A.enemy({ name: e[0], attr: e[1], shape: e[3], img: e[4] })}</div>`).join('')}</div></div>
    <div class="card"><h2>ごほうび</h2><div class="row">${charmIcon(c, myLv(c))}<div class="grow"><b>${c.name}</b> ×${K.trialCopies(tierSel)}${tierSel > (S.trial[c.id] || 0) ? '（初勝利は2倍）' : ''}<br>${K.charmText(c, myLv(c))}<div class="sub">${copyLine(c)}</div></div></div>${need ? `<div class="sub">${need}</div>` : ''}</div>
    <div class="card"><h2>戦力 ${f(pow)}</h2><div class="sub center">出撃のうち${match}体が強化中</div>${partyCards('div', () => ({ attrs: '', cls: '' }))}
      <div class="sub">敵の性質：${traits.map(traitTxt).join('・')}　合う仲間の所持：${own}体</div>
      <div class="rws">${D.REWRITES.filter(r => !r.rev && K.rwOpen(S, r)).map(r => `<button class="btn small grow ${S.rewrites.includes(r.id) ? 'on' : ''}" data-rw="${r.id}" data-lp="rw:${r.id}">${r.from}→${r.to}</button>`).join('')}</div>
      <button class="btn blue wide" id="tauto" style="margin-top:7px">この頁向けにおまかせ編成</button></div>
    <button class="btn red giant wide" id="tstart"><span class="cta">出撃！</span></button>
    <button class="btn wide" id="tback" style="margin-top:10px">◀ 特別な頁の一覧</button></div>`;
  $('#tback').onclick = () => { trialSel = 'list'; render(); };
  $('#prev').onclick = () => { tierSel--; render(); };
  $('#next').onclick = () => { tierSel++; render(); };
  $('#tauto').onclick = () => { K.autoParty(S, x => K.boosted(c, x) ? K.TRIAL_BOOST : 1); K.autoWear(S); save(); render(); };
  $('#view').querySelectorAll('[data-rw]').forEach(b => b.onclick = () => {
    const id = b.dataset.rw, i = S.rewrites.indexOf(id);
    if (i >= 0) S.rewrites.splice(i, 1); else { S.rewrites.push(id); if (S.rewrites.length > maxR) S.rewrites.shift(); }
    save(); render(); });
  $('#tstart').onclick = () => { startBattle(n, null, { id: c.id, tier: tierSel }); drawTop(); };
}
// ---- 群れの頁 ----
let swarmTier = 1;
function swarmPage() {
  const max = K.swarmMax(S); swarmTier = Math.max(1, Math.min(max, swarmTier));
  const t = swarmTier, n = K.TIERS[t - 1], rec = K.swarmRecommend(t), best = S.swarm['t' + t], maxR = K.maxRewrites(S);
  const ch = D.CHAPTERS[Math.min(D.CHAPTERS.length - 1, Math.floor((n - 1) / 10))];
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">◀ 戻る</button>
    <div class="stage">${A.scene(ch.id)}
      <div class="head"><button class="btn small" id="prev" ${t <= 1 ? 'disabled' : ''}>◀</button><div class="center"><div class="big stroke">群れの頁 ${t}</div><div class="rec stroke p-${K.danger(K.power(S), rec)}">推奨戦力 ${f(rec)}</div></div><button class="btn small" id="next" ${t >= max ? 'disabled' : ''}>▶</button></div>
      <div class="foes swarmfoes">${ch.enemies.concat(ch.enemies).slice(0, 6).map(e => `<div>${A.enemy({ name: e[0], attr: e[1], shape: e[3], img: e[4] })}</div>`).join('')}</div></div>
    <div class="card center"><h2>群れの頁</h2><div>小さな敵が${K.SWARM_WAVES * 6}体、波になって押し寄せます。必殺で一掃しましょう。</div><div class="sub">${best ? `最短記録 ${best}秒` : 'まだ記録がありません'}　／　ごほうび：インクと紙（初めては${SHIORI(80 + t * 20)}）</div></div>
    <div class="card tapteam"><h2>編成　戦力 ${f(K.power(S))}<small class="tapnote">　押すと編成へ ›</small></h2>${partyCards('div', () => ({ attrs: '', cls: '' }))}<button class="btn blue wide" id="sauto" style="margin-top:7px">おまかせ編成</button></div>
    <button class="btn red giant wide" id="sgo"><span class="cta">群れに挑む</span></button></div>`;
  $('#tback').onclick = () => { trialSel = 'side'; render(); };
  $('#prev').onclick = () => { swarmTier--; render(); }; $('#next').onclick = () => { swarmTier++; render(); };
  $('#sauto').onclick = () => { K.autoParty(S, c => D.RACES[c.race] ? 1 : 1); save(); render(); };
  $('#sgo').onclick = () => { startBattle(n, null, null, null, null, t); drawTop(); };
}
// ---- 果てなき書庫 ----
function towerPage() {
  rwTraits = null;
  const n = S.tower + 1, info = K.towerInfo(n), cond = K.towerCond(n), rec = K.towerRecommend(n), maxR = K.maxRewrites(S);
  S.rewrites = S.rewrites.slice(0, maxR);
  const foes = info.boss ? [info.ch.enemies[0], info.ch.boss, info.ch.enemies[1]] : info.ch.enemies;
  const next = D.TOWER_TITLES.find(t => t[0] > S.tower), title = K.towerTitle(S.tower);
  const left = Math.floor(S.tower / 10) * 10 + 11;
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">◀ 戦闘へ戻る</button>
    <div class="stage towerstage">${A.scene(info.ch.id)}
      <div class="head"><span></span><div class="center"><div class="big stroke">書庫 ${n}階${info.boss ? '　主' : ''}</div><div class="rec stroke p-${K.danger(K.power(S), rec)}">推奨戦力 ${f(rec)}</div></div><span></span></div>
      <div class="foes">${foes.map(e => `<div class="${info.boss && e === info.ch.boss ? 'b' : ''}">${A.enemy({ name: e[0], attr: e[1], shape: e[3], img: e[4] })}</div>`).join('')}</div></div>
    <div class="card center towercond" data-g="tower"><h2>この棚の条件</h2><div class="big">${cond.name}</div><div>${cond.text}</div><div class="sub">${left}階で条件が「${K.towerCond(left).name}」に替わる</div></div>
    <div class="card center"><h2>記録</h2><div>最高 <b class="big">${S.tower}</b> 階${title ? `　<b class="ttl">${title}</b>` : ''}</div>${next ? `<div class="sub">${next[0]}階で称号「${next[1]}」</div>` : ''}
      <div class="sub">負けても何も失いません。ほうびは初めて踏破した階だけ（10階ごとに${SHIORI(300)}）</div></div>
    <div class="card"><h2>敵の情報</h2>${powerLine(rec)}<div>性質：${info.traits.map(t => `<span class="chip" style="background:#1b1a3a">${traitTxt(t)}</span> `).join('')}</div>
      <div class="rws">${D.REWRITES.filter(r => K.rwOpen(S, r) && (S.rev || !r.rev)).map(r => `<button class="btn small grow ${cond.id !== 'norw' && S.rewrites.includes(r.id) ? 'on' : ''}" data-rw="${r.id}" data-lp="rw:${r.id}" ${cond.id === 'norw' ? 'disabled' : ''}>${r.from}→${r.to}</button>`).join('')}</div></div>
    <div class="card tapteam"><h2>編成　戦力 ${f(K.power(S))}<small class="tapnote">　押すと編成へ ›</small></h2>${partyCards('div', () => ({ attrs: '', cls: '' }))}
      <button class="btn blue wide" id="tauto" style="margin-top:7px">この条件向けにおまかせ編成</button></div>
    <button class="btn red giant wide" id="tstart"><span class="cta">${n}階へ挑む</span></button>
    <label class="row" style="justify-content:center;margin-top:12px;color:#fff"><input type="checkbox" id="autonext" ${S.auto ? 'checked' : ''}> 勝ったら自動で次へ</label></div>`;
  $('#tback').onclick = () => { trialSel = 'side'; render(); };
  $('#autonext').onchange = e => { S.auto = e.target.checked; save(); };
  $('#view').querySelectorAll('[data-rw]').forEach(b => b.onclick = () => {
    const id = b.dataset.rw, i = S.rewrites.indexOf(id);
    if (i >= 0) S.rewrites.splice(i, 1); else { S.rewrites.push(id); if (S.rewrites.length > maxR) S.rewrites.shift(); }
    save(); render(); });
  $('#tauto').onclick = () => { K.autoParty(S, x => cond.attr && x.attr === cond.attr ? 2 : 1); if (Object.keys(S.charms).length) K.autoWear(S); save(); render(); };
  $('#tstart').onclick = () => { startBattle(n, null, null, null, n); drawTop(); };
}
// ---- 素材の頁 ----
const waitText = ms => { const m = Math.ceil(ms / 60000); return `${m >= 60 ? Math.floor(m / 60) + '時間' : ''}${m % 60}分`; };
function matPage() {
  const now = Date.now(), m = K.matRefresh(S, now), n = K.reach(S), rec = K.recommend(n);
  const item = (kind, mark) => `<div class="card"><h2>${K.MAT[kind]}</h2><div class="center big">${mark(K.matGain(S, kind))}</div>
    <button class="btn red wide" data-mat="${kind}" ${m.n ? '' : 'disabled'}>${m.n ? '出撃（1回使う）' : '回数が戻るまで待つ'}</button></div>`;
  $('#view').innerHTML = `<div class="pad"><button class="btn small" id="tback">◀ 戦闘へ戻る</button>
    <div class="card center" data-g="mat"><h2>残り ${m.n}／${K.MAT_MAX}回</h2><div class="pips">${Array.from({ length: K.MAT_MAX }, (_, i) => `<i class="${i < m.n ? 'on' : ''}"></i>`).join('')}</div>
      <div class="sub">${m.n >= K.MAT_MAX ? '回数はいっぱいです' : 'あと' + waitText(K.matWait(S, now)) + 'で1回戻る'}（4時間で1回）<br>勝ったときだけ1回使います。報酬は巡回の1時間分</div>${powerLine(rec)}</div>
    ${item('ink', INK)}${item('paper', PAPER)}
    <div class="card center" data-g="wd"><h2>曜日の頁　今日あと${K.wdLeft(S, now)}／${K.wdDaily(now)}回</h2><div class="sub">その日の属性の頁だけ開きます（土日は全部）。報酬は巡回の${K.WD_HOURS}時間ぶん＋栞。同じ属性の仲間を3体以上編成すると1.5倍</div></div>
    ${K.bnOpen(S) ? `<div class="card center" data-g="bn"><h2>控えの頁　今日あと${K.bnLeft(S, now)}／${K.BN_DAILY}回</h2><div class="sub">編成の仲間のレベル・必殺・覚醒が、段ごとの上限までに揃います。育てた控えでも、育てきった5人と同じ土俵で戦えます。報酬は巡回の1時間ぶん（初回は栞と交換ポイントも）</div></div>
    ${K.BN.map((T, i) => { const st = K.bnState(S, now); return `<div class="card"><h2>控えの頁〈${T.name}〉${st.f[i] ? '　<small>クリア済み</small>' : ''}</h2><div class="sub">上限：Lv${T.lv}・必殺Lv${T.ult}・覚醒${T.aw}${st.f[i] ? '' : '<br>初回：' + SHIORI(T.shiori) + '　交換ポイント ' + f(T.gp)}</div>
      <button class="btn red wide" data-mat="bn:${i + 1}" ${K.bnLeft(S, now) ? '' : 'disabled'}>${K.bnLeft(S, now) ? '出撃' : '今日はもう終わり'}</button></div>`; }).join('')}` : `<div class="card center"><h2>控えの頁</h2><div class="sub">${K.BN_OPEN}ステージまで読むと開きます</div></div>`}
    ${K.mrOpen(S) ? `<div class="card center" data-g="mr"><h2>鏡写しの頁　今日あと${K.mrLeft(S, now)}／${K.MR_DAILY}回</h2><div class="sub">敵が、あなたの編成5人を鏡のように写した姿で出ます（属性・種族・役割・見た目が同じ）。育てきった固定編成ほど手強い、手応えの頁です。初めての勝利は栞と朱入れ墨、称号。報酬は巡回の時間ぶん（初回以外は半分）</div>${K.mrTitle(S) ? `<div class="sub">称号「${K.mrTitle(S)}」</div>` : ''}</div>
    ${K.MR.map((T, i) => { const st = K.mrState(S, now); return `<div class="card"><h2>鏡写しの頁〈${T.name}〉${st.f[i] ? '　<small>クリア済み</small>' : ''}</h2><div class="sub">写しの能力：あなたの${T.k}倍${st.f[i] ? '' : '<br>初回：' + SHIORI(T.shiori) + '　' + SUMI(T.sumi)}</div>
      <button class="btn red wide" data-mat="mr:${i + 1}" ${K.mrLeft(S, now) || !st.f[i] ? '' : 'disabled'}>${K.mrLeft(S, now) || !st.f[i] ? '出撃' : '今日はもう終わり'}</button></div>`; }).join('')}` : `<div class="card center"><h2>鏡写しの頁</h2><div class="sub">${K.MR_OPEN}ステージまで読むと開きます</div></div>`}
    ${K.wdAttrs(now).map(a => { const g = K.wdGain(S, a, now), bn = K.wdBonus(S, a), wm = K.wdMul(S, a, now); return `<div class="card"><h2 style="color:${D.ATTRS[a].color}">${emb(a)}${D.ATTRS[a].name}の頁${bn > 1 ? '　×1.5' : ''}${wm > 1 ? '　週末×' + wm : ''}</h2><div class="center big">${INK(g.ink)}　${PAPER(g.paper)}　${SHIORI(g.shiori)}</div>
      <button class="btn red wide" data-mat="wd:${a}" ${K.wdLeft(S, now) ? '' : 'disabled'}>${K.wdLeft(S, now) ? '出撃' : '今日はもう終わり'}</button></div>`; }).join('')}</div>`;
  $('#tback').onclick = () => { trialSel = 'side'; render(); };
  $('#view').querySelectorAll('[data-mat]').forEach(x => x.onclick = () => { startBattle(K.reach(S), null, null, x.dataset.mat); drawTop(); });
}
// 付ける飾りを選ぶ
function pickCharm(id) {
  const list = D.CHARMS.filter(myLv);
  const o = overlay(`<div class="big">${D.charById(id).name}のしおり飾り</div>${list.length ? list.map(c => { const w = K.wearer(S, c.id);
    return `<button class="btn wide secret ${w === id ? 'on' : ''}" data-c="${c.id}">${charmIcon(c, myLv(c))}<span class="grow">${c.name}<small>${K.charmText(c, myLv(c))}${w ? '<br>装備中：' + D.charById(w).name : ''}</small></span></button>`; }).join('') : '<p>まだ持っていません。「戦闘」の下の<b>特別な頁</b>で手に入ります。</p>'}
    ${S.wear[id] ? '<button class="btn" id="coff">外す</button>' : ''}<button class="btn pri" id="cclose">閉じる</button>`, 'inn');
  const set = cid => { K.setCharm(S, id, cid); save(); closeOverlay(); render(); if (cid) { SFX.levelUp(); sparkle($('#pic'), FX.THEME.kin, true); } };
  o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => set(b.dataset.c));
  if (S.wear[id]) $('#coff', o).onclick = () => set(null);
  $('#cclose', o).onclick = closeOverlay;
}
// 朱入れした仲間は、どの画面でも朱の姿で描く
A.isShu = id => !!(S.chars[id] && S.chars[id].shu);
// 長押しの吹き出し
let rwTraits = null; // いま見ている敵の性質（改稿の長押しで、合うかどうかを示す）
function rwInfo(id) {
  const r = D.REWRITES.find(x => x.id === id), e = K.rwEffect(S, id, rwTraits); if (!r) return null;
  if (!e.match) return `<b>${r.from} → ${r.to}</b><div class="sub">${e.text}</div>`;
  const tr = { 'match': '<div class="rwnow ok">いまの敵の性質と合う：この効果が出る</div>', 'miss': '<div class="rwnow">いまの敵には合わない：小さな効果になる</div>', '': '' }[e.now];
  return `<b>${r.from} → ${r.to}</b><small>${r.desc}</small>${tr}<div class="${e.now === 'miss' ? '' : 'u'}">合うとき：${e.match}</div><div class="${e.now === 'miss' ? 'u' : ''}">合わないとき：${e.miss}</div><small class="how">道場の段階が高いほど、合うときの効きが強まります</small>`;
}
function pressInfo(el) {
  if ((el.dataset.lp || '').startsWith('rw:')) return rwInfo(el.dataset.lp.slice(3));
  const id = el.dataset.lp, o = S.chars[id]; if (!o) return null;
  const c = D.charById(id), t = K.stats(S, id), w = K.worn(S, id), type = o.stage === 2 && o.br === 1 ? 'burst' : c.ult;
  return `<b>${K.dispName(S, id)}</b> ${stars(c.rarity)} ${orb(c.attr)}<small>${K.formName(S, id)}・${raceIc(c.race)}${D.RACES[c.race].name}・${roleIc(c.role)}${D.ROLES[c.role].name}</small>
    <div class="sub">特性「${D.CTRAITS[D.CTRAIT[id]][0]}」${D.CTRAITS[D.CTRAIT[id]][1]}</div>
    ${(k => k ? `<div class="sub">添え書き「${k.name}」${k.desc}</div>` : '')(K.skillOf(id))}
    <div>Lv${o.lv}　戦力 ${f(K.charPower(S, id))}</div><div>攻撃 ${f(t.atk)}　体力 ${f(t.hp)}</div>
    <div class="u">必殺「${K.ultName(S, id)}」Lv${o.ult}<small>${D.ULTS[type]}</small></div>
    <div>${w ? K.charm(w.id).name + ' Lv' + w.lv : '飾りなし'}</div>${el.closest('.pad [data-slot], .pad [data-id]') ? '<small class="how">そのまま動かすと、編成の枠へ運べます</small>' : ''}`;
}
function pressDrop(from, to) {
  const id = from.dataset.lp, i = +to.dataset.slot, p = S.party, j = p.indexOf(id);
  if (j === i) return;
  if (j >= 0) { [p[i], p[j]] = [p[j], p[i]]; } else p[i] = id;
  slotSel = null; save(); render(); SFX.page();
  sparkle($(`#view [data-slot="${i}"]`), FX.THEME[D.charById(id).attr]);
}
// 開いたばかりの裏の頁（まだ知らせていないもの）
function hiddenNews() {
  return D.HIDDEN.filter(h => K.hiddenOpen(S, h) && !S.seen['un_' + h.id] && !S.beaten[h.id]).map(h => {
    S.seen['un_' + h.id] = 1; save();
    return { kind: 'hidden', kicker: '裏の頁が開いた', title: h.name, sub: '「戦闘」の下から挑めます', bg: h.bg, art: `<img class="sil" src="img/c/${h.img}.webp" alt="">` };
  });
}
// 敗北：インクがしたたる
function inkFall(o) {
  for (let i = 0; i < 14; i++) { const d = document.createElement('i'); d.className = 'drip'; d.style.cssText = `left:${(i * 37 + 11) % 100}%;animation-delay:${(i % 7) * .22}s;height:${24 + (i * 13) % 46}px`; o.appendChild(d); }
}
// 読んでいない場面があれば先に見せてから戦う
let diffSel = 0, mainDiff = 0;
function enterStage(n) {
  const info = K.stageInfo(n), ck = 'cc' + info.ci + (S.rev ? 'r' + S.rev : '');
  // 新しい章に入るときは、章の扉を見せる
  if (info.no === 1 && n > S.cleared && !S.seen[ck]) {
    S.seen[ck] = 1; save(); closeOverlay(); stopBattle(); tab = 'battle'; stageSel = n; render(); BGM.play(info.ch.id);
    return SHOW.cards([{ kind: 'chapter', kicker: (S.rev ? `第${S.rev + 1}版　` : '') + `第${info.ci + 1}章`, title: info.ch.name, sub: `全${D.STAGES_PER_CHAPTER}話`, bg: info.ch.id, from: info.ci ? D.CHAPTERS[info.ci - 1].id : null, art: A.enemy({ name: info.ch.boss[0], img: info.ch.boss[4], shape: info.ch.boss[3], attr: info.ch.boss[1] }) }], () => enterStage(n));
  }
  const list = K.scenesBefore(S, n), bg = info.ch.id;
  const run = () => { const sc = list.shift(); if (!sc) { startBattle(n); drawTop(); return; }
    S.seen[sc.key] = 1; save(); story(sc.title, sc.lines, run, bg); };
  run();
}
// ---- 改訂版（転生） ----
let vowSel = '';
function reviseAsk() {
  vowSel = '';
  const next = S.rev + 2, bonus = n => Math.round(n * 100 * (S.rev + 1));
  const o = overlay(`<div class="big">第${next}版を始めますか？</div>
    <div class="card"><h2>残るもの</h2><p>仲間・育成・限界突破・覚醒・しおり飾り・持ち物・余白堂・能力・裏の頁と特別な頁</p></div>
    <div class="card"><h2>戻るもの</h2><p>ステージの進みだけが、1話目に戻ります。元には戻せません。</p></div>
    <div class="card"><h2>手に入るもの</h2><p>称号「<b>${D.TITLES[Math.min(next - 1, D.TITLES.length) - 1]}</b>」と新しい見た目（顔の枠と光）</p><p>永久の強化：攻撃と体力 +${bonus(K.REV_BONUS)}%、巡回 +${bonus(K.REV_IDLE)}%</p><p>ボスの初勝利で<b>朱墨</b>。覚醒${K.SHU_AW}以上の一部の仲間は<b>朱入れ</b>で、その先の姿になれます</p></div>
    <div class="card"><h2>敵の変化</h2><p>色が変わって強くなり、新しい性質「覆われる」「怒る」が加わります。対になる改稿も使えるようになります</p></div>
    <div class="card"><h2>誓約（任意）</h2><div class="sub">この版だけの縛りです。朱墨が増え、読み切ると記録に残ります</div>
      <div class="rws">${[{ id: '', name: 'なし', text: '縛りなし', sumi: 0 }].concat(D.VOWS).map(v => `<button class="btn small grow ${v.id === vowSel ? 'on' : ''}" data-vow="${v.id}">${v.name}${v.sumi ? '　朱墨+' + Math.round(v.sumi * 100) + '%' : ''}<small>${v.text}</small></button>`).join('')}</div></div>
    <div class="card"><h2>この版の趣向</h2><p><b>${D.THEMES[S.rev % D.THEMES.length].name}</b>：敵に「${D.TRAITS[D.THEMES[S.rev % D.THEMES.length].trait]}」性質が加わります</p></div>
    <button class="btn red giant" id="ry"><span class="cta">改訂版を始める</span></button><button class="btn" id="rn">やめる</button>`, 'asa');
  $('#rn', o).onclick = closeOverlay;
  o.querySelectorAll('[data-vow]').forEach(b => b.onclick = () => { vowSel = b.dataset.vow; o.querySelectorAll('[data-vow]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#ry', o).onclick = () => {
    const before = K.power(S); if (!K.revise(S, vowSel)) return closeOverlay();
    stageSel = null; save(); closeOverlay();
    const start = () => {
      go('home'); SFX.epic(); FX.rate = 1; FX.lite = !!S.lite; FX.flash('#fff', { alpha: .8, life: 700 }); FX.confetti(160); FX.rays(innerWidth / 2, innerHeight * .4, '#ff5a4a', { n: 20, r: 520, life: 2600 });
      SHOW.cards([{ kind: 'part', kicker: '改訂版', title: `第${S.rev + 1}版`, sub: 'ここから、書き直す', bg: 'title' },
        { kind: 'rank', kicker: '称号', title: K.title(S), sub: `永久の強化　戦力 ${f(before)} → <b>${f(K.power(S))}</b>`, art: A.hero(HERO().g, K.heroRank(S)) }]);
    };
    if (S.rev === 1) story('改訂版', D.REV_INTRO, start, 'asa'); else start();
  };
}
// 結末：続きの一行は、主人公（あなた）が書く
function writeLine() {
  telling = true; syncBgm();
  const o = overlay(`<div class="card center"><h2>続きの一行</h2><p>白い頁に、あなたの言葉で最初の一行を書いてください。</p>
    <input id="myline" class="myline" maxlength="40" placeholder="また、あした。" value="${esc(S.myline || '')}"></div><button class="btn pri" id="wl">書く</button>`, 'asa');
  $('#wl', o).onclick = () => {
    S.myline = $('#myline', o).value.trim().slice(0, 40) || 'また、あした。'; save(); telling = false; closeOverlay(); syncBgm();
    SFX.epic(); FX.rate = 1; FX.confetti(160); FX.rays(innerWidth / 2, innerHeight * .4, '#ffd34d', { n: 20, r: 520, life: 2600, rainbow: true });
    SHOW.cards([{ kind: 'part', kicker: 'あなたが書いた続き', title: esc(S.myline), sub: '', bg: 'asa' }, { kind: 'part', kicker: 'セカイ改稿録', title: '完', art: '<img class="whale" src="img/ui/whale.webp" alt="">', sub: `${esc(HERO().name)}の物語は、ここから続く`, bg: 'title' }].concat(K.canRevise(S) ? [{ kind: 'unlock', kicker: '解放', title: '改訂版', sub: '仲間と育成を持ったまま、もう一度最初の頁へ。<br>「戦闘」の上のボタンから始められます', bg: 'asa' }, { kind: 'unlock', kicker: '解放', title: '果てなき書庫', sub: '終わりのない棚が開きました。「戦闘」の下から挑めます', bg: 'shosai' }] : []));
  };
}
function story(title, lines, done, bg) {
  let i = 0;
  telling = true; syncBgm();
  const show = () => {
    // 会話の演出：話している仲間の姿が、左右から入って話す。「！」で弾み、「……」で沈み、「？」で首をかしげる
    const cur = lines[i], mm = /^([^「（\s]{1,10})「/.exec(cur), spc = mm && D.CHARS.find(x => x.name === mm[1]);
    const mood = /！」?$/.test(cur) ? 'joy' : /[…。]」?$/.test(cur) && /……/.test(cur) ? 'dim' : /？」?$/.test(cur) ? 'ask' : '';
    const stage = spc ? `<div class="spk ${i % 2 ? 'r' : 'l'} ${mood}" style="--a:${attrColor(spc.id)}"><div class="spkpic">${A.char(spc.id, S.chars[spc.id] ? S.chars[spc.id].stage : 0, S.chars[spc.id] ? S.chars[spc.id].br : 0)}</div><div class="spkname">${spc.name}</div></div>` : '';
    const o = overlay(`<div class="card">${stage}<h2>${title}</h2><div style="font:16px/2 var(--m)">${lines.slice(0, i + 1).map((l, k) => `<p${k === i ? ' class="nowline ' + mood + '"' : ''}>${l}</p>`).join('')}</div></div><button class="btn pri">${i < lines.length - 1 ? 'つづき' : '進む'}</button>`, bg);
    if (spc && mood === 'joy') { try { SFX.tap && SFX.tap(); } catch (e) {} }
    $('button', o).onclick = () => { if (++i < lines.length) show(); else { telling = false; closeOverlay(); syncBgm(); done && done(); } };
  };
  show();
}
const stopBattle = () => { clearInterval(timer); timer = null; battle = null; document.body.classList.remove('fighting', 'nmare'); FX.rate = 1; FX.clear(); $('#pops').innerHTML = ''; };
// 育てた手応え：その場所で光がはじける
function sparkle(el, th, big) {
  if (!el) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  FX.rate = 1; FX.lite = !!S.lite; FX.glow(x, y, th.c[0], big ? 150 : 90); FX.ring(x, y, th.c[1], big ? 150 : 90, { width: 10 });
  FX.spark(x, y + 40, th, big ? 40 : 20, { speed: 200, size: 9, life: 900, grav: -160 });
}
// ダメージの数字は光の演出より手前に出す
let loginShown = false, titleUp = false;
// ほかの画面（はじまりの語りなど）が出ている間は待ってから出す
function loginLater() { if (telling || !$('#overlay').hidden) return setTimeout(loginLater, 800); loginPopup(); }
function loginPopup() { // ログインボーナス：連続7日の札を見せて受け取る
  const now = Date.now(); if (!K.loginReady(S, now)) return;
  const streak = S.login.day === K.yesterday(now) ? S.login.streak + 1 : 1, cur = (streak - 1) % 7, nextTotal = S.login.total + 1;
  const o = overlay(`<div class="card"><h2>ログインボーナス</h2><div class="sub">連続${streak}日目（通算${nextTotal}日目）</div>
    <div class="login7">${K.LOGIN.map((v, i) => `<div class="${i === cur ? 'now' : i < cur ? 'done' : ''}"><small>${i + 1}日</small>${SHIORI(v)}</div>`).join('')}</div>
    ${nextTotal % 30 === 0 ? `<div class="sub" style="color:#ffe27a">通算${nextTotal}日の特別　${SHIORI(K.LOGIN_30)}</div>` : `<div class="sub">通算30日ごとに ${SHIORI(K.LOGIN_30)}</div>`}</div><button class="btn pri" id="c">受け取る</button>`);
  $('#c', o).onclick = () => { const r = K.claimLogin(S, Date.now()); save(); closeOverlay(); drawTop(); SFX.claim(); if (r) popTop(innerWidth / 2, innerHeight * .4, SHIORI(r.base + r.extra), 'crit'); };
}
// かけらの表示（降臨の化身・裏の頁の仲間）
const fragLine = g => g ? `<div style="margin-top:8px"><b>${D.charById(g.id).name}</b> のかけら ×${g.n}${g.lbUp ? `<br><b class="lvup">限界突破 ${g.lb}／${K.LB_MAX} になった！</b>` : ''}${g.need ? `<div class="sub">次の限界突破まで ${g.have}／${g.need}</div>` : '<div class="sub">限界突破は最大です</div>'}</div>` : '';
function showGot(ids, done) { // 交換所・頼まれごとで仲間が加わったとき、召喚と同じ入手演出を出す
  const out = ids.map(id => ({ id, rarity: D.charById(id).rarity, isNew: true, bonus: 0, lb: 0 }));
  FX.rate = 1; FX.lite = !!S.lite; SHOW.summon(out, K.showPlan(out), { againOk: false, done: () => { render(); if (done) done(); }, again: () => render() });
}
function questNews() { // 頼まれごとの報酬で新しい仲間が加わったら知らせる
  const ids = K.questGot.splice(0); if (ids.length) showGot(ids);
}
function popTop(x, y, html, cls) { pop($('#pops'), Math.max(46, Math.min(innerWidth - 46, x)), y, html, cls); }
function startBattle(n, hid, trial, mat, tower, swarm) {
  logOp('戦闘:' + n + (hid ? ' 裏' + hid : '') + (trial ? ' 特別' : '') + (mat ? ' 曜日' : '') + (tower ? ' 書庫' : '') + (swarm ? ' 群れ' : ''));
  stopBattle(); PRESS.reset();
  battle = swarm ? K.newSwarm(S, swarm) : tower ? K.newTower(S, tower) : mat ? (String(mat).startsWith('ss:') ? K.newSeason(S, +mat.slice(3)) : String(mat).startsWith('ds:') ? K.newDescent(S, K.dsIdx(mat), undefined, K.dsTier(mat)) : String(mat).startsWith('ev:') ? K.newEvent(S, +mat.slice(3)) : String(mat).startsWith('fs:') ? K.newFest(S, +mat.slice(3)) : String(mat).startsWith('xt:') ? K.newExtreme(S, +mat.slice(3)) : String(mat).startsWith('wd:') ? K.newWd(S, mat.slice(3)) : String(mat).startsWith('bn:') ? K.newBench(S, +mat.slice(3)) : String(mat).startsWith('mr:') ? K.newMirror(S, +mat.slice(3)) : K.newMaterial(S, mat)) : trial ? K.newTrial(S, trial.id, trial.tier) : hid ? K.newHidden(S, hid) : K.newBattle(S, n, undefined, mainDiff);
  const me = battle, info = battle.info;
  document.body.classList.toggle('nmare', battle.diff === 3); if (battle.diff === 3) { try { SFX.epic(); } catch (e) {} }
  const allies = battle.units.filter(u => !u.side).sort((a, b) => a.slot - b.slot);
  document.body.classList.add('fighting');
  $('#view').innerHTML = `<div class="battle ${S.rev && !hid && !trial && !mat && !tower && !swarm ? 'revfoe' : ''}"><div id="field">${A.scene(info.ch.id)}<div id="actors"></div>
    <div class="hud"><span><span id="winfo"></span><span id="limit"></span></span>
      <span class="row">${me.noDoodle ? '' : '<span class="inkbar" id="ink"></span>'}${me.heroMax ? `<button class="btn red small herobtn" id="hero">書き換え${me.heroUse}</button>` : ''}<button class="btn blue small" id="spd">×${S.speed}</button><button class="btn pri small" id="skip">スキップ</button><button class="btn small" id="quit">撤退</button></span></div>
    <div id="combo"></div><div class="hint">タップで後押し・下の札を長押しで必殺をためる</div></div>
    <div class="party">${allies.map(u => `<div class="pc r${D.charById(u.id).rarity}${u.boost ? ' boost' : ''}" data-pc="${u.slot}" style="--a:${attrColor(u.id)}"><div class="pic">${A.char(u.id, u.stage, u.br)}</div>${S.chars[u.id] && S.chars[u.id].lb > 0 ? `<span class="lbmark">+${S.chars[u.id].lb}</span>` : ''}<span class="nm">${D.charById(u.id).name}</span><div class="bar"><i style="width:100%"></i></div><div class="bar g"><i style="width:0"></i></div></div>`).join('')}</div></div>`;
  const field = $('#field'); field.classList.toggle('mirror', !!battle.mirror);
  const els = new Map();
  const W = field.clientWidth, H = field.clientHeight;
  const setRate = () => { FX.rate = [0.8, 1.8, 3][S.speed - 1] || 1; FX.lite = !!S.lite; };
  setRate();
  // 戦闘が終わったり撤退したりしたら、予約した演出は実行しない
  const later = (fn, ms) => setTimeout(() => { if (battle === me && resultShown !== me) fn(); }, ms);
  const center = d => { const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const place = (u) => {
    const tier = FX.tierOf(u);
    const d = document.createElement('div'); d.className = 'unit' + (u.side ? ' foeu enter' : ` t${tier}`) + (u.boss ? ' bossu' : '') + (u.veil ? ' veiled' : '') + (u.shu ? ' shuu' : '');
    let x, y, size = 84;
    if (u.side === 0) { size = 80 + Math.min(2, u.stage) * 9; x = (u.slot < 2 ? W * .27 : W * .03) - (size - 84) / 2; y = (u.slot < 2 ? H * (.47 + u.slot * .23) : H * (.33 + (u.slot - 2) * .21)) - (size - 84); }
    else if (u.boss) { size = Math.min(180, W * .45); x = W - size - 10; y = H * .43; }
    else { const col = u.slot % 2; x = col ? W - 76 : W - 146; y = H * (.34 + Math.floor(u.slot / 2) * .19 + col * .07); size = 76; }
    d.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;z-index:${Math.round(y / 40)};--a:${D.ATTRS[u.attr].color}`;
    d.innerHTML = `<div class="aura"></div><div class="pic"><div class="bob" style="width:100%;height:100%;animation-delay:-${Math.random()}s">${u.side ? A.enemy(u) : A.char(u.id, u.stage, u.br)}</div></div>${u.side ? '<div class="bar"><i style="width:100%"></i></div>' : ''}`;
    $('#actors').appendChild(d); const pc = u.side ? null : $(`[data-pc="${u.slot}"]`);
    els.set(u, { d, pic: $('.pic', d), pc, hp: $('.bar i', pc || d), g: pc ? $('.bar.g i', pc) : null, pend: 0, tier });
  };
  battle.units.forEach(place);
  const fitHud = () => { const h = document.querySelector('.hud'); if (h) document.body.style.setProperty('--hud', h.offsetHeight + 'px'); };
  const placeFoes = () => { els.forEach((v, u) => { if (u.side) { v.d.remove(); els.delete(u); } }); me.enemies.forEach(place); $('#winfo').innerHTML = `<span class="wl">${esc(hid ? info.label : mat ? (String(mat).startsWith('ss:') ? K.seasonBossName() : String(mat).startsWith('ds:') ? D.DESCENTS[K.dsIdx(mat)].name + (K.dsTier(mat) ? '〈' + K.DT[K.dsTier(mat)].name + '〉' : '') : String(mat).startsWith('ev:') ? K.evNow(Date.now()).name : String(mat).startsWith('fs:') ? K.fesBossName() : String(mat).startsWith('xt:') ? D.XTREME[+mat.slice(3)].name : String(mat).startsWith('wd:') ? D.ATTRS[mat.slice(3)].name + 'の頁' : String(mat).startsWith('bn:') ? '控えの頁〈' + K.BN[+mat.slice(3) - 1].name + '〉' : String(mat).startsWith('mr:') ? '鏡写しの頁〈' + K.MR[+mat.slice(3) - 1].name + '〉' : K.MAT[mat]) : info.label)}</span>${hid ? '' : `<span class="wn">${me.wave}/${me.waves}波</span>`}`; fitHud(); };
  placeFoes(); syncBgm();
  const say = (t, cls = '') => { const d = document.createElement('div'); d.className = 'banner ' + cls; d.textContent = t; field.appendChild(d); setTimeout(() => d.remove(), 1000); };
  // 開幕：頁がめくれて戦場が現れる
  const wipe = document.createElement('div'); wipe.className = 'pagewipe'; field.appendChild(wipe); setTimeout(() => wipe.remove(), 700); SFX.page();
  if (me.mirror) setTimeout(() => { if (battle === me) mirrorIn(); }, 300);
  if (hid || (info.boss && me.waves === 1)) setTimeout(() => { if (battle === me) { bossIn(); if (me.special) dread(); else SFX.warning(); } }, 300);
  const bonds = K.partyMods(S).list;
  if (bonds.length) setTimeout(() => { if (battle === me) say('絆：' + bonds.slice(0, 3).join('・'), 'bond'); }, battle.rw.length ? 1100 : 300);
  if (tower) setTimeout(() => { if (battle === me) say(`第${tower}階　${me.cond.name}`, 'warn'); }, 650);
  if (battle.rw.length) say('改稿：' + battle.rw.map(id => { const r = D.REWRITES.find(x => x.id === id); return r.from + '→' + r.to; }).join('　'));
  const shake = (px, ms) => { if (!S.lite) field.animate([{ translate: '0 0' }, { translate: `${-px}px ${px / 2}px` }, { translate: `${px}px ${-px / 2}px` }, { translate: `${-px / 2}px 0` }, { translate: '0 0' }], { duration: ms }); };
  // 体の動き。近接は相手の目の前まで踏み込む。遠距離はためて撃つ
  const motion = (a, t, melee, ms) => {
    const dir = a.u.side ? -1 : 1, from = center(a.d), to = center(t.d);
    a.d.classList.add('acting');
    const frames = melee
      ? [{ transform: 'none' }, { transform: `translate(${-14 * dir}px,4px) scale(.94,1.05)`, offset: .15 }, { transform: `translate(${to.x - from.x - 46 * dir}px,${to.y - from.y}px) scale(1.18) rotate(${9 * dir}deg)`, offset: .5 }, { transform: `translate(${to.x - from.x - 30 * dir}px,${to.y - from.y}px) scale(1.12)`, offset: .68 }, { transform: 'none' }]
      : [{ transform: 'none' }, { transform: `translate(${-12 * dir}px,0) scale(.94,1.06)`, offset: .3 }, { transform: `translate(${18 * dir}px,-6px) scale(1.12,.94)`, offset: .55 }, { transform: 'none' }];
    a.pic.animate(frames, { duration: ms, easing: 'ease-out' }).onfinish = () => a.d.classList.remove('acting');
  };
  let combo = 0, comboTimer = 0;
  // hp：画面に見せる体力。届いていない攻撃がある間は、その一撃ぶんだけ進める（先に倒れて必殺が空振りに見えないように）
  const refresh = (u, v, hp = u.hp) => {
    v.hp.style.width = Math.max(0, hp / u.max * 100) + '%';
    const dead = hp <= 0;
    if (dead && u.side && !v.d.classList.contains('dead')) { const p = center(v.d); FX.shatter(p.x, p.y, u.boss); if (u.boss) shake(14, 600); }
    v.d.classList.toggle('dead', dead);
    if (v.pc) v.pc.classList.toggle('dead', dead);
  };
  // 命中の瞬間：数字、のけぞり、体力の反映
  const impact = (e, v) => {
    v.pend--;
    if (!v.d.isConnected) return;
    const u = e.to, p = center(v.d), big = e.ult || e.crit, dir = u.side ? 1 : -1;
    v.pic.classList.add('flash'); setTimeout(() => v.pic.classList.remove('flash'), 90);
    if (!v.d.classList.contains('acting')) v.pic.animate([{ transform: 'none' }, { transform: `translate(${dir * (big ? 22 : 9)}px,${big ? -8 : 0}px) rotate(${dir * (big ? 12 : 4)}deg)` }, { transform: 'none' }], { duration: big ? 280 : 160 });
    popTop(p.x + Math.random() * 34 - 17, p.y - 34 + Math.random() * 22, f(e.v), e.from.side ? 'bad' : e.ult ? 'ult' : e.crit ? 'crit' : '');
    if (e.capped && u.boss && !v.dignity) { v.dignity = true; popTop(p.x, p.y - 70, 'びくともしない！', 'weak'); FX.ring(p.x, p.y, '#ffffff', 90, { width: 6, life: 400 }); setTimeout(() => { v.dignity = false; }, 2500); }
    if (!e.from.side) {
      if (e.aff > 1.2) popTop(p.x, p.y - 58, '弱点！', 'weak'); else if (e.aff < 1) popTop(p.x, p.y - 56, 'いまひとつ', 'resist');
      if (u.taken < 1 && !e.ult) FX.spark(p.x, p.y, { c: ['#cfd8e6', '#ffffff', '#8f9bb0'], bit: 'shard', g: 500 }, 4, { speed: 200, size: 6 });
      combo++; const c = $('#combo'); if (c && combo > 4) { c.innerHTML = `<b>${combo}</b> HIT`; c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); }
      clearTimeout(comboTimer); comboTimer = setTimeout(() => { combo = 0; if (c) c.innerHTML = ''; }, 1700);
    }
    // 覆い：通常攻撃は膜に弾かれ、必殺は突き破る
    if (u.veil && !e.from.side) {
      FX.ring(p.x, p.y, e.ult ? '#ffffff' : '#9fe8ff', e.ult ? 90 : 46, { width: e.ult ? 14 : 6 });
      if (e.ult) { FX.spark(p.x, p.y, VEIL, 16, { speed: 340, size: 9 }); if (!v.pierced) { v.pierced = true; popTop(p.x, p.y - 74, '覆いを貫いた！', 'weak'); } v.d.classList.remove('veiled'); setTimeout(() => v.d.classList.add('veiled'), 500); }
      else if (!v.blocked) { v.blocked = true; popTop(p.x, p.y - 74, '覆いが防ぐ', 'resist'); SFX.hit('shield', 1); }
    }
    // 朱入れした仲間の攻撃は、朱と金の火花が重なる
    if (e.from.shu && !S.lite) FX.spark(p.x, p.y, SHU, e.ult ? 22 : 7, { speed: e.ult ? 420 : 240, size: e.ult ? 11 : 8, bit: 'star' });
    if (e.crit && !e.from.side) shake(7, 260); else if (u.boss && e.from.side === 0 && e.ult) shake(9, 320);
    // 届く順が前後しても、体力が戻って見えないようにする
    v.low = v.pend ? Math.min(v.low === undefined ? Infinity : v.low, e.hp) : undefined;
    refresh(u, v, v.pend ? v.low : u.hp);
  };
  // ---- 必殺のカットイン ----
  const cutShown = new Set();
  // 友情スキル：仲間の立ち絵が横から一瞬すべり込み、スキル名が出る（立て続けのときは間引く）
  let skAt = 0;
  const skillBanner = (u, name) => {
    const now = performance.now(); if (now - skAt < 700 || !field.isConnected) return; skAt = now;
    const v = els.get(u), th = D.ATTRS[u.attr].color, d = document.createElement('div'); d.className = 'skban' + (u.shu ? ' shu' : '') + (S.lite ? ' mini' : ''); d.style.setProperty('--a', th);
    d.innerHTML = `<div class="art">${A.char(u.id, u.stage, u.br)}</div><div class="txt"><small>添え書き</small><b>${name}</b></div>`;
    field.appendChild(d); setTimeout(() => d.remove(), FX.dur(1300)); SFX.skill();
    if (!S.lite && v && v.d.isConnected) { const p = center(v.d); FX.ring(p.x, p.y, th, 70, { width: 6, life: 420 }); FX.spark(p.x, p.y, FX.THEME[u.attr], 8, { speed: 170, size: 7, life: 600, bit: 'star' }); }
  };
  const cutin = (u, name, tier, full) => {
    const d = document.createElement('div'); d.className = `cutin t${tier} ${full ? 'full' : 'mini'}`; d.style.setProperty('--a', D.ATTRS[u.attr].color);
    const ms = FX.dur(full ? 760 + tier * 140 : 620);
    d.style.setProperty('--ms', ms + 'ms');
    if (u.shu) d.classList.add('shucut');
    d.innerHTML = `<div class="band"></div><div class="art">${A.char(u.id, u.stage, u.br)}</div><div class="txt"><small>${u.shu ? '朱入れ　' : ''}${u.name}　${FX.STYLES[D.styleOf(u.id, u.stage, u.br)].name}</small><b>${name}</b></div>`;
    field.appendChild(d); setTimeout(() => d.remove(), ms + 60);
    SFX.cutin(full ? tier : 0);
    if (full) { const r = field.getBoundingClientRect(); FX.speedlines('#fff', { life: ms, x: r.left + r.width * .3, y: r.top + r.height * .4 }); if (tier >= 2) FX.spark(r.left + r.width * .3, r.top + r.height * .45, FX.THEME[u.attr], 30, { speed: 420, size: 10, life: ms }); }
    return ms;
  };
  // 朱入れの必殺の前ぶれ：足元の陣と光の柱
  const shuBurst = a => {
    const p = center(a.d); SFX.gather(3);
    FX.sigil(p.x, p.y + 34, SHU, 66, { life: 900 }); FX.pillar(p.x, p.y + 40, SHU, { w: 56, h: 300, life: 700 }); FX.ring(p.x, p.y, '#ff6a3a', 120, { width: 12 });
  };
  // 開幕の頁めくり（ボス戦は登場の演出）が終わるまで戦いを始めない
  let hold = performance.now() + (me.mirror ? 300 + FX.dur(1900) : hid || (info.boss && me.waves === 1) ? 300 + FX.dur(me.special ? 2600 : 1400) : FX.dur(650)), lastImpact = 0, moving = 0;
  // 次の敵へ走る：仲間が駆け、背景が流れる
  const march = ms => {
    field.style.setProperty('--ms', ms + 'ms');
    field.classList.remove('march'); void field.offsetWidth; field.classList.add('march'); SFX.march();
    setTimeout(() => field.classList.remove('march'), ms + 80);
    if (!S.lite) { const r = field.getBoundingClientRect(); FX.speedlines('#fff', { x: r.right, y: r.top + r.height * .55, life: ms }); }
  };
  // 鏡写しの頁の登場：鏡が割れるように光り、「写し」が並ぶ
  const mirrorIn = () => {
    const d = document.createElement('div'); d.className = 'bossin mirrorin'; const ms = FX.dur(1900); d.style.setProperty('--ms', ms + 'ms');
    d.innerHTML = `<div class="art">${me.enemies.slice(0, 5).map(e => A.enemy(e)).join('')}</div><div class="txt"><small>鏡写しの頁〈${K.MR[me.mirror - 1].name}〉</small><b>もうひとりの あなたたち</b></div>`;
    field.appendChild(d); setTimeout(() => d.remove(), ms + 60);
    SFX.warning(); FX.flash('#9ad7ff', { alpha: .5, life: 600 });
    if (!S.lite) { const r = field.getBoundingClientRect(); [0, 1].forEach(i => FX.ring(r.left + r.width / 2, r.top + r.height * .45, '#cfeaff', 120 + i * 100, { width: 8, delay: FX.dur(200 + i * 260), life: 800 })); }
  };
  // ボスの登場：名前の帯と大きな姿
  const bossIn = () => {
    const e = me.enemies[0]; if (!e) return;
    const sp = me.special, d = document.createElement('div'); d.className = 'bossin' + (sp ? ' grand' : ''); const ms = FX.dur(sp ? 2600 : 1400); d.style.setProperty('--ms', ms + 'ms');
    d.innerHTML = `<div class="art">${A.enemy(e)}</div><div class="txt"><small>${sp ? sp.title : '強敵出現'}</small><b>${e.name}</b></div>`;
    field.appendChild(d); setTimeout(() => d.remove(), ms + 60);
  };
  // 特別なボスの登場：地鳴り、赤い光、揺れ
  const dread = () => {
    SFX.dread();
    const r = field.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .45;
    FX.flash('#d0213f', { alpha: .55, life: 700 });
    if (!S.lite) { FX.rays(x, y, '#ff2a4a', { n: 16, r: 480, life: FX.dur(2400) }); [0, 1, 2].forEach(i => FX.ring(x, y, '#ffd34d', 160 + i * 90, { width: 10, delay: FX.dur(250 + i * 280), life: 800 })); }
    [200, 900, 1700].forEach(t => later(() => shake(14, 450), FX.dur(t)));
  };
  // 大技：画面が暗くなり、名前が出て、全員に降りかかる
  const signature = (e, begin) => {
    const a = els.get(e.from); if (!a) return begin;
    const show = begin + FX.dur(150), ms = FX.dur(1900);
    later(() => {
      const d = document.createElement('div'); d.className = 'sigcut'; d.style.setProperty('--ms', ms + 'ms');
      d.innerHTML = `<div class="dim"></div><div class="txt"><small>${e.from.name}の大技</small><b>${e.name}</b></div>`;
      field.appendChild(d); setTimeout(() => d.remove(), ms + 60);
      SFX.dread(); if (me.special.year) SFX.yearSig();
      a.pic.animate([{ transform: 'none' }, { transform: 'scale(1.28) translateY(-18px)', offset: .5 }, { transform: 'scale(1.34) translateY(-18px)', offset: .75 }, { transform: 'none' }], { duration: ms });
      const hit = SIG.play(me.special.fx, { from: center(a.d), rect: field.getBoundingClientRect(), targets: [...els].filter(([x, v]) => !x.side && !v.d.classList.contains('dead')).map(([, v]) => center(v.d)) });
      later(() => { shake(18, 700); FX.flash('#ff2a4a', { alpha: .4, life: 420 }); SFX.shatter(true); }, hit);
    }, show);
    return show + FX.dur(1200);
  };
  const schedule = (ms, fn) => { lastImpact = Math.max(lastImpact, performance.now() + ms); later(fn, ms); };
  const handle = ev => {
    let ult = null; // 直前の必殺。続く命中はその演出に合わせる
    let queue = 0; // 同時に出た必殺は、重ならないよう順番に見せる
    let sigAt = 0, sigK = 0;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      if (e.type === 'ult') {
        const u = e.from, a = els.get(u); if (!a) continue;
        const full = !cutShown.has(u.id) && !S.lite; cutShown.add(u.id);
        const begin = queue, wait = FX.dur(full ? 760 + a.tier * 140 : 620), start0 = begin + (full ? wait * .82 : FX.dur(120));
        const uname = e.charge > 0.2 ? `ため撃ち！ ${e.name}` : e.name;
        if (begin) later(() => cutin(u, uname, a.tier, full), begin); else cutin(u, uname, a.tier, full);
        if (e.charge > 0.2) schedule(start0 + FX.ultHit(), () => { FX.flash('#ffe27a', { alpha: .35 * e.charge, life: 420 }); shake(8 + 12 * e.charge, 480); });
        const start = begin + (full ? wait * .82 : FX.dur(120));
        queue = start + FX.ultHit() + FX.dur(220);
        if (u.shu) { later(() => shuBurst(a), begin); schedule(start0 + FX.ultHit(), () => { const r = field.getBoundingClientRect(); FX.flash('#ff4a2f', { alpha: .3, life: 380 }); if (!S.lite) FX.rays(r.left + r.width * .65, r.top + r.height * .5, '#ffd34d', { n: 14, r: 300, life: FX.dur(900) }); shake(14, 500); }); }
        // 必殺が当たるまで戦いを進めない（先に通常攻撃で敵がいなくならないように）
        hold = Math.max(hold, performance.now() + queue);
        const hits = []; for (let j = i + 1; j < ev.length && ev[j].type !== 'ult'; j++) if (ev[j].type === 'hit' && ev[j].from === u) hits.push(ev[j].to);
        schedule(start, () => {
          const fr = field.getBoundingClientRect();
          a.pic.animate([{ transform: 'none' }, { transform: 'translateY(-30px) scale(1.3)', offset: .35 }, { transform: 'translateY(-30px) scale(1.3)', offset: .7 }, { transform: 'none' }], { duration: FX.dur(700) });
          const foes = hits.map(t => els.get(t)).filter(Boolean).map(v => center(v.d));
          FX.ultFx({ st: D.styleOf(u.id, u.stage, u.br), th: FX.THEME[u.attr], type: u.ult, tier: a.tier, race: u.race, caster: center(a.d), targets: foes,
            allies: [...els].filter(([x]) => !x.side && x.hp > 0).map(([, v]) => center(v.d)), field: { x: fr.left + fr.width * .6, y: fr.top + fr.height * .55 } });
        });
        ult = { from: u, at: start + FX.ultHit(), k: 0 };
        schedule(ult.at, () => shake(6 + a.tier * 4, 300 + a.tier * 80));
      } else if (e.type === 'hero') {
        const r = field.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .5;
        SFX.warp(); SFX.cutin(2); FX.flash('#ffffff', { alpha: .6, life: 420 });
        FX.ring(cx, cy, '#cfe3ff', Math.max(r.width, r.height) * .8, { width: 18, life: 800 }); FX.ring(cx, cy, '#ffe27a', 220, { width: 10, life: 600 });
        FX.speedlines('#fff', { x: cx, y: cy, life: 700 }); FX.spark(cx, cy, FX.THEME.kin, 40, { speed: 460, size: 10, life: 900, bit: 'star', grav: 0 }); shake(7, 320);
        popTop(cx, cy - 40, '書き換え！　時が止まる', 'crit');
        els.forEach((v, x) => { if (x.side) { v.d.classList.add('frozen'); setTimeout(() => v.d.classList.remove('frozen'), 1600); } });
      } else if (e.type === 'skill') {
        schedule(Math.max(queue, lastImpact - performance.now()) + FX.dur(60), () => skillBanner(e.unit, e.name));
      } else if (e.type === 'trait') {
        schedule(Math.max(queue, lastImpact - performance.now()) + FX.dur(80), () => {
          const v = els.get(e.unit); if (!v || !v.d.isConnected) return;
          const now = performance.now(); if (v.traitAt && now - v.traitAt < 900 && !e.big) return; v.traitAt = now;
          const p = center(v.d); popTop(p.x, p.y - 56, e.text, e.big ? 'crit' : 'weak');
          FX.spark(p.x, p.y, FX.THEME[e.unit.attr] || SHU, e.big ? 22 : 8, { speed: e.big ? 300 : 180, size: 8, life: 700, bit: 'star' });
          if (e.big) { SFX.heal(); FX.ring(p.x, p.y, '#ffe14d', 120, { width: 10 }); v.d.classList.remove('hp0'); } else SFX.charge();
        });
      } else if (e.type === 'rage') {
        schedule(Math.max(queue, lastImpact - performance.now()) + FX.dur(60), () => {
          const v = els.get(e.from); if (!v || !v.d.isConnected) return;
          v.d.classList.add('raged'); const p = center(v.d);
          popTop(p.x, p.y - 70, '怒った！', 'bad'); SFX.warning(); shake(8, 360);
          FX.ring(p.x, p.y, '#ff2a2a', 110, { width: 12 }); FX.spark(p.x, p.y + 20, RAGE, 18, { speed: 220, size: 10, life: 800, grav: -220 });
        });
      } else if (e.type === 'sig') {
        sigAt = signature(e, queue); sigK = 0; queue = sigAt + FX.dur(500);
        hold = Math.max(hold, performance.now() + queue);
      } else if (e.type === 'hit') {
        const a = els.get(e.from), t = els.get(e.to); if (!t) continue;
        t.pend++;
        if (e.sig) { schedule(sigAt + (sigK++) * FX.dur(45), () => impact(e, t)); continue; }
        if (e.doodle) { schedule(FX.dur(280), () => impact(e, t)); continue; }
        if (e.sk) { schedule(FX.dur(520), () => impact(e, t)); continue; }
        if (e.link && e.ult) { schedule((ult ? ult.at : 0) + FX.dur(300) * Math.min(e.link, 6) + FX.dur(120), () => impact(e, t)); continue; }
        if (e.link && a) {
          const T0 = (ult ? ult.at : 0) + FX.dur(300) * Math.min(e.link, 6); hold = Math.max(hold, performance.now() + T0 + FX.dur(500)); a.u = e.from;
          schedule(T0, () => {
            const pa = els.get(e.prev), p = pa && center(pa.d), q = center(a.d), th = FX.THEME[e.from.attr];
            if (p) FX.line(p.x, p.y, q.x, q.y, th, { width: e.w > 1 ? 14 : 9, life: 460 });
            FX.ring(q.x, q.y, e.w > 1 ? '#ffd34d' : '#fff2b0', 70, { width: 6, life: 380 }); popTop(q.x, q.y - 44, `連筆 ×${e.link}`, 'crit'); SFX.link(e.link);
            const st = D.styleOf(e.from.id, e.from.stage, e.from.br), melee = FX.STYLES[st].move === 'melee';
            motion(a, t, melee, FX.dur(melee ? 340 : 260));
            const at = FX.attack(st, q, center(t.d), th, a.tier, e.crit); schedule(at, () => impact(e, t));
          });
          continue;
        }
        if (e.ult && ult) { schedule(ult.at + (ult.k++) * FX.dur(55), () => impact(e, t)); continue; }
        if (!a) { impact(e, t); continue; }
        a.u = e.from;
        let at;
        if (e.from.side === 0) {
          const st = D.styleOf(e.from.id, e.from.stage, e.from.br), melee = FX.STYLES[st].move === 'melee';
          motion(a, t, melee, FX.dur(melee ? 340 : 260));
          at = FX.attack(st, center(a.d), center(t.d), FX.THEME[e.from.attr], a.tier, e.crit);
        } else {
          motion(a, t, true, FX.dur(300));
          at = FX.foeAttack(center(a.d), center(t.d), e.from.attr, e.from.boss);
          if (e.from.boss) later(() => shake(6, 220), at);
        }
        schedule(at, () => impact(e, t));
      } else if (e.type === 'linkEnd') {
        schedule((ult ? ult.at : 0) + FX.dur(300) * (e.n + 1), () => {
          const r = field.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .4;
          SFX.linkEnd(e.n); FX.flash('#ffe27a', { alpha: .32, life: 420 }); if (!S.lite) FX.rays(x, y, '#ffd34d', { n: 14, r: 420, life: FX.dur(1200) });
          FX.ring(x, y, '#fff2b0', 200, { width: 10, life: 700 }); popTop(x, y, `連筆 ×${e.n}　大団円！`, 'crit'); shake(8, 300);
        });
      } else if (e.type === 'doodle') {
        const th = FX.THEME.kin, foes = [...els].filter(([x, v]) => x.side && !v.d.classList.contains('dead')).map(([, v]) => center(v.d)), mates = [...els].filter(([x]) => !x.side && x.hp > 0).map(([, v]) => center(v.d));
        const nx = ev.slice(i + 1).find(z => z.type === 'hit'), tg = nx && els.get(nx.to), tc = tg && center(tg.d), r = field.getBoundingClientRect();
        SFX.doodle(e.kind); FX.flash('#ffffff', { alpha: .22, life: 260 });
        if (e.kind === 'line') foes.forEach((c, k) => FX.slash(c.x, c.y, th, 0, 300, { width: 18, life: 460, delay: k * 40 }));
        if (e.kind === 'tate' && tc) { FX.slash(tc.x, tc.y, th, Math.PI / 2, 380, { width: 24, life: 560 }); FX.ring(tc.x, tc.y, '#fff2b0', 120, { width: 8, life: 480, delay: 160 }); shake(7, 260); }
        if (e.kind === 'en') { mates.forEach(c => { FX.healFx(c.x, c.y, 2); FX.ring(c.x, c.y, '#ffe27a', 80, { width: 6, life: 520 }); }); }
        popTop(r.left + r.width / 2, r.top + r.height * .32, `${K.DOODLES[e.kind][0]}！`, 'crit');
      } else if (e.type === 'heal') {
        const t = els.get(e.to); if (!t || e.v <= 1) continue;
        const delay = e.sk ? FX.dur(520) : ult && !e.from ? ult.at : FX.dur(120);
        const a = e.from && els.get(e.from);
        if (a) { a.u = e.from; motion(a, t, false, FX.dur(260)); const p = center(a.d), q = center(t.d); FX.shot(p.x, p.y, q.x, q.y, { c: ['#3ee686', '#b6ffcb', '#fff'], bit: 'cross' }, { bit: 'cross', size: 9, arc: 50, spin: 6, life: 220 }); }
        schedule(delay + (a ? FX.dur(100) : 0), () => { const p = center(t.d); FX.healFx(p.x, p.y, a ? a.tier : 1); popTop(p.x, p.y - 30, '+' + f(e.v), 'heal'); if (!t.pend) refresh(e.to, t); });
      } else if (e.type === 'wave') {
        const boss = info.boss && me.wave === me.waves, wait = FX.dur(boss ? (me.special ? 2700 : 1500) : 800), after = Math.max(FX.dur(450), lastImpact - performance.now() + FX.dur(250));
        hold = Math.max(hold, performance.now() + after + wait);
        moving = performance.now() + after + wait;
        later(() => march(after + wait > 0 ? wait : 0), Math.max(0, after - FX.dur(200)));
        later(() => {
          placeFoes(); say(boss ? '強敵出現：' + info.ch.boss[0] : `第${me.wave}波`, boss ? 'warn' : '');
          if (boss) { if (me.special) dread(); else SFX.warning(); syncBgm(); } else SFX.wave();
          if (boss) bossIn();
          if (boss) { FX.flash('#d0213f', { alpha: .45, life: 600 }); const r = field.getBoundingClientRect(); FX.speedlines('#ff5a6e', { x: r.left + r.width * .75, y: r.top + r.height * .6, life: 1000 }); shake(10, 600); }
        }, after);
      }
    }
  };
  // ため撃ち：札を押している間は必殺をためる
  $('#view').querySelectorAll('.battle .pc').forEach(pc => {
    const slot = +pc.dataset.pc;
    const off = () => { if (!pc.classList.contains('holding')) return; K.hold(me, slot, false); pc.classList.remove('holding', 'charged'); pc.style.removeProperty('--chg'); };
    pc.addEventListener('pointerdown', e => { if (me.over) return; const u = K.hold(me, slot, true); if (!u || u.hp <= 0) return; pc.classList.add('holding'); try { pc.setPointerCapture(e.pointerId); } catch (x) {} SFX.charge(); });
    pc.addEventListener('pointerup', off); pc.addEventListener('pointercancel', off);
  });
  const charging = (u, v) => {
    if (!v.pc || !v.pc.classList.contains('holding')) return;
    const full = u.charge >= 1;
    v.pc.style.setProperty('--chg', Math.round((u.charge || 0) * 100) + '%');
    if (full && !v.pc.classList.contains('charged')) { v.pc.classList.add('charged'); SFX.gather(2); }
    if (u.charge > 0 && !S.lite) { const p = center(v.d); FX.spark(p.x, p.y + 20, FX.THEME[u.attr], full ? 5 : 2, { speed: 90, size: 8, life: 600, grav: -200 }); }
  };
  const paint = () => els.forEach((v, u) => {
    charging(u, v);
    if (!v.pend) refresh(u, v);
    if (v.g) v.g.style.width = u.gauge + '%';
    if (v.pc) v.pc.classList.toggle('full', u.gauge >= 90 && u.hp > 0);
  });
  // 進化した仲間は、立っているだけで粒をまとう
  let beat = 0;
  const idle = () => els.forEach((v, u) => {
    if (u.shu && u.hp > 0 && !S.lite) { const p = center(v.d); FX.spark(p.x + Math.random() * 56 - 28, p.y + 30, SHU, 2, { speed: 50, size: 7, life: 1100, grav: -140 }); }
    if (!u.side && u.hp > 0 && v.tier >= 2 && Math.random() < .5 && !S.lite) { const p = center(v.d); FX.spark(p.x + Math.random() * 50 - 25, p.y + 28, FX.THEME[u.attr], v.tier - 1, { speed: 40, size: 6, life: 900, grav: -90 }); }
  });
  let ended = false;
  const tick = () => {
    if (!battle || document.hidden || GUIDE.paused()) return;
    if (battle.over) {
      if (!ended && performance.now() > lastImpact) { ended = true; paint(); later(result, FX.dur(700)); }
      return;
    }
    if (++beat % 6 === 0) idle();
    if (performance.now() < hold) return;
    // 等倍は少しゆっくり。×2・×3 はそのぶん速い
    const dt = [0.064, 0.072, 0.08][S.speed - 1] || 0.064;
    for (let i = 0; i < S.speed && !battle.over && performance.now() >= hold; i++) handle(K.step(battle, dt));
    paint(); inkPaint();
    const left = Math.max(0, Math.ceil((battle.limit || 90) - battle.t)); $('#limit').textContent = left <= 30 ? `残り${left}秒` : '';
  };
  timer = setInterval(tick, 80);
  field.addEventListener('pointerdown', e => { if (e.target.closest('button') || !battle || battle.over || performance.now() < moving) return; if (!K.tapBattle(battle)) return; SFX.charge(); FX.spark(e.clientX, e.clientY, FX.THEME.kin, 9, { speed: 190, size: 8, bit: 'star', grav: 0 }); FX.ring(e.clientX, e.clientY, '#ffe27a', 34); paint(); });
  // 余白の落書き：なぞって技を出す（墨を1つ使う）
  field.insertAdjacentHTML('beforeend', '<svg class="ddsvg"><polyline points=""/></svg>');
  const poly = field.querySelector('.ddsvg polyline'); let stroke = null, fadeT = 0;
  const inkPaint = () => { const ik = $('#ink'); if (!ik) return; const v = K.inkOf(battle); ik.innerHTML = '墨' + [0, 1, 2].map(k => `<i class="${v >= k + 1 ? 'on' : v > k ? 'part' : ''}" ${v > k && v < k + 1 ? `style="--p:${Math.round((v - k) * 100)}%"` : ''}></i>`).join(''); };
  const fp = ev => { const r = field.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  field.addEventListener('pointerdown', ev => { if (ev.target.closest('button') || !battle || battle.over) return; clearTimeout(fadeT); poly.classList.remove('fade'); stroke = { pts: [fp(ev)] }; poly.setAttribute('points', stroke.pts[0].join(',')); try { field.setPointerCapture(ev.pointerId); } catch (x) { } });
  field.addEventListener('pointermove', ev => { if (!stroke) return; const p = fp(ev), l = stroke.pts[stroke.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 5) return; stroke.pts.push(p); poly.setAttribute('points', stroke.pts.map(q => q.join(',')).join(' ')); });
  const endStroke = () => {
    if (!stroke) return; const pts = stroke.pts; stroke = null; poly.classList.add('fade'); fadeT = setTimeout(() => { poly.setAttribute('points', ''); poly.classList.remove('fade'); }, 600);
    const kind = K.doodleKind(pts); if (!kind || !battle || battle.over || performance.now() < moving) return;
    const e2 = K.doodle(battle, kind);
    if (!e2) { const r = field.getBoundingClientRect(); popTop(r.left + r.width / 2, r.top + r.height * .4, '墨がたりない', ''); return; }
    handle(e2); paint(); inkPaint();
  };
  field.addEventListener('pointerup', endStroke); field.addEventListener('pointercancel', endStroke);
  const hb = $('#hero'); if (hb) hb.onclick = () => {
    const ev = K.heroAct(battle); if (!ev) return; hb.textContent = '書き換え' + battle.heroUse; hb.disabled = !battle.heroUse; handle(ev); paint();
  };
  $('#spd').onclick = e => { S.speed = S.speed % 3 + 1; setRate(); e.target.textContent = '×' + S.speed; save(); };
  $('#skip').onclick = () => { if (battle.over) return; battle.units.forEach(u => u.hold = false); K.simulate(battle); FX.clear(); $('#pops').innerHTML = ''; result(); };
  // 押し間違いで戻らないよう、撤退は2回押し
  $('#quit').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { stopBattle(); render(); return; } b.dataset.sure = 1; b.textContent = '撤退する？'; b.classList.add('red'); setTimeout(() => { delete b.dataset.sure; b.textContent = '撤退'; b.classList.remove('red'); }, 2500); };
}
let resultShown = null;
function result() {
  const b = battle; if (!b || !b.over || resultShown === b) return;
  if (b.over === 1) { if (b._ou === 1) return; if (!b._ou) { const ou = K.outroFor(S, b, Date.now()); b._ou = ou ? 1 : 2; if (ou) { clearInterval(timer); story(ou.title, ou.lines, () => { b._ou = 2; result(); }, ou.bg); return; } } }
  resultShown = b;
  clearInterval(timer); $('#pops').innerHTML = '';
  const before = K.power(S), rankBefore = K.heroRank(S), rkBefore = K.rkInto(S);
  const got = K.finish(S, b); save(); drawTop();
  pendingGoal = got ? K.nextGoal(S, Date.now()) : null; setTimeout(() => { pendingGoal = null; }, 0);
  pendingRk = got && got.rkGain ? { before: rkBefore, gain: got.rkGain } : null; setTimeout(() => { pendingRk = null; }, 0);
  const close = () => { closeOverlay(); stopBattle(); stageSel = null; render(); };
  const rec = b.swarm ? K.swarmRecommend(b.swarm) : b.tower ? K.towerRecommend(b.tower) : b.material ? (String(b.material).startsWith('ss:') ? K.ssRecommend(b) : String(b.material).startsWith('ds:') ? K.dsRecommend(b) : String(b.material).startsWith('ev:') ? K.evRecommend(b) : String(b.material).startsWith('fs:') ? K.fsRecommend(b) : String(b.material).startsWith('xt:') ? K.xtRecommend(b) : String(b.material).startsWith('bn:') || String(b.material).startsWith('mr:') ? 0 : K.recommend(b.n)) : b.trial ? K.trialRecommend(b.trial.tier) : b.hidden ? K.hiddenRecommend(b.hidden) : K.recommendFor(S, b.n, b.diff || 0);
  const toTrial = () => { closeOverlay(); stopBattle(); trialSel = b.trial.id; render(); };
  const toMat = () => { closeOverlay(); stopBattle(); trialSel = String(b.material).startsWith('ss:') ? 'season' : String(b.material).startsWith('ds:') ? 'descent' : String(b.material).startsWith('ev:') ? 'event' : String(b.material).startsWith('fs:') ? 'fest' : String(b.material).startsWith('xt:') ? 'descent' : 'mat'; render(); };
  const toSwarm = () => { closeOverlay(); stopBattle(); trialSel = 'swarm'; render(); };
  const toTower = () => { closeOverlay(); stopBattle(); trialSel = 'tower'; render(); };
  if (!got) {
    SFX.lose(); BGM.duck(2.5);
    const o = overlay(`<div class="big">敗北…</div><p>${b.material && String(b.material).startsWith('bn:') ? '上限までのレベル・必殺・覚醒を育てた控えを編成してみよう。育てたぶんだけ強くなります。' : b.material && String(b.material).startsWith('mr:') ? '写しは、あなたの編成そのもの。前衛と後衛の並び、必殺をためる順番、添え書きを見直そう。弱い段から越えていくこともできます。' : '失うものはありません。育成、編成、改稿を見直そう。'}</p>${rec ? `<div class="card center">${powerLine(rec)}</div>` : ''}<div class="card center cause"><b>負けた理由のヒント</b><br>${esc(loseHint(rec))}</div><button class="btn pri" id="a">まとめて育成して再挑戦</button><button class="btn" id="b" data-g="back">編成にもどる</button>`);
    $('#a', o).onclick = () => { K.trainAll(S); save(); closeOverlay(); startBattle(b.n, b.hidden, b.trial, b.material, b.tower, b.swarm); drawTop(); };
    $('#b', o).onclick = () => { if (b.swarm) return toSwarm(); if (b.tower) return toTower(); if (b.trial) return toTrial(); if (b.material) return toMat(); closeOverlay(); stopBattle(); if (!b.hidden) stageSel = b.n; render(); };
    o.classList.add('lose'); inkFall(o);
    return;
  }
  if (b.swarm) {
    FX.rate = 1; FX.confetti(90); SFX.win(); BGM.duck(2);
    const o = overlay(`<div class="huge reveal">一掃！</div><div class="card center loot-in"><h2>${got.kills}体を倒した</h2><div class="big">${got.sec}秒</div>${got.record ? '<div class="firststamp">自己ベスト</div>' : ''}<div>${INK(got.ink)}　${PAPER(got.paper)}${got.shiori ? `　${SHIORI(got.shiori)}` : ''}</div></div>
      <button class="btn pri" id="a">もう一度</button><button class="btn" id="b">もどる</button>`, K.swarmInfoBg ? '' : undefined);
    $('#a', o).onclick = () => { closeOverlay(); startBattle(b.n, null, null, null, null, b.swarm); drawTop(); };
    $('#b', o).onclick = toSwarm; return;
  }
  if (b.tower) {
    FX.rate = 1; FX.confetti(got.title ? 150 : 60); SFX.win(); BGM.duck(2);
    const n = b.tower, o = overlay(`<div class="huge reveal">${n}階 踏破</div><div class="card center loot-in"><h2>手に入れたもの</h2>${INK(got.ink)}　${PAPER(got.paper)}　${SHIORI(got.shiori)}<div class="sub">最高記録 ${S.tower}階</div></div>
      <button class="btn pri" id="a">${n + 1}階へ</button><button class="btn" id="b">もどる</button>`, K.towerInfo(n).ch.id);
    const up = () => { closeOverlay(); startBattle(n + 1, null, null, null, n + 1); drawTop(); };
    $('#a', o).onclick = up; $('#b', o).onclick = toTower;
    // 10階ごとの節目は大きく知らせる（条件の替わり目と称号）
    if (n % 10 === 0) {
      SFX.epic(); FX.rays(innerWidth / 2, innerHeight * .4, '#ffd34d', { n: 20, r: 520, life: 2400, rainbow: !!got.title });
      SHOW.cards((got.title ? [{ kind: 'rank', kicker: '称号', title: got.title, sub: `果てなき書庫 ${n}階を踏破`, art: A.hero(HERO().g, K.heroRank(S)) }] : []).concat({ kind: 'unlock', kicker: '次の棚', title: K.towerCond(n + 1).name, sub: K.towerCond(n + 1).text, bg: K.towerInfo(n + 1).ch.id }));
    } else if (S.auto && !GUIDE.active()) {
      const btn = $('#a', o); let left = 5; btn.textContent = `${n + 1}階へ（${left}）`;
      const t = setInterval(() => { if (!btn.isConnected) return clearInterval(t); if (--left <= 0) { clearInterval(t); up(); } else btn.textContent = `${n + 1}階へ（${left}）`; }, 1000);
    }
    return;
  }
  if (b.material && b.material.startsWith('ss:')) {
    const T = K.ssTier(got.tier), sea = D.SEASONS.find(x => x.id === got.ss);
    FX.rate = 1; FX.confetti(got.first ? 110 : 60); SFX.win(); BGM.duck(2);
    const o = overlay(`<div class="huge reveal">勝利！</div><div class="card center loot-in"><h2>${sea.label}の限定ボス「${T.name}」</h2>${got.first ? '<div class="firststamp">初勝利</div>' : ''}
      <div class="big">${INK(got.ink)}　${PAPER(got.paper)}　${SHIORI(got.shiori)}</div><div class="big">季節の栞 +${got.pt}</div>${got.charmName ? `<div class="big">しおり飾り「${got.charmName}」×2</div>` : ''}${got.rec ? `<div class="sub">年の記録：${got.rec.n}回目　今回 ${got.rec.t}秒　最短 ${got.rec.best}秒${got.rec.t <= got.rec.best ? '（記録更新！）' : ''}</div>` : ''}</div>
      <button class="btn pri" id="a">もう一度挑む</button><button class="btn" id="b">もどる</button>`);
    $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material && b.material.startsWith('ds:')) {
    const e = D.DESCENTS[got.idx], c = got.charm ? K.charm(got.charm) : null, left = K.dsLeft(S, Date.now());
    FX.rate = 1; FX.confetti(got.first ? 160 : 70); SFX.win(); BGM.duck(2); if (got.first) SFX.epic();
    const o = overlay(`<div class="huge reveal">降臨を退けた！</div><div class="card center loot-in"><h2>${e.no}「${e.name}」${got.tier ? '〈' + K.DT[got.tier].name + '〉' : ''}</h2>${got.first ? '<div class="firststamp">初撃破</div>' : got.paid ? '<div class="sub">再戦の報酬（今日あと' + left + '回）</div>' : '<div class="sub">今日の報酬は受け取り済みです</div>'}
      ${got.paid ? `<div class="big">${INK(got.ink)}　${PAPER(got.paper)}　${SHIORI(got.shiori)}</div>${c ? `<div class="charm-big">${charmIcon(c, got.lvAfter)}</div><b>${c.name}</b> ×${got.copies}${got.lvAfter > got.lvBefore ? `<br><b class="lvup">Lv${got.lvAfter}になった！</b>` : ''}` : ''}${got.sumi ? `<div>${SUMI(got.sumi)}</div>` : ''}` : ''}${got.emb ? `<div class="big" style="margin-top:8px">刻印「${D.EMBLEMS.find(x => x.id === got.emb.id).name}」Lv${got.emb.rank}</div>` : ''}${got.title ? `<div>称号「<b class="ttl">${got.title}</b>」</div>` : ''}${got.gold ? `<div class="charm-big">${charmIcon(K.charm(got.gold.id), got.gold.lv)}</div><b>${K.charm(got.gold.id).name}</b> ×${got.gold.n}` : ''}${got.avatar ? `<div class="charm-big">${A.char(got.avatar.id, 0, 0)}</div><b>${D.charById(got.avatar.id).name}</b> が仲間になった！` : ''}${fragLine(got.frag)}</div>
      <button class="btn pri" id="a">もう一度挑む</button><button class="btn" id="b">もどる</button>`);
    if (got.first) FX.rays(innerWidth / 2, innerHeight * .4, '#ffd34d', { n: 18, r: 480, life: 2200 });
    if (got.emb || got.gold) { SFX.epic(); FX.confetti(120); }
    if (got.charm && got.lvAfter > got.lvBefore) SFX.reveal(2);
    $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material && b.material.startsWith('ev:')) {
    const T = K.EV_TIERS[got.tier - 1], e = K.evById(got.ev), c = got.charm ? K.charm(got.charm) : null;
    FX.rate = 1; FX.confetti(got.first ? 110 : 60); SFX.win(); BGM.duck(2);
    const o = overlay(`<div class="huge reveal">勝利！</div><div class="card center loot-in"><h2>${e.week}「${T.name}」</h2>${got.first ? '<div class="firststamp">今週の初勝利</div>' : '<div class="sub">今週は勝利済み（報酬は少なめ）</div>'}
      <div class="big">${INK(got.ink)}　${PAPER(got.paper)}　${SHIORI(got.shiori)}</div>${c ? `<div class="charm-big">${charmIcon(c, got.lvAfter)}</div><b>${c.name}</b> ×${got.copies}${got.lvAfter > got.lvBefore ? `<br><b class="lvup">Lv${got.lvAfter}になった！</b>` : ''}` : ''}${got.sumi ? `<div>${SUMI(got.sumi)}</div>` : ''}</div>
      <button class="btn pri" id="a">もう一度挑む</button><button class="btn" id="b">もどる</button>`);
    if (got.charm && got.lvAfter > got.lvBefore) SFX.reveal(2);
    $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material && b.material.startsWith('fs:')) {
    const T = K.FS_TIERS[got.tier - 1], f = D.FESTS.find(x => x.id === got.fs);
    FX.rate = 1; FX.confetti(got.first ? 130 : 60); SFX.win(); BGM.duck(2); if (got.first) SFX.epic();
    const o = overlay(`<div class="huge reveal">祭りに勝った！</div><div class="card center loot-in"><h2>${pic('fe_' + f.id, 'ficon')}${f.label}の${T.name}</h2>${got.first ? '<div class="firststamp">初勝利</div>' : got.paid ? '<div class="sub">再戦の報酬（半分）</div>' : '<div class="sub">今日の再戦の報酬は受け取り済みです</div>'}
      <div class="big">${INK(got.ink)}　${PAPER(got.paper)}　${SHIORI(got.shiori)}</div>${got.ally ? `<div class="charm-big">${A.char(got.ally.id, 0, 0)}</div><b>${D.charById(got.ally.id).name}</b>${got.ally.isNew ? ' が仲間になった！' : got.ally.lb ? ' の限界突破（' + got.ally.lb + '段）' : ''}` : ''}</div>
      <button class="btn pri" id="a">もう一度挑む</button><button class="btn" id="b">もどる</button>`);
    if (got.first) FX.rays(innerWidth / 2, innerHeight * .4, '#ffd34d', { n: 14, r: 420, life: 1800 });
    $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material && b.material.startsWith('xt:')) {
    const X = D.XTREME[got.idx];
    FX.rate = 1; FX.confetti(got.first ? 200 : 80); SFX.win(); BGM.duck(2); if (got.first) SFX.epic();
    const o = overlay(`<div class="huge reveal">極を制した！</div><div class="card center loot-in"><h2>${X.name}</h2>${got.first ? '<div class="firststamp">初制覇</div>' : ''}
      <div class="big">${got.first ? SHIORI(got.shiori) : ''}${got.sumi ? '　' + SUMI(got.sumi) : ''}</div><div class="sub">今回 ${got.t}秒　最短 ${got.best}秒${got.newBest && !got.first ? '（記録更新！）' : ''}</div></div>
      <button class="btn pri" id="a">もう一度挑む</button><button class="btn" id="b">もどる</button>`);
    if (got.first) FX.rays(innerWidth / 2, innerHeight * .4, '#ff6a3a', { n: 20, r: 520, life: 2400 });
    $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material && b.material.startsWith('bn:')) {
    const left = K.bnLeft(S, Date.now()), T = K.BN[got.tier - 1];
    FX.rate = 1; FX.confetti(got.first ? 120 : 70); SFX.win(); BGM.duck(2); if (got.first) { SFX.epic(); FX.rays(innerWidth / 2, innerHeight * .4, '#ffd34d', { n: 16, r: 460, life: 2000 }); }
    const o = overlay(`<div class="huge reveal">勝利！</div>${got.first ? '<div class="firststamp">初クリア</div>' : ''}<div class="card center loot-in"><h2>控えの頁〈${T.name}〉</h2><div class="big">${got.paid ? `${INK(got.ink)}　${PAPER(got.paper)}${got.shiori ? '　' + SHIORI(got.shiori) : ''}` : '今日の報酬はもう受け取りました'}</div>${got.gp ? `<div class="sub">交換ポイント +${f(got.gp)}</div>` : ''}<div class="sub">今日あと${left}回</div></div>
      ${left ? `<button class="btn pri" id="a">もう一度（あと${left}回）</button>` : ''}<button class="btn" id="b">もどる</button>`);
    if (left) $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material && b.material.startsWith('mr:')) {
    const left = K.mrLeft(S, Date.now()), T = K.MR[got.tier - 1];
    FX.rate = 1; FX.confetti(got.first ? 140 : 70); SFX.win(); BGM.duck(2); if (got.first) { SFX.epic(); FX.rays(innerWidth / 2, innerHeight * .4, '#9ad7ff', { n: 18, r: 480, life: 2200 }); }
    const o = overlay(`<div class="huge reveal">写しを越えた！</div>${got.first ? '<div class="firststamp">初クリア</div>' : ''}<div class="card center loot-in"><h2>鏡写しの頁〈${T.name}〉</h2><div class="big">${got.paid ? `${INK(got.ink)}　${PAPER(got.paper)}${got.shiori ? '　' + SHIORI(got.shiori) : ''}${got.sumi ? '　' + SUMI(got.sumi) : ''}` : '今日の報酬はもう受け取りました'}</div>${got.first && got.title ? `<div class="sub">称号「${got.title}」</div>` : ''}<div class="sub">今日あと${left}回</div></div>
      ${left ? `<button class="btn pri" id="a">もう一度（あと${left}回）</button>` : ''}<button class="btn" id="b">もどる</button>`);
    if (left) $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material && b.material.startsWith('wd:')) {
    const left = K.wdLeft(S, Date.now()), a = b.material.slice(3);
    FX.rate = 1; FX.confetti(70); SFX.win(); BGM.duck(2);
    const o = overlay(`<div class="huge reveal">勝利！</div><div class="card center loot-in"><h2>${emb(a)}${D.ATTRS[a].name}の頁</h2><div class="big">${INK(got.ink)}　${PAPER(got.paper)}　${SHIORI(got.shiori)}</div>${got.bonus > 1 ? '<div class="sub">同じ属性の編成で1.5倍</div>' : ''}${got.mul > 1 ? '<div class="sub">週末ボーナス ×' + got.mul + '</div>' : ''}<div class="sub">今日あと${left}回</div></div>
      ${left ? `<button class="btn pri" id="a">もう一度（あと${left}回）</button>` : ''}<button class="btn" id="b">もどる</button>`);
    if (left) $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, b.material); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.material) {
    const left = K.matRefresh(S, Date.now()).n, kind = b.material;
    FX.rate = 1; FX.confetti(70); SFX.win(); BGM.duck(2);
    const o = overlay(`<div class="huge reveal">勝利！</div><div class="card center loot-in"><h2>手に入れたもの</h2><div class="big">${(kind === 'ink' ? INK : PAPER)(got[kind])}</div><div class="sub">残り ${left}／${K.MAT_MAX}回</div></div>
      ${left ? `<button class="btn pri" id="a">もう一度（残り${left}回）</button>` : ''}<button class="btn" id="b">もどる</button>`);
    if (left) $('#a', o).onclick = () => { closeOverlay(); startBattle(K.reach(S), null, null, kind); drawTop(); };
    $('#b', o).onclick = toMat;
    return;
  }
  if (b.trial) {
    const c = K.charm(b.trial.id), up = got.lvAfter > got.lvBefore;
    FX.rate = 1; FX.confetti(up ? 110 : 60); SFX.win(); BGM.duck(2);
    const o = overlay(`<div class="huge reveal">勝利！</div><div class="card center loot-in"><h2>ごほうび</h2><div class="charm-big">${charmIcon(c, got.lvAfter)}</div><b>${c.name}</b> ×${got.copies}${got.first ? '（初勝利で2倍）' : ''}<br>
      ${up ? `<b class="lvup">${got.lvBefore ? 'Lv' + got.lvBefore + ' → Lv' + got.lvAfter : '新しく手に入れた！'}</b><br>` : ''}${K.charmText(c, got.lvAfter)}<div class="sub">${copyLine(c)}</div>${INK(got.ink)}　${PAPER(got.paper)}</div>
      <button class="btn pri" id="a">もう一度挑む</button><button class="btn" id="b">もどる</button>`);
    if (up) SFX.reveal(2);
    $('#a', o).onclick = () => { closeOverlay(); startBattle(b.n, null, b.trial); drawTop(); };
    $('#b', o).onclick = () => { tierSel = Math.min(K.trialMax(S, c.id), b.trial.tier + (got.first ? 1 : 0)); toTrial(); };
    return;
  }
  const rankUp = K.heroRank(S) > rankBefore ? D.HERO_RANKS[K.heroRank(S)] : null;
  const canNext = !b.hidden && b.n < K.MAX_STAGE && K.diffOpen(S, b.n + 1, b.diff || 0);
  FX.rate = 1; FX.confetti(70); SFX.win(); BGM.duck(2);
  const o = overlay(`<div class="huge reveal">勝利！</div>${got.first ? '<div class="firststamp">初クリア</div>' : got.firstDiff ? `<div class="firststamp">${D.DIFFS[got.diff].name} 初クリア</div>` : ''}<div class="card center loot-in"><h2>手に入れたもの</h2>${INK(got.ink)}　${PAPER(got.paper)}${got.shiori ? `　${SHIORI(got.shiori)}` : ''}${got.sumi ? `<div class="sumiget">${SUMI(got.sumi)}</div>` : ''}${!got.first && !b.hidden && !got.shiori ? '<div class="sub">再勝利のしおりは、今日の分を受け取り済み</div>' : ''}${got.ally ? `<div class="charm-big">${A.char(got.ally.id, 0, 0)}</div><b>${D.charById(got.ally.id).name}</b> が仲間になった！` : ''}${fragLine(got.frag)}</div>
    ${rankUp ? `<div class="card center"><b>能力が進化：「${rankUp.name}」</b><br>${rankUp.note}<br>戦力 ${f(before)} → <b>${f(K.power(S))}</b></div>` : ''}
    ${canNext ? `<div class="card center nextrec"><b>次のステージ</b>${powerLine(K.recommend(b.n + 1))}</div>` : ''}
    ${canNext ? '<button class="btn pri" id="a">次のステージへ</button>' : b.hidden ? '' : '<div>物語を最後まで読みました。裏の頁や特別な頁は、このあとも挑めます。</div>'}<button class="btn" id="b" data-g="back">もどる</button>`);
  $('#b', o).onclick = close;
  if (!b.hidden) { const rb = document.createElement('button'); rb.className = 'btn small'; rb.id = 'rep'; rb.textContent = 'もう一度（同じステージ）'; $('#b', o).before(rb); const tr = document.createElement('button'); tr.className = 'btn small'; tr.id = 'trainGo'; tr.style.position = 'relative'; tr.innerHTML = '育成する' + (alerts().team ? ' <b class="mb">!</b>' : ''); $('#b', o).before(tr); tr.onclick = () => { closeOverlay(); stopBattle(); stageSel = null; go('team'); };
    rb.onclick = () => { closeOverlay(); stopBattle(); mainDiff = b.diff || 0; diffSel = mainDiff; enterStage(b.n); }; }
  // この勝利で開いたものは、大きく知らせる
  const news = [];
  if (rankUp) news.push({ kind: 'rank', kicker: '能力が進化', title: '書き換え：' + rankUp.name, sub: `${rankUp.note}<br>戦力 ${f(before)} → <b>${f(K.power(S))}</b>`, art: A.hero(HERO().g, K.heroRank(S)) });
  if (got.first && !b.hidden && !S.rev) {
    if (b.n === D.SHOP_OPEN) news.push({ kind: 'unlock', kicker: '新しい場所', title: '古書店「余白堂」', sub: '町の右上「拠点」から入れます', bg: 'yohaku' });
    D.REWRITES.filter(r => r.unlock === b.n && r.unlock > 0).forEach(r => news.push({ kind: 'unlock', kicker: '新しい改稿', title: `${r.from} → ${r.to}`, sub: r.desc }));
    if (b.n === 50) news.push({ kind: 'unlock', kicker: '解放', title: '覚醒の先へ', sub: '覚醒が10段階目まで進められます' });
    if (b.n === 100) news.push({ kind: 'unlock', kicker: '解放', title: '覚醒の果てへ', sub: '覚醒が20段階目まで進められます' });
  }
  if (b.hidden && got.first) D.REWRITES.filter(r => r.secret === b.hidden).forEach(r => news.push({ kind: 'unlock', kicker: '隠し改稿語を発見', title: `${r.from} → ${r.to}`, sub: r.desc }));
  news.push(...hiddenNews());
  const next = () => { closeOverlay(); stageSel = null; mainDiff = b.diff || 0; diffSel = mainDiff; enterStage(b.n + 1); };
  if (canNext) $('#a', o).onclick = next;
  const info = b.info;
  if (b.hidden) { if (got.first) { const h = K.hidden(b.hidden); $('#b', o).onclick = () => { closeOverlay(); stopBattle(); render(); story(h.name, [h.outro], null, h.bg); }; } return; }
  if (got.first && info.no === D.STAGES_PER_CHAPTER) {
    const end = D.PART_END.find(p => p.at === b.n);
    close();
    const last = b.n === K.MAIN_MAX;
    // 改訂版では物語は読み返さず、章の読了だけ知らせる。最後は続きの一行を書き直す
    if (S.rev) return SHOW.cards([{ kind: 'clear', kicker: `第${S.rev + 1}版　第${info.ci + 1}章`, title: info.ch.name + '　読了', sub: '', bg: info.ch.id }].concat(news), last ? writeLine : null);
    const part = () => end && story(end.title, end.lines, () => last ? writeLine() : SHOW.cards([{ kind: 'part', kicker: '読了', title: end.title, sub: '物語は、次の頁へ', bg: 'title' }]), last ? 'asa' : undefined);
    SHOW.cards([{ kind: 'clear', kicker: `第${info.ci + 1}章`, title: info.ch.name + '　読了', sub: '', bg: info.ch.id }].concat(news),
      () => story(info.ch.name + '　幕引き', [].concat(info.ch.outro), end ? part : null, info.ch.id)); return; }
  if (news.length) SHOW.cards(news);
  if (S.auto && canNext && !GUIDE.active() && !news.length && b.n % D.STAGES_PER_CHAPTER !== 0) {
    const btn = $('#a', o); let left = 5; btn.textContent = `次のステージへ（${left}）`;
    const t = setInterval(() => { if (!btn.isConnected) return clearInterval(t); if (--left <= 0) { clearInterval(t); next(); } else btn.textContent = `次のステージへ（${left}）`; }, 1000);
  }
}

// ---- 仲間 ----
// 仲間の絞り込みと並べ替え（dir: -1 が降順）
const TF0 = { attr: 'all', race: 'all', rarity: 'all', role: 'all', ult: 'all', tr: 'all', st: 'all', q: '' };
const kana = t => String(t || '').replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)).toLowerCase().replace(/\s+/g, '');
const nameHit = (id, q) => !q || kana(D.charById(id).name).includes(kana(q));
// 名前の検索欄：変換中は待ち、入力が止まったら絞り込む（入力欄の位置は保つ）
function bindNameSearch(get, set) {
  const el = document.querySelector('#tq'); if (!el) return; let timer = 0, comp = false;
  const go = () => { set(el.value.trim()); render(); const n = document.querySelector('#tq'); if (n) { n.focus(); const l = n.value.length; try { n.setSelectionRange(l, l); } catch (e) {} } };
  el.addEventListener('compositionstart', () => { comp = true; }); el.addEventListener('compositionend', () => { comp = false; clearTimeout(timer); timer = setTimeout(go, 150); });
  el.addEventListener('input', () => { if (comp) return; clearTimeout(timer); timer = setTimeout(go, 250); });
}
const nameBox = (v) => `<div class="row" style="margin-bottom:6px"><input id="tq" class="grow" type="search" value="${esc(v)}" placeholder="名前で探す（ひらがなでもOK）" autocomplete="off" style="border:2px solid var(--line,#8a7a52);border-radius:10px;padding:8px 10px;font-size:15px;background:#fffaf0;color:#2b2140"></div>`;
// 絞り込み・並べ替えは、タブを移っても、アプリを閉じて開き直しても覚えておく
let zsort = 'rec', zq = '';
const FKEY = 'sekai_filters_v1';
let tf = Object.assign({}, TF0), tsort = 'power', tdir = -1, topen = false;
const fload = () => { try { const o = JSON.parse(localStorage.getItem(FKEY) || '{}'); if (o.tf) Object.keys(TF0).forEach(k => { if (typeof o.tf[k] === typeof TF0[k] || k === 'rarity') tf[k] = o.tf[k]; });
  if (typeof o.tsort === 'string') tsort = o.tsort; if (o.tdir === 1 || o.tdir === -1) tdir = o.tdir; topen = !!o.topen; if (typeof o.zsort === 'string') zsort = o.zsort; if (typeof o.zq === 'string') zq = o.zq; } catch (e) {} };
const fsave = () => { try { localStorage.setItem(FKEY, JSON.stringify({ tf, tsort, tdir, topen, zsort, zq })); } catch (e) {} };
fload();
const SORTS = { power: ['戦力', (id, o) => K.charPower(S, id)], lv: ['レベル', (id, o) => o.lv], rarity: ['★の数', (id, o) => D.charById(id).rarity], stage: ['進化の段階', (id, o) => o.stage * 2 + (o.br ? 1 : 0)],
  aw: ['覚醒', (id, o) => o.aw || 0], atk: ['攻撃', id => K.stats(S, id).atk], hp: ['体力', id => K.stats(S, id).hp], attr: ['属性', id => Object.keys(D.ATTRS).indexOf(D.charById(id).attr)],
  race: ['種族', id => Object.keys(D.RACES).indexOf(D.charById(id).race)], role: ['役割', id => Object.keys(D.ROLES).indexOf(D.charById(id).role)], name: ['名前順', id => D.charById(id).name],
  added: ['追加順', id => D.CHARS.indexOf(D.charById(id))], zukan: ['図鑑の配置', id => D.ZUKAN_ORDER.indexOf(id)] };
const teamList = () => {
  const keep = id => { const c = D.charById(id), o = S.chars[id]; return nameHit(id, tf.q) && (tf.attr === 'all' || c.attr === tf.attr) && (tf.race === 'all' || c.race === tf.race) && (tf.rarity === 'all' || c.rarity === +tf.rarity) && (tf.role === 'all' || c.role === tf.role)
    && (tf.ult === 'all' || c.ult === tf.ult) && (tf.tr === 'all' || D.CTRAIT[id] === tf.tr)
    && (tf.st === 'all' || (tf.st === 'in' ? S.party.includes(id) : tf.st === 'out' ? !S.party.includes(id) : tf.st === 'up' ? (K.canEvolve(S, id) || K.canAwaken(S, id) || K.canShu(S, id)) : tf.st === 'max' ? o.stage === 2 : tf.st === 'new' ? !!S.fresh[id] : true)); };
  const f = SORTS[tsort][1];
  return Object.keys(S.chars).filter(keep).sort((a, b) => { const x = f(a, S.chars[a]), y = f(b, S.chars[b]); const d = typeof x === 'string' ? x.localeCompare(y, 'ja') : x - y; return (d * tdir) || (K.charPower(S, b) - K.charPower(S, a)); });
};
const sel1 = (key, label, opts) => `<label class="fsel"><small>${label}</small><select data-tf="${key}">${opts.map(([v, n]) => `<option value="${v}" ${String(tf[key]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
function teamFilterCard(total, shown) {
  const on = Object.keys(TF0).filter(k => tf[k] !== TF0[k]).length, usedTr = [...new Set(Object.keys(S.chars).map(id => D.CTRAIT[id]))].filter(k => D.CTRAITS[k]), usedUlt = [...new Set(Object.keys(S.chars).map(id => D.charById(id).ult))];
  return `<div class="card fcard">${nameBox(tf.q)}<div class="row" style="align-items:center"><button class="btn small grow" id="fopen">${topen ? '▲' : '▼'} 絞り込み・並べ替え${on ? `（${on}件）` : ''}</button><span class="sub" style="margin:0 6px">${shown}/${total}体</span></div>
    ${topen ? `<div class="fgrid">
      ${sel1('attr', '属性', [['all', 'すべて']].concat(Object.entries(D.ATTRS).map(([k, v]) => [k, v.name])))}${sel1('race', '種族', [['all', 'すべて']].concat(Object.entries(D.RACES).map(([k, v]) => [k, v.name])))}
      ${sel1('rarity', '★', [['all', 'すべて'], [3, '★3'], [2, '★2'], [1, '★1']])}${sel1('role', '役割', [['all', 'すべて']].concat(Object.entries(D.ROLES).map(([k, v]) => [k, v.name])))}
      ${sel1('ult', '必殺の型', [['all', 'すべて']].concat(usedUlt.map(k => [k, D.ULT_SHORT[k]])))}${sel1('tr', '特性', [['all', 'すべて']].concat(usedTr.map(k => [k, D.CTRAITS[k][0]])))}
      ${sel1('st', '状態', [['all', 'すべて'], ['in', '出撃中'], ['out', '控え'], ['up', '進化・覚醒できる'], ['max', '最終の姿'], ['new', 'NEW']])}
      <label class="fsel"><small>並べ替え</small><select id="tsort">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}" ${tsort === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
      <button class="btn small" id="tdir">${tdir < 0 ? '▼ 降順（大きい順）' : '▲ 昇順（小さい順）'}</button><button class="btn small" id="freset">条件を戻す</button></div>` : ''}</div>`;
}
function team() {
  if (sel) return detail(sel);
  const own = teamList();
  const cell = id => { const o = S.chars[id]; return card(id, o.stage, o.br, { tag: 'button', attrs: `data-id="${id}"`,
    extra: (S.party.includes(id) ? '<span class="in">出撃中</span>' : '') + (K.canEvolve(S, id) ? '<span class="up">進化できる</span>' : K.canAwaken(S, id) ? '<span class="up">覚醒できる</span>' : K.canShu(S, id) ? '<span class="up">朱入れできる</span>' : ''), name: `${D.charById(id).name} Lv${o.lv}` }); };
  $('#view').innerHTML = `<div class="pad">
    <div class="card"><h2>編成</h2>${partyCards('button', i => ({ attrs: `data-slot="${i}"`, cls: slotSel === i ? 'sel' : '' }))}
      <div class="row presets" style="margin-top:9px">${[0, 1, 2].map(i => `<span class="pset"><button class="btn small" data-pl="${i}" ${S.pre[i] ? '' : 'disabled'}>編成${i + 1}${S.pre[i] ? '呼ぶ' : '（空）'}</button><button class="btn small ghost" data-ps="${i}">保存</button></span>`).join('')}</div>
      <div class="row" style="margin-top:9px"><button class="btn blue small grow" id="auto-p">おまかせ編成</button><button class="btn pri small grow" id="train">まとめて強化</button>${Object.keys(S.charms).length ? '<button class="btn green small grow" id="autow">飾りおまかせ</button>' : ''}${slotSel !== null && S.party[slotSel] ? '<button class="btn small" id="off">外す</button>' : ''}</div>
      <div class="row" style="margin-top:6px"><button class="btn small grow" id="bondgo">相性と組み合わせを見る</button></div><div class="sub center" style="margin-top:6px">${slotSel !== null ? '入れたい仲間か、入れ替える枠を押す' : '枠を押すと入れ替え。下の仲間を押すと育成'}</div></div>
    <div class="row" style="margin-bottom:8px;gap:4px">${[['all', '全']].concat(Object.entries(D.ATTRS).map(([k, v]) => [k, v.name])).map(([k, n]) => `<button class="btn small grow ${tf.attr === k ? 'on' : ''}" data-f="${k}">${k === 'all' ? n : orb(k)}</button>`).join('')}</div>
    ${teamFilterCard(Object.keys(S.chars).length, own.length)}
    <div class="grid">${lazy(own.map(cell).join('')) || ''}</div>${own.length ? '' : '<div class="sub center" style="margin-top:12px">条件に合う仲間がいません</div>'}</div>`;
  const v = $('#view');
  v.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { tf.attr = b.dataset.f; render(); });
  v.querySelectorAll('[data-tf]').forEach(e => e.onchange = () => { tf[e.dataset.tf] = e.value; render(); });
  bindNameSearch(() => tf.q, v => { tf.q = v; });
  $$('#fopen').onclick = () => { topen = !topen; render(); }; $$('#tsort') && ($$('#tsort').onchange = e => { tsort = e.target.value; render(); });
  $$('#tdir') && ($$('#tdir').onclick = () => { tdir = -tdir; render(); }); $$('#freset') && ($$('#freset').onclick = () => { tf = Object.assign({}, TF0); tsort = 'power'; tdir = -1; render(); });
  v.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => {
    const i = +b.dataset.slot;
    if (slotSel === null) slotSel = i; else { const p = S.party; [p[i], p[slotSel]] = [p[slotSel], p[i]]; slotSel = null; save(); }
    render(); });
  v.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
    const id = b.dataset.id;
    if (slotSel !== null) { const j = S.party.indexOf(id); if (j >= 0) S.party[j] = S.party[slotSel]; S.party[slotSel] = id; slotSel = null; save(); render(); }
    else { sel = id; render(); v.scrollTop = 0; } });
  $('#auto-p').onclick = () => { K.autoParty(S); slotSel = null; save(); render(); };
  document.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { if (K.presetLoad(S, +b.dataset.pl)) { slotSel = null; save(); SFX.tap(); render(); } });
  document.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => { K.presetSave(S, +b.dataset.ps); save(); SFX.page && SFX.page(); render(); });
  $('#bondgo').onclick = () => openSub('bond');
  $('#train').onclick = () => boostAll();
  const off = $('#off'); if (off) off.onclick = () => { if (S.party.filter(Boolean).length > 1) S.party[slotSel] = null; slotSel = null; save(); render(); };
}
// 開いて見たら NEW の印を外す
const seenNew = id => { if (S.fresh[id]) { delete S.fresh[id]; save(); } };
function detail(id) {
  seenNew(id);
  const c = D.charById(id), o = S.chars[id], t = K.stats(S, id), cap = K.cap(o);
  const up = n => { let ink = S.ink, c = 0; for (let l = o.lv; l < cap && c < n; l++, c++) { const x = K.lvCost(l); if (ink < x) break; ink -= x; } return c; };
  const row = (a, b, x, y) => `<tr><th>${a}</th><td>${b}</td><th>${x}</th><td>${y}</td></tr>`;
  $('#view').innerHTML = `<div class="pad">
    <div class="show" style="--a:${D.ATTRS[c.attr].color}"><div id="pic" class="bob">${A.char(id, o.stage, o.br)}</div>
      <button class="btn small corner" id="back">◀ 一覧</button>
      <div class="plate"><small>${K.formName(S, id)}（${o.shu ? '朱入れ' : `進化${o.stage + 1}/3`}${o.aw ? '・覚醒' + o.aw : ''}）</small><b>${K.dispName(S, id)}</b>${stars(c.rarity)} ${orb(c.attr)}</div></div>
    <button class="btn wide" id="prof" style="margin-bottom:10px">人物帳を読む</button>
    ${S.rev && D.SHU[id] ? `<div class="card shucard" data-g="shu"><h2>朱入れ</h2>${o.shu ? '<div>朱入れ済み。能力3倍、レベル上限+50</div>' : `<div>必要：最終進化・覚醒${K.SHU_AW}以上・${SUMI(K.shuCost(id))}（所持 ${S.sumi}）</div><div class="sub">能力が${K.SHU_MULT}倍、レベル上限+${K.SHU_LV}。名前と必殺技が変わり、朱の光をまとう</div>
      <button class="btn red giant wide" id="shu" style="margin-top:8px" ${K.canShu(S, id) ? '' : 'disabled'}>朱入れする</button>`}</div>` : ''}
    <table class="stats" style="margin-bottom:12px">
      ${row('レベル', `${o.lv}/${cap}`, '戦力', f(K.charPower(S, id)))}
      ${row('攻撃', f(t.atk), '体力', f(t.hp))}
      ${row('種族', raceIc(c.race) + D.RACES[c.race].name, '役割', roleIc(c.role) + D.ROLES[c.role].name)}
      ${row('得意属性', D.ATTRS[c.attr].strong.map(a => D.ATTRS[a].name).join(''), '得意種族', D.RACES[D.RACES[c.race].strong].name)}
      ${row('限界突破', `${o.lb}/${K.LB_MAX}（+${Math.round(D.RARITY[c.rarity].lb * K.lbSteps(o.lb) * 100)}%）`, '必殺Lv', `${o.ult}/${K.ultCap(S, id)}`)}
      ${row('覚醒', `${o.aw}/${K.awMax(S)}`, 'Lv上限', cap)}
      ${row('攻撃の型', FX.STYLES[D.styleOf(id, o.stage, o.br)].name, '必殺の型', D.ULT_SHORT[o.stage === 2 && o.br === 1 ? 'burst' : c.ult])}</table>
    <div class="card"><h2>レベルアップ</h2><div class="sub">次のLv：${INK(K.lvCost(o.lv))}</div>
      <div class="row" style="margin-top:4px"><button class="btn grow" id="l1" ${up(1) ? '' : 'disabled'}>+1</button><button class="btn blue grow" id="l10" ${up(10) ? '' : 'disabled'}>+${up(10) || 10}</button><button class="btn pri grow" id="lmax" ${up(999) ? '' : 'disabled'}>最大</button></div></div>
    <div class="card worktip" data-g="work"><h2>戦闘での働き</h2><div class="wk"><b>必殺</b><span>ゲージがたまると「${K.ultName(S, id)}」</span></div><div class="wk"><b>特性</b><span><em>「${D.CTRAITS[D.CTRAIT[id]][0]}」</em>${D.CTRAITS[D.CTRAIT[id]][1]}</span></div>${(k => k ? `<div class="wk" data-g="skill"><b>添え書き</b><span><em>「${k.name}」</em>${k.label}：${k.desc}　<small>強さ×${K.skillPow(o.stage, o.shu, o.lb).toFixed(2)}${o.shu ? '（朱入れ）' : o.stage < 2 ? '・進化で強化' : ''}</small></span></div>` : '')(K.skillOf(id))}<div class="wk"><b>連筆</b><span>${K.reach(S) < K.LINK_OPEN ? 'ステージ' + K.LINK_OPEN + 'で開く' : `必殺のあと、同じ${D.ATTRS[c.attr].name}属性か「${D.RACES[c.race].name}」の仲間が追撃${(n => n ? '（出撃中の縁：' + n + '体）' : '')(S.party.filter(x => x && x !== id && (D.charById(x).attr === c.attr || D.charById(x).race === c.race)).length)}`}</span></div></div>
    <div class="card" data-g="ult"><h2>必殺技「${K.ultName(S, id)}」<span class="ultlv">Lv${o.ult}／${K.ultCap(S, id)}</span></h2><div style="margin-bottom:6px">${D.ULTS[o.stage === 2 && o.br === 1 ? 'burst' : c.ult]}</div>
      ${o.ult < K.ultCap(S, id) ? `<button class="btn green wide" id="ult" ${S.paper >= K.ultCost(o.ult) ? '' : 'disabled'}>強化する ${PAPER(K.ultCost(o.ult))}</button>` : '最大まで強化しました'}</div>
    <div class="card" data-g="charm"><h2>しおり飾り</h2>${(w => w ? `<div class="row">${charmIcon(K.charm(w.id), w.lv)}<div class="grow"><b>${K.charm(w.id).name}</b><br>${K.charmText(K.charm(w.id), w.lv)}</div></div>` : '<div class="sub">何も付けていません</div>')(K.worn(S, id))}<button class="btn blue wide" id="charm" style="margin-top:7px">飾りを選ぶ</button></div>
    <div class="card" data-g="evo"><h2>進化</h2>${o.stage < 2 ? `<div>必要：Lv${cap}と${PAPER(K.evoCost(S, id))}</div>${K.evoGateOk(S, id) ? '' : `<div class="sub p-hard">ステージ${K.EVO_GATE[o.stage]}まで読み進めると進化できます（いま${K.reach(S)}）</div>`}<div class="sub">能力が${o.stage ? 30 : 20}倍になり、姿が変わる</div>
      <button class="btn red giant wide" id="evo" style="margin-top:8px" ${K.canEvolve(S, id) ? '' : 'disabled'}>進化する</button>` : '最終進化です'}</div>
    ${o.stage === 2 ? `<div class="card"><h2>覚醒 ${o.aw}/${K.awMax(S)}</h2>${o.aw < K.awMax(S) ? `<div>必要：Lv${cap}と${PAPER(K.awCost(S, id))}</div><div class="sub">能力が${K.AW_MULT}倍、レベル上限が+${K.AW_LV}</div>
      <button class="btn red giant wide" id="aw" style="margin-top:8px" ${K.canAwaken(S, id) ? '' : 'disabled'}>覚醒する</button>` : (o.aw < K.AW_MAX ? (K.reach(S) >= 50 ? '第2部' : '第1部') + 'を読み終えると、さらに覚醒できます' : '最大まで覚醒しました')}</div>` : ''}
    ${K.canSwitch(S, id) ? `<div class="card" data-g="form"><h2>姿の比較と切り替え</h2><div class="sub">最終進化の姿は、いつでも入れ替えられます。${K.swFree(S, Date.now()) ? '今日の1回は無料' : '今日の無料の1回は使い切りました（紙を払います）'}。レベル・覚醒・必殺Lvはそのまま引き継ぎます</div>
      <div class="row" style="align-items:stretch">${[0, 1].map(br => `<div class="br-opt cmp grow${o.br === br ? ' sel' : ''}" style="min-width:0"><span class="br-art">${A.char(id, 2, br, true)}</span><b>${br ? D.BRANCH[id][0] : c.forms[2]}</b><small>${K.BR_LABEL[br]}</small><div class="sub">攻撃 ×${K.BR_MULT[br].atk}　体力 ×${K.BR_MULT[br].hp}<br>必殺：${D.ULTS[br ? 'burst' : c.ult]}</div>${o.br === br ? '<div class="sub">いまの姿</div>' : `<button class="btn blue wide" data-sw="${br}" ${K.swFree(S, Date.now()) || S.paper >= K.swCost(S, id) ? '' : 'disabled'}>この姿にする<br>${K.swFree(S, Date.now()) ? '無料' : PAPER(K.swCost(S, id))}</button>`}</div>`).join('')}</div></div>` : ''}</div>`;
  $('#back').onclick = () => { sel = null; render(); };
  const sb = $('#shu'); if (sb) sb.onclick = () => {
    const before = K.charPower(S, id), oldHtml = A.char(id, o.stage, o.br), st = D.styleOf(id, o.stage, o.br);
    if (!K.shu(S, id)) return; save(); FX.lite = !!S.lite;
    SHOW.evolve({ oldHtml, newHtml: A.char(id, o.stage, o.br), name: K.dispName(S, id), stage: 2, br: o.br, attr: c.attr, before, after: K.charPower(S, id), style: st, oldStyle: st, shu: K.ultName(S, id) }, f, () => render());
  };
  $('#view').querySelectorAll('[data-sw]').forEach(x => x.onclick = () => {
    const before = K.charPower(S, id), r = K.switchForm(S, id); if (!r) return; save(); render(); SFX.levelUp(); SFX.gather(2);
    const p = $('#pic'); if (p) { p.classList.add('jump'); sparkle(p, FX.THEME[c.attr], true); } pop($('#view'), $('#view').clientWidth / 2, 150, `${K.formName(S, id)}　戦力 ${f(K.charPower(S, id) - before) >= 0 ? '+' : ''}${f(K.charPower(S, id) - before)}`, 'crit');
  });
  $('#prof').onclick = () => profile(id);
  $('#charm').onclick = () => pickCharm(id);
  const lv = n => { const before = K.charPower(S, id), k = K.levelUp(S, id, n); if (!k) return; SFX.levelUp(); save(); render(); const p = $('#pic'); p.classList.add('jump'); sparkle(p, FX.THEME[c.attr], k >= 10); pop($('#view'), $('#view').clientWidth / 2, 150, `Lv+${k} 戦力+${f(K.charPower(S, id) - before)}`, 'crit'); };
  $('#l1').onclick = () => lv(1); $('#l10').onclick = () => lv(10); $('#lmax').onclick = () => lv(999);
  const ub = $('#ult'); if (ub) ub.onclick = () => { const ok = K.ultUp(S, id); save(); render(); if (!ok) return; SFX.levelUp(); SFX.gather(2); sparkle($('#pic'), FX.THEME.kin, true); pop($('#view'), $('#view').clientWidth / 2, 150, `必殺Lv${S.chars[id].ult}！`, 'crit'); };
  const ab = $('#aw'); if (ab) ab.onclick = () => {
    const before = K.charPower(S, id); if (!K.awaken(S, id)) return; save(); render();
    FX.lite = !!S.lite;
    SHOW.awaken({ html: A.char(id, o.stage, o.br), attr: D.charById(id).attr, aw: S.chars[id].aw, before, after: K.charPower(S, id) }, f, () => render());
  };
  const eb = $('#evo'); if (eb) eb.onclick = () => {
    if (o.stage === 1 && D.BRANCH[id]) {
      // 進化の前に、2つの姿を並べて比べる（選んだあとも、人物帳でいつでも入れ替えられる）
      const opt = br => `<button class="btn grow br-opt cmp" data-br="${br}"><span class="br-art">${A.char(id, 2, br, true)}</span><b>${br ? D.BRANCH[id][0] : c.forms[2]}</b><small>${K.BR_LABEL[br]}</small><span class="cmpl">攻撃 ×${K.BR_MULT[br].atk}　体力 ×${K.BR_MULT[br].hp}<br>必殺：${D.ULTS[br ? 'burst' : c.ult]}</span></button>`;
      const ov = overlay(`<div class="big">進化先を選ぶ</div><div class="sub">2つの姿を比べて選びます。あとから人物帳で入れ替えられます（1日1回は無料）</div>
        <div class="row" style="align-items:stretch">${opt(0)}${opt(1)}</div><button class="btn" id="no">やめる</button>`);
      ov.querySelectorAll('[data-br]').forEach(b => b.onclick = () => evolveShow(id, +b.dataset.br));
      $('#no', ov).onclick = closeOverlay;
    } else evolveShow(id, 0);
  };
}
function evolveShow(id, br) {
  const o = S.chars[id], before = K.charPower(S, id), oldHtml = A.char(id, o.stage, o.br), oldStyle = D.styleOf(id, o.stage, o.br);
  if (!K.evolve(S, id, br)) return closeOverlay();
  save(); closeOverlay(); FX.lite = !!S.lite;
  SHOW.evolve({ oldHtml, newHtml: A.char(id, o.stage, o.br), name: K.dispName(S, id), stage: o.stage, br: o.br, attr: D.charById(id).attr, before, after: K.charPower(S, id), style: D.styleOf(id, o.stage, o.br), oldStyle }, f, () => render());
}

// ---- 提供割合 ----
function ratesView(b) {
  const cr = K.charRates(b), pct = v => v >= 0.01 ? (v * 100).toFixed(2) + '%' : (v * 100).toFixed(3) + '%';
  const sec = r => { const ids = Object.keys(cr).filter(id => D.charById(id).rarity === r && !(b.lim && b.picks.includes(id)));
    const g = {}; ids.forEach(id => { const k = pct(cr[id]); (g[k] = g[k] || []).push(id); });
    return Object.keys(g).sort((x, y) => parseFloat(y) - parseFloat(x)).map(k => `<div class="rrow"><b>${k}</b><span>${g[k].length}体</span><div class="rn">${g[k].map(id => esc(D.charById(id).name)).join('・')}</div></div>`).join(''); };
  const rt = K.rates(b);
  const o = overlay(`<div class="big">提供割合</div><div class="sub center">${esc(b.name)}：1回の召喚で出る確率</div>
    ${b.lim ? `<div class="card rlim"><h2>限定ピックアップ</h2>${b.picks.map(id => `<div class="shoprow"><div class="pic" style="width:48px">${A.char(id, 0, 0)}</div><div class="grow"><b>${esc(D.charById(id).name)}</b>${S.chars[id] ? '　<small>入手済み</small>' : ''}</div><b class="rp">${pct(cr[id])}</b></div>`).join('')}${b.subs3 ? `<div class="sub">月例のレギュラー：${b.subs3.concat(b.subs2 || []).map(id => esc(D.charById(id).name)).join('・')}（この召喚だけで出ます）</div>` : ''}<div class="sub">${b.ceil}回で限定が必ず出ます（いま ${S.lim[b.key] || 0}回）</div></div>` : ''}
    ${b.pick && !b.lim ? `<div class="card rlim"><h2>注目</h2><div class="shoprow"><div class="pic" style="width:48px">${A.char(b.pick, 0, 0)}</div><div class="grow"><b>${esc(D.charById(b.pick).name)}</b></div><b class="rp">${pct(cr[b.pick])}</b></div></div>` : ''}
    ${[3, 2, 1].map(r => `<div class="card"><h2>${stars(r)}　合計 ${+(rt[r] * 100).toFixed(1)}%</h2>${sec(r)}</div>`).join('')}
    <div class="sub center">天井・★3の確定・10連の保証は含みません。</div><button class="btn" id="c">閉じる</button>`);
  $('#c', o).onclick = () => { closeOverlay(); render(); };
}
// ---- 交換所（ポイントで、限定を指名／召喚の仲間と交換） ----
function xchgView(mode = 'shiori', bn) {
  const now = Date.now(), tabs = `<div class="row xtabs"><button class="btn small grow ${mode === 'shiori' ? 'pri' : ''}" id="xt1">限定を指名</button><button class="btn small grow ${mode === 'pt' ? 'pri' : ''}" id="xt2">召喚の仲間</button></div>`;
  const bl = K.banners(now, S), bb = bn || bl[banner] || bl[0];
  if (mode === 'pt') {
    const l = K.gpList(S, bb), rs = k => `<button class="btn small ${(S.gp || 0) >= K.GP_RES ? 'pri' : ''}" data-r="${k}" ${(S.gp || 0) >= K.GP_RES ? '' : 'disabled'}>${k === 'ink' ? INK(Math.floor(K.idleRate(S).ink * K.GP_RES_HOURS * 3600)) : PAPER(Math.floor(K.idleRate(S).paper * K.GP_RES_HOURS * 3600))}<small>${K.GP_RES}pt</small></button>`;
    const o = overlay(`<div class="big">ポイント交換所</div>${tabs}<div class="card center"><div class="sub">交換ポイント</div><div class="big">${f(S.gp || 0)} pt</div><div class="sub">召喚するたびに貯まります（10回で約100pt）。たくさん引いても出なかったときの救済です。</div></div>
      <div class="card"><h2>インク・紙に替える</h2><div class="row">${rs('ink')}${rs('paper')}</div><div class="sub">巡回${K.GP_RES_HOURS}時間ぶんです。</div></div>
      <div class="card"><h2>育成の品</h2><div class="row"><button class="btn small ${(S.gp || 0) >= K.GP_FRAG && K.gpWeek(S, now).fr < K.GP_FRAG_WEEK ? 'pri' : ''}" id="gfr" ${(S.gp || 0) >= K.GP_FRAG && K.gpWeek(S, now).fr < K.GP_FRAG_WEEK ? '' : 'disabled'}>仲間のかけら ×1<small>${K.GP_FRAG}pt</small></button><button class="btn small ${(S.gp || 0) >= K.GP_SUMI && K.gpWeek(S, now).su < K.GP_SUMI_WEEK ? 'pri' : ''}" id="gsu" ${(S.gp || 0) >= K.GP_SUMI && K.gpWeek(S, now).su < K.GP_SUMI_WEEK ? '' : 'disabled'}>朱入れ墨 ×${K.GP_SUMI_N}<small>${K.GP_SUMI}pt</small></button></div><div class="sub">かけらは選んだ仲間の限界突破に、墨は朱入れに使います。1週間にかけら${K.GP_FRAG_WEEK}回（あと${K.GP_FRAG_WEEK - K.gpWeek(S, now).fr}回）、墨${K.GP_SUMI_WEEK}回（あと${K.GP_SUMI_WEEK - K.gpWeek(S, now).su}回）。</div></div>
      <div class="card"><h2>「${esc(bb.name)}」の仲間</h2><div class="sub">押すと交換できます。持っている仲間は限界突破が1段進みます。</div><div class="grid">${lazy(l.map(x => card(x.id, 0, 0, { tag: 'button', attrs: `data-p="${x.id}" ${x.full ? 'disabled' : ''}`, extra: `<span class="gpp ${x.lim ? 'lim' : ''} ${(S.gp || 0) >= x.price && !x.full ? 'ok' : ''}">${x.full ? '限界' : x.price + 'pt'}</span>` })).join(''))}</div></div>
      <button class="btn" id="c">閉じる</button>`);
    $('#gsu', o).onclick = () => { const r = K.gpSumi(S, now); if (!r) return; save(); drawTop(); SFX.claim(); xchgView('pt', bb); popTop(innerWidth / 2, innerHeight * .4, SUMI(r), 'crit'); };
    $('#gfr', o).onclick = () => { const ids = Object.keys(S.chars).filter(id => D.charById(id) && S.chars[id].lb < K.LB_MAX).sort((a, c) => (D.charById(c).rarity - D.charById(a).rarity) || (S.chars[c].lv - S.chars[a].lv));
      const o2 = overlay(`<div class="big">かけらを渡す仲間</div><div class="card center"><div class="sub">限界突破の途中の仲間だけ出ます（${K.GP_FRAG}pt）</div></div><div class="grid">${lazy(ids.map(id => card(id, S.chars[id].stage, S.chars[id].br, { tag: 'button', attrs: `data-f="${id}"`, extra: `<span class="gpp ok">限界${S.chars[id].lb}</span>` })).join(''))}</div><button class="btn" id="n">やめる</button>`);
      $('#n', o2).onclick = () => xchgView('pt', bb);
      o2.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { const r = K.gpFrag(S, x.dataset.f, now); if (!r) return; save(); drawTop(); SFX.claim(); xchgView('pt', bb); popTop(innerWidth / 2, innerHeight * .4, r.lbUp ? '限界突破！' : 'かけら +1', 'crit'); }); };
    o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = K.gpRes(S, b.dataset.r); if (!r) return; save(); drawTop(); SFX.claim(); xchgView('pt', bb); popTop(innerWidth / 2, innerHeight * .4, (r.kind === 'ink' ? INK(r.n) : PAPER(r.n)), 'crit'); });
    o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const id = b.dataset.p, it = l.find(x => x.id === id), c = D.charById(id);
      const o2 = overlay(`<div class="big">${esc(c.name)}と交換</div><div class="card center"><div class="pic" style="width:120px;margin:0 auto">${A.char(id, 0, 0)}</div><p>${it.owned ? '持っているので、限界突破が1段進みます。' : '仲間に迎えます。'}</p><div class="big">${it.price} pt</div><div class="sub">いま ${f(S.gp || 0)} pt</div></div><button class="btn pri" id="y" ${(S.gp || 0) >= it.price ? '' : 'disabled'}>交換する</button><button class="btn" id="n">やめる</button>`);
      $('#n', o2).onclick = () => xchgView('pt', bb);
      $('#y', o2).onclick = () => { const r = K.gpBuy(S, bb, id); if (!r) return; save(); drawTop(); closeOverlay(); FX.rate = 1; FX.lite = !!S.lite; SHOW.summon(r, K.showPlan(r), { againOk: false, done: () => render(), again: () => render() }); }; });
    $('#xt1', o).onclick = () => xchgView('shiori', bb); $('#c', o).onclick = () => { closeOverlay(); render(); };
    return;
  }
  const l = K.xchgList(S, now);
  const o = overlay(`<div class="big">限定の指名交換</div>${tabs}<div class="card center"><div class="sub">交換ポイント</div><div class="big">${f(S.gp || 0)} pt</div></div><div class="card xchg"><div class="sub center">ポイントで、まだ持っていない限定の仲間を選んで迎えられます。開催期間外は ${K.XCHG_OFF}倍です。</div>
    ${l.map(x => { const c = D.charById(x.id); return `<div class="shoprow"><div class="pic" style="width:54px">${A.char(x.id, 0, 0)}</div><div class="grow"><b>${esc(c.name)}</b><br><small>${esc(x.gname)}${x.on ? '（開催中）' : '（期間外）'}</small></div>${x.owned ? '<div class="sub">入手済み</div>' : `<button class="btn small ${(S.gp || 0) >= x.price ? 'pri' : ''}" data-x="${x.id}" ${(S.gp || 0) >= x.price ? '' : 'disabled'}>${f(x.price)} pt</button>`}</div>`; }).join('') || '<div class="sub center">いまは交換できる仲間がいません</div>'}</div><button class="btn" id="c">閉じる</button>`);
  $('#xt2', o).onclick = () => xchgView('pt', bb);
  $('#c', o).onclick = () => { closeOverlay(); render(); };
  o.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const r = K.xchg(S, b.dataset.x, Date.now()); if (!r) return; save(); drawTop(); closeOverlay(); FX.rate = 1; FX.lite = !!S.lite; SHOW.summon(r, K.showPlan(r), { againOk: false, done: () => render(), again: () => render() }); });
}
// ---- 召喚 ----
function summon() {
  const list = K.banners(Date.now(), S); const b = list[banner] || list[0];
  const figs = b.lim ? b.picks : b.pick ? [b.pick] : b.typo ? D.TYPO.filter(id => D.charById(id).rarity === 3).slice(0, 3).concat(['hoshihami']) : b.sun ? (D.SUN_ONLY.length ? D.SUN_ONLY.slice(0, 4) : ['hiruru']) : D.CHARS.filter(c => c.rarity === 3 && (!b.attr || c.attr === b.attr)).concat(D.CHARS.filter(c => c.rarity === 2 && c.attr === b.attr)).slice(0, 3).map(c => c.id);
  const color = b.lim ? (b.tier === 3 ? '#ffb02e' : '#e0508a') : b.pick ? attrColor(b.pick) : b.typo ? '#a05ae0' : b.sun ? '#f0b83a' : b.attr ? D.ATTRS[b.attr].color : '#7d4fc4';
  $('#view').innerHTML = `<div class="summon">${A.scene('summon')}<div class="pad">
    <div class="banners">${list.map((x, i) => `<button class="btn small bnb ${i === banner ? 'on' : ''} ${x.lim ? 'limb' : ''}" data-b="${i}">${bookImg(bookOf(x), 'bnbk')}${x.name}${x.day ? `<small>（${x.day}）</small>` : ''}</button>`).join('')}</div>
    <div class="hero-banner" style="--a:${color}"><div class="label stroke">${b.name}</div>
      <div class="figs ${figs.length > 1 ? 'trio' : ''}">${figs.map(id => `<div class="bob">${A.char(id, 0, 0)}</div>`).join('')}</div>
      <div class="foot">${[3, 2, 1].map(r => `${stars(r)} ${+(K.rates(b)[r] * 100).toFixed(1)}%`).join('　')}<br>${b.lim ? `★3が出ると${Math.round(b.pickRate * 100)}%で限定（${b.picks.map(id => D.charById(id).name).join('・')}）<br><b style="color:#ffe27a">あと${Math.max(0, b.ceil - (S.lim[b.key] || 0))}回で限定が必ず出る</b>　残り${b.left}日` : b.pick ? `★3が出ると50%で「${D.charById(b.pick).name}」` : b.typo ? '敵の姿を持つ仲間が半分の確率で出る' : b.sun ? '★3が少し出やすい。この日だけの仲間が混ざる' : b.attr ? 'この属性の仲間だけが出る' : '全員が出る'}（絵は最初の姿）</div></div>
    <div class="center pitybook ${K.PITY - S.pity <= 10 ? 'near' : ''}" style="--near:${Math.max(0, (11 - (K.PITY - S.pity)) / 10)}">${bookImg(S.pity / K.PITY >= .9 ? 'rainbow' : S.pity / K.PITY >= .5 ? 'gold' : 'silver', 'pbk')}<div>あと<b style="font-size:20px;color:#ffe27a">${K.PITY - S.pity}</b>回で★3確定<div class="meter"><i style="width:${S.pity / K.PITY * 100}%"></i></div></div></div>
    <button class="btn wide small" id="rtbtn" style="margin-top:8px">提供割合を見る${b.lim ? '（限定は一番上）' : ''}</button>
    <button class="btn wide small" id="xchg" style="margin-top:8px">交換所（ポイント）</button><div class="center sub" id="gpline">交換ポイント <b>${f(S.gp || 0)}pt</b>（召喚10回で約100pt）</div>
    ${K.redoOpen(S) ? '<button class="btn wide" id="redo" style="margin-top:8px">最初の召喚をやり直す</button>' : ''}
    ${K.launchFreeReady(S, Date.now()) ? '<button class="btn pri wide" id="plaunch" style="margin-top:8px">配信記念の無料10連（1日1回・★3 6%）</button>' : ''}
    ${K.freeReady(S, Date.now()) ? '<button class="btn pri wide" id="pfree" style="margin-top:8px">今日の無料召喚（1日1回）</button>' : ''}
    <div class="row" style="margin-top:10px;align-items:stretch"><button class="btn blue giant grow" id="p1" ${S.shiori >= 100 ? '' : 'disabled'}>1回<small>${SHIORI(100)}</small></button><button class="btn green giant grow" id="p10" ${S.shiori >= 1000 ? '' : 'disabled'}>10回<small>${SHIORI(1000)}</small></button></div>
    <div class="center" style="font-size:11px;margin-top:10px">10回は★2以上を1体保証<br>重なると限界突破（1段で ${[3, 2, 1].map(r => `★${r} +${Math.round(D.RARITY[r].lb * 100)}%`).join('・')}、最大${K.LB_MAX}段${K.LB_MAX > 5 ? '。6段目からは伸びがゆるやか' : ''}）<br>${ic('shiori')}はステージの勝利と仲間の巡回で手に入る</div></div></div>`;
  $('#view').querySelectorAll('[data-b]').forEach(x => x.onclick = () => { banner = +x.dataset.b; render(); });
  const doPull = n => {
    const r = K.pull(S, b, n); if (!r) return; save(); drawTop(); FX.rate = 1; FX.lite = !!S.lite;
    SHOW.summon(r, K.showPlan(r), { againOk: S.shiori >= 100 * n, done: () => render(), again: () => doPull(n), attr: b.attr || '', picks: b.lim ? b.picks : [], left: K.PITY - S.pity, limLeft: b.lim ? Math.max(0, b.ceil - (S.lim[b.key] || 0)) : 0 });
  };
  $('#xchg').onclick = () => xchgView('shiori', b); $('#rtbtn').onclick = () => ratesView(b);
  const rb = $('#redo'); if (rb) rb.onclick = redoAsk;
  const fb = $('#pfree'); if (fb) fb.onclick = () => { const r = K.freePull(S, b, Date.now()); if (!r) return; save(); drawTop(); FX.rate = 1; FX.lite = !!S.lite; SHOW.summon(r, K.showPlan(r), { againOk: false, done: () => render(), again: () => render() }); };
  const lb = $('#plaunch'); if (lb) lb.onclick = () => { const r = K.launchFree(S, Date.now()); if (!r) return; save(); drawTop(); FX.rate = 1; FX.lite = !!S.lite; SHOW.summon(r, K.showPlan(r), { againOk: false, done: () => render(), again: () => render() }); };
  $('#p1').onclick = () => doPull(1); $('#p10').onclick = () => doPull(10);
}

// ---- 人物帳（入手した仲間だけ） ----
const LORE_HEADS = ['生い立ち', '夢', '好きなもの', '苦手なもの', 'くせ', 'ないしょの話'];
function profile(id) {
  const c = D.charById(id), own = S.chars[id]; if (!own) return;
  const [voice0, ...texts] = D.LORE[id];
  // 姿ごとの [ひとこと, 生い立ち]
  const story = i => { if (i === 3) return D.SHU[id].slice(2); if (!i) return [voice0, texts[0]]; if (i === 2 && own.br === 1 && D.GROWN_B[id]) return D.GROWN_B[id]; return D.GROWN[id].slice((i - 1) * 2, i * 2); };
  const formName = i => i === 3 ? D.SHU[id][0] : i === 2 && own.br === 1 && D.BRANCH[id] ? D.BRANCH[id][0] : c.forms[i];
  const friends = D.BONDS.filter(b => b.need.includes(id)).map(b => `<p><b>${b.name}</b>　${b.need.filter(n => n !== id).map(n => S.chars[n] ? D.charById(n).name : '？？？').join('・')}</p>`).join('');
  const first = !!S.fresh[id];
  seenNew(id); if (first) document.querySelectorAll(`[data-prof="${id}"] .newbadge`).forEach(x => x.remove());
  SFX.unlock(); SFX.page();
  const o = overlay(`<div class="profile">
    <div class="show" style="--a:${D.ATTRS[c.attr].color}"><button id="ppic" class="bob" aria-label="${c.name}にふれる"></button><button class="btn small corner" id="pback">◀ 戻る</button>
      <div class="plate"><small id="pform"></small><b id="pname">${c.name}</b>${stars(c.rarity)} ${orb(c.attr)}</div></div>
    ${own.stage ? `<div class="row forms">${c.forms.slice(0, own.stage + 1).map((x, i) => `<button class="btn small grow" data-form="${i}">姿${i + 1}</button>`).join('')}${own.shu ? '<button class="btn small grow" data-form="3">朱</button>' : ''}</div>` : ''}
    <div class="voice" id="pvoice"></div>
    ${texts.map((t, i) => `<div class="card"><h2>${LORE_HEADS[i]}</h2><p${i ? '' : ' id="porigin"'}>${t}</p></div>`).join('')}
    ${own.stage < 2 ? '<div class="sub center">進化すると、ひとことと生い立ちの続きが読めます</div>' : ''}
    ${friends ? `<div class="card"><h2>仲良し</h2>${friends}</div>` : ''}
    <div class="card"><h2>戦いの記録</h2><p>${D.RACES[c.race].name}・${D.ROLES[c.role].name}　必殺「${K.ultName(S, id)}」</p><p>Lv${own.lv}　限界突破${own.lb}${own.aw ? '　覚醒' + own.aw : ''}</p><p>入手：${(K.origin(id) || {}).t}（${(K.origin(id) || {}).d}）</p></div>
    <button class="btn pri" id="pclose">閉じる</button></div>`, 'yohaku');
  const show = i => {
    $('#ppic', o).innerHTML = A.char(id, Math.min(2, i), own.br, i < 3); $('#pform', o).textContent = formName(i); $('#pname', o).textContent = K.nameAt(id, Math.min(2, i), own.br, i === 3);
    const [v, t] = story(i); $('#pvoice', o).textContent = v; $('#porigin', o).textContent = t;
    o.querySelectorAll('[data-form]').forEach(b => b.classList.toggle('on', +b.dataset.form === i));
  };
  o.querySelectorAll('[data-form]').forEach(b => b.onclick = () => show(+b.dataset.form));
  $('#ppic', o).onclick = () => { const p = $('#ppic', o); p.classList.remove('jump'); void p.offsetWidth; p.classList.add('jump'); SFX.levelUp(); sparkle(p, FX.THEME[c.attr]); };
  $('#pclose', o).onclick = $('#pback', o).onclick = closeOverlay;
  show(own.shu ? 3 : own.stage);
}

function achCard() {
  const l = K.achList(S), done = l.filter(a => a.got).length, ready = l.filter(a => a.done && !a.got).length;
  return `<div class="card" data-g="ach"><h2>実績 ${done}/${l.length}${K.achTitle(S) ? `　<span style="color:#ffe27a">称号「${K.achTitle(S)}」</span>` : ''}</h2>
    ${ready ? '<button class="btn pri wide" id="achall">受け取れる実績をまとめて受け取る</button>' : ''}
    <details ${ready ? 'open' : ''}><summary class="sub">一覧を見る</summary>${l.map(a => `<div class="shoprow"><div class="grow"><b>${a.name}</b>${a.got ? '<div class="sub">達成済み</div>' : `<div class="meter"><i style="width:${a.have / a.goal * 100}%"></i></div><div class="sub">${f(a.have)}/${f(a.goal)}${a.have < a.goal ? `　あと${f(a.goal - a.have)}で達成` : ''}</div>`}</div>${a.got ? '' : `<button class="btn pri small" data-ach="${a.id}" ${a.done ? '' : 'disabled'}>${SHIORI(a.shiori)}</button>`}</div>`).join('')}</details></div>`;
}
// ---- 図鑑・他 ----
// ---- メニュー（アイコンの一覧）と、その先の頁 ----
let msub = null;
const $$ = s => $(s) || {};
const SUBS = { pages: '頁', profile: 'プロフィール', login: 'ログイン', zukan: '図鑑・人物帳', bond: '相性と組み合わせ', story: '物語', interlude: '幕間', launch: '配信記念', reader: '読者ランク', intro: 'はじめの七日', ach: '実績', rev: '改訂版', set: '遊び方と設定', data: 'データ' };
const soonInfo = (n, d) => overlay(`<div class="card center"><h2>${n}</h2><div class="sub">これから追加します</div><p>${d}</p></div><button class="btn pri" id="c">閉じる</button>`),
  lockInfo = t => popTop(innerWidth / 2, innerHeight * .38, t);
const toBattle = sel => () => { go('battle'); trialSel = sel; render(); $('#view').scrollTop = 0; };
// 頁のまとめ（曜日・特別・群れ・裏）。メニューには「頁」1つだけ出し、中でえらぶ
const PAGELIST = () => { const r = K.reach(S), trial = D.CHARMS.some(c => K.trialOpen(S, c)); return [
    { k: 'mats', n: '曜日の頁', st: r >= K.MAT_OPEN, lk: K.MAT_OPEN + 'ステージまで読むと開く', go: toBattle('mat') },
    { k: 'trials', n: '特別な頁', st: trial, lk: K.TRIAL_OPEN.attr + 'ステージまで読むと開く', go: toBattle('list') },
    { k: 'swarm', n: '群れの頁', st: K.swarmOpen(S), lk: K.SWARM_OPEN + 'ステージまで読むと開く', go: () => { go('battle'); trialSel = 'swarm'; swarmTier = K.swarmMax(S); render(); $('#view').scrollTop = 0; } },
    { k: 'hidden', n: '裏の頁', st: D.HIDDEN.some(h => K.hiddenOpen(S, h)), lk: '物語を読み進めると開く', go: toBattle('side') },
]; };

const MENU = () => { const now = Date.now(), al = alerts(), r = K.reach(S), pl = PAGELIST();
  return [
  { h: 'あそぶ', sub: '物語を進める・遊ぶ', t: 'play', list: [
    { k: 'summon', n: '召喚', b: K.freeReady(S, now) || al.summon, go: () => go('summon') },
    { k: 'battle', n: '戦闘', go: () => go('battle') },
    { k: 'pages', ic: 'trials', n: '頁', st: pl.some(x => x.st), lk: K.MAT_OPEN + 'ステージまで読むと開く', go: () => sub('pages') },
    { k: 'tower', n: '果てなき書庫', st: K.towerOpen(S), lk: '全編を読み終えると開く', go: () => { go('battle'); trialSel = 'tower'; SFX.page(); render(); $('#view').scrollTop = 0; } },
  ] },
  { h: 'そだてる', sub: '仲間と拠点', t: 'grow', list: [
    { k: 'team', n: '仲間', b: al.team, go: () => go('team') },
    { k: 'shop', n: '余白堂', st: K.shopOpen(S), lk: 'ステージ' + D.SHOP_OPEN + 'を読み終えると開く', go: () => go('shop') },
    { k: 'quest', n: '頼まれごと', b: K.questReady(S), st: K.shopOpen(S), lk: 'ステージ' + D.SHOP_OPEN + 'を読み終えると開く', go: () => go('quest') },
  ] },
  { h: 'しらべる', sub: '図鑑・記録', t: 'know', list: [
    { k: 'zukan', n: '図鑑', go: () => sub('zukan') },
    { k: 'story', n: '物語', go: () => sub('story') },
    { k: 'interlude', n: '幕間', b: K.interUnread(S) > 0, go: () => sub('interlude') },
    { k: 'ach', n: '実績', b: K.achReady(S), go: () => sub('ach') },
  ] },
  { h: 'イベント', sub: '期間限定・季節の催し', t: 'event', list: [
    { k: 'event', n: '週替わり', b: K.evReady(S, now), st: K.evOpen(S), lk: K.EV_OPEN + 'ステージまで読むと開く', go: () => { go('battle'); trialSel = 'event'; render(); $('#view').scrollTop = 0; } },
    { k: 'descent', n: '降臨', b: K.dsReady(S, now), st: K.reach(S) >= K.DS[0].unlock, lk: K.DS[0].unlock + 'ステージまで読むと開く', go: () => { go('battle'); trialSel = 'descent'; render(); $('#view').scrollTop = 0; } },
    { k: 'season', n: '季節', b: K.ssReady(S, now), go: () => { go('battle'); trialSel = 'season'; render(); $('#view').scrollTop = 0; } },
    { k: 'fest', n: '祭り', b: K.fsReady(S, now), go: () => { go('battle'); trialSel = 'fest'; render(); $('#view').scrollTop = 0; } },
    { k: 'login', ic: 'launch', n: 'ログイン', b: K.loginReady(S, now) || K.launchReady(S, now) || (!K.introDone(S) && K.introReady(S, now)), go: () => sub('login') },
  ] },
  { h: 'きろく', sub: 'プロフィール・設定・データ', t: 'rec', list: [
    { k: 'profile', ic: 'person', n: 'プロフィール', go: () => sub('profile') },
    { k: 'set', n: '設定', go: () => sub('set') },
    { k: 'data', n: 'データ', go: () => sub('data') },
  ] },
]; };
const sub = k => { msub = k; render(); $('#view').scrollTop = 0; };
const newsCount = () => { const now = Date.now(); return (K.freeReady(S, now) ? 1 : 0) + (K.loginReady(S, now) ? 1 : 0) + (K.questReady(S) ? 1 : 0) + (K.achReady(S) ? 1 : 0) + (K.evReady(S, now) ? 1 : 0) + (K.helperToday(S, now) ? 0 : 1); };
function menuView() {
  const groups = MENU(), nc = newsCount();
  const item = (g, it) => { const st = it.soon ? 'soon' : it.st === false ? 'lock' : 'on';
    return `<button class="mit ${st}" data-m="${it.k}">${A.mi(it.ic || it.k, g.t)}<span class="ml">${it.n}</span>${it.b && st === 'on' ? '<b class="mb">!</b>' : ''}${st === 'soon' ? '<i class="mtag">近日</i>' : st === 'lock' ? `<i class="mtag">${ic('key')}</i>` : ''}</button>`; };
  $('#view').innerHTML = `<div class="menu"><div class="mhead"><button class="mbtn" id="mhome">${ic('home')}もどる</button><h1>メニュー</h1><button class="mbtn" id="mnews">おしらせ${nc ? `<b class="mb">${nc}</b>` : ''}</button></div>
    ${groups.map(g => `<section class="msec t-${g.t}"><h2><span>${g.h}</span><small>${g.sub}</small></h2><div class="mgrid">${g.list.map(it => item(g, it)).join('')}</div></section>`).join('')}
    <div class="mver">版 ${D.VERSION}</div></div>`;
  $('#mhome').onclick = () => go('home'); $('#mnews').onclick = noticePop;
  const all = {}; groups.forEach(g => g.list.forEach(it => all[it.k] = it));
  $('#view').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const it = all[b.dataset.m];
    if (it.soon) { const o = soonInfo(it.n, it.soon); $('#c', o).onclick = closeOverlay; }
    else if (it.st === false) lockInfo(it.lk);
    else it.go(); });
}
const zukanList = () => {
  const ai = Object.keys(D.ATTRS), ri = Object.keys(D.RACES), idx = c => D.ZUKAN_ORDER.indexOf(c.id);
  const by = { rec: (a, b) => idx(a) - idx(b), added: () => 0, attr: (a, b) => ai.indexOf(a.attr) - ai.indexOf(b.attr) || b.rarity - a.rarity || idx(a) - idx(b), race: (a, b) => ri.indexOf(a.race) - ri.indexOf(b.race) || b.rarity - a.rarity || idx(a) - idx(b),
    kana: (a, b) => !!S.chars[b.id] - !!S.chars[a.id] || (S.chars[a.id] ? a.name.localeCompare(b.name, 'ja') : idx(a) - idx(b)), own: (a, b) => !!S.chars[b.id] - !!S.chars[a.id] || idx(a) - idx(b) };
  return D.CHARS.filter(c => nameHit(c.id, zq)).sort(by[zsort]);
};
function more() {
  if (!msub) return menuView();
  const own = Object.keys(S.chars).length;
  const C = {
    zukan: `    <div class="card"><h2>図鑑 ${own}/${D.CHARS.length}</h2><div class="sub center">仲間を押すと、人物帳が読めます</div>${nameBox(zq)}<div class="row" style="margin:6px 0;align-items:center"><label class="fsel grow"><small>並び</small><select id="zsort">${[['rec', 'おすすめ配置'], ['added', '追加順'], ['attr', '属性別'], ['race', '種族別'], ['kana', '名前順'], ['own', '持っている順']].map(([k, n]) => `<option value="${k}" ${zsort === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div><div class="grid">${lazy(zukanList().map(c => { const o = S.chars[c.id]; return o ? card(c.id, o.stage, o.br, { tag: 'button', attrs: `data-prof="${c.id}"`, extra: obadge(c.id) })
      : `<div class="cell hidden r${c.rarity}"><div class="pic">${A.shadow(c.id)}</div><span class="st">${stars(c.rarity)}</span><span class="nm">？？？</span></div>`; }).join(''))}</div></div>`,
    ach: `${achCard()}`,
    bond: `    <div class="card"><h2>相性と組み合わせ</h2><div class="sub">紅→翠→蒼→紅（矢印の先に強い）。金と紫は互いに強い。同じ属性3体、または5色そろいで効果。</div>
      ${D.BONDS.map(b => b.secret && !S.secrets[b.name] ? `<div class="sub">・？？？：${b.secret}</div>` : `<div class="sub">・${b.name}：${b.need.every(n => S.chars[n]) ? b.need.map(n => D.charById(n).name).join('＋') : '？？？'}</div>`).join('')}</div>`,
    story: `    <div class="card" data-g="story"><h2>物語を読み返す</h2>${K.library(S).map((c, i) => `<div style="margin-top:8px"><b>${c.name}</b><div class="rws">${c.list.map((x, j) => `<button class="btn small" data-st="${i}-${j}">${x.title}</button>`).join('')}</div></div>`).join('') || '<div class="sub">出撃すると、ここで読み返せます</div>'}${S.myline ? `<div style="margin-top:10px"><b>あなたが書いた続き</b><p>${esc(S.myline)}</p><button class="btn small" id="rewrite">書き直す</button></div>` : K.reach(S) >= K.MAX_STAGE ? '<button class="btn pri wide" id="rewrite" style="margin-top:10px">続きの一行を書く</button>' : ''}</div>`,
    reader: (() => { const r = K.rkInto(S), nx = K.rkReward(r.lv + 1); return `<div class="card center" data-g="reader"><h2>読者ランク</h2><div class="big">Lv${r.lv}　${K.rkTitle(r.lv)}</div>
      ${r.need ? `<div class="meter"><i style="width:${r.xp / r.need * 100}%"></i></div><div class="sub">次のランクまで あと${f(r.need - r.xp)}（戦いに勝つと貯まります。初めて倒す相手は3倍）</div><div class="sub">次の報酬：${SHIORI(nx.shiori)}${nx.paper ? '　' + PAPER(nx.paper) : ''}${nx.sumi ? '　' + SUMI(nx.sumi) : ''}${nx.gp ? '　交換pt ' + f(nx.gp) : ''}</div>` : '<div class="sub">最高ランクです</div>'}</div>
      <div class="card"><h2>ランクの報酬</h2>${[5, 10, 20, 30, 40, 50, 75, 100].map(l => { const x = K.rkReward(l); return `<div class="shoprow"><div class="grow"><b>Lv${l}</b>　${K.rkTitle(l)}</div><div>${SHIORI(x.shiori)}${x.paper ? ' ' + PAPER(x.paper) : ''}${x.sumi ? ' ' + SUMI(x.sumi) : ''}${x.gp ? ' 交換pt ' + f(x.gp) : ''}</div></div>`; }).join('')}<div class="sub">5の倍数のランクで墨、10の倍数で交換ポイントも届きます。ほかのランクでも、上がるたびにしおりが届きます。</div></div>`; })(),
    launch: `<div class="card center" data-g="launch"><h2>配信記念</h2><div class="sub">配信を記念して、${D.LAUNCH.days}日のあいだ、毎日ごほうびが届きます。受け取りは1日1回。召喚の頁では、毎日1回、無料の10連（★3が6%）も引けます。</div><div class="big">いま ${K.launchDay(Date.now()) + 1}日目／${D.LAUNCH.days}日</div></div>
      <div class="card">${D.LAUNCH_LOGIN.map((v, i) => { const cur = i === K.launchDay(Date.now()), got = K.launchGot(S, i); return `<div class="shoprow"><div class="grow"><b>${i + 1}日目</b>${i === 6 || i === 13 ? '　<small>（特別）</small>' : ''}</div><div>${SHIORI(v)}</div>${got ? '<div class="sub">受取済み</div>' : cur ? `<button class="btn green small" data-lc="${i}">受け取る</button>` : '<div class="sub">' + (i < K.launchDay(Date.now()) ? '受取期限切れ' : 'まだ') + '</div>'}</div>`; }).join('')}</div>
      ${K.launchFreeReady(S, Date.now()) ? '<button class="btn pri wide" id="lfree">今日の無料10連を引く</button>' : '<div class="sub center">今日の無料10連は引きました</div>'}`,
    intro: `<div class="card center" data-g="intro"><h2>はじめの七日</h2><div class="sub">始めて七日のあいだ、毎日ひとつずつ開く目標です。達成したら受け取り。すべて受け取るとごほうび。いま ${K.introDay(S, Date.now())} 日目。</div>${K.introBonusOpen(S) ? `<button class="btn red wide" id="ibonus">ごほうびを受け取る（${SHIORI(D.INTRO_BONUS.shiori)}　${INK(D.INTRO_BONUS.ink)}）</button>` : ''}</div>
      ${[1, 2, 3, 4, 5, 6, 7].map(d => { const L = K.introList(S, Date.now()).filter(m => m.day === d); return `<div class="card"><h2>${d}日目${L[0].open ? '' : '　<small>（まだ開きません）</small>'}</h2>${L.map(m => `<div class="shoprow"><div class="grow"><b>${m.name}</b><div class="sub">${f(m.have)} / ${f(m.goal)}　${SHIORI(m.shiori)}</div></div>${m.got ? '<span class="sub">受取済</span>' : `<button class="btn green small" data-ic="${m.id}" ${m.open && m.done ? '' : 'disabled'}>受け取る</button>`}</div>`).join('')}</div>`; }).join('')}`,
    interlude: `<div class="card" data-g="inter"><h2>幕間</h2><div class="sub">★3と★2の仲間ひとりずつの、本編では語られない話。入手・最初の進化・最後の姿で一話ずつ開き、初めて読むたびにしおり${K.INTER_REWARD}。</div>
      <div class="grid">${lazy(Object.keys(D.INTER).map(id => { const o = S.chars[id], n = K.interOpen(S, id), r = K.interRead(S, id); return o ? `<div class="cell r${D.charById(id).rarity}" data-in="${id}"><div class="pic">${A.char(id, o.stage, o.br)}</div><span class="nm">${D.charById(id).name}</span><span class="in" style="background:${n > r ? '#d8323a' : '#2c2766'}">${r}/3${n > r ? '！' : ''}</span></div>` : `<div class="cell hidden r3"><div class="pic">${A.shadow(id)}</div><span class="nm">？？？</span></div>`; }).join(''))}</div></div>
      <div class="card" data-g="ssinter"><h2>季節の幕間</h2><div class="sub">季節イベントの話。どれか一つ勝つ・3段階すべて勝つ・年版を倒す、の三段階で開きます。</div>
      <div class="grid">${D.SEASONS.map(x => { const id = 'ss_' + x.id, n = K.interOpen(S, id), r = K.interRead(S, id); return `<div class="cell r3" data-in="${id}"><div class="pic"><img src="img/c/${x.boss.img}.webp" alt=""></div><span class="nm">${x.label}</span><span class="in" style="background:${n > r ? '#d8323a' : '#2c2766'}">${r}/3${n > r ? '！' : ''}</span></div>`; }).join('')}</div></div>`,
    rev: `    <div class="card" data-g="revcard"><h2>改訂版</h2><img class="emblem small" src="img/ui/bk_emblem.webp" alt="">${S.rev ? `<div><b class="ttl">${K.title(S)}</b>　第${S.rev + 1}版</div><div class="sub">永久の強化：攻撃と体力 +${Math.round(K.REV_BONUS * S.rev * 100)}%、巡回 +${Math.round(K.REV_IDLE * S.rev * 100)}%<br>${SUMI(S.sumi)}　朱入れした仲間 ${Object.values(S.chars).filter(o => o.shu).length}/${Object.keys(D.SHU).length}</div>
      <div class="sub">朱入れの対象で、いまいる仲間：${Object.keys(D.SHU).filter(id => S.chars[id]).map(id => D.charById(id).name).join('・')}${(k => k ? `（ほかに未入手が${k}体）` : '')(Object.keys(D.SHU).filter(id => !S.chars[id]).length)}</div>` : '<div class="sub">全編を読み終えると、仲間を連れたまま最初の頁から書き直せます</div>'}
      ${K.canRevise(S) ? '<button class="btn red wide" id="revise2" style="margin-top:8px">第' + (S.rev + 2) + '版を始める</button>' : ''}</div>
    ${S.tower ? `<div class="card center"><h2>果てなき書庫</h2><div>最高 <b>${S.tower}</b> 階${K.towerTitle(S.tower) ? `　<b class="ttl">${K.towerTitle(S.tower)}</b>` : ''}</div></div>` : ''}`,
    set: `<div class="card"><h2>遊び方と設定</h2><div class="row"><button class="btn small grow" id="replay">案内をもう一度</button><button class="btn small grow" id="lite">演出：${S.lite ? 'ひかえめ' : '派手'}</button></div><div class="row" style="margin-top:8px"><button class="btn small grow" id="autoset">勝ったら自動で次へ：${S.auto ? '入' : '切'}</button></div><div class="row" style="margin-top:8px"><button class="btn small grow" id="big">文字の大きさ：${S.big ? '大' : '標準'}</button></div><div class="row" style="margin-top:8px"><button class="btn small grow" id="bgm">音楽：${['切', '小', '大'][BGM.volume]}</button><button class="btn small grow" id="se">効果音：${['切', '小', '大'][SFX.volume]}</button></div><div class="sub">「ひかえめ」は光と揺れを減らし、電池の減りも抑えます。音が出ないときは、iPhoneの消音（マナーモード）を確かめてください</div> <button class="btn small wide" id="bugmemo" style="margin-top:8px">不具合メモをコピー</button>${K.redoOpen(S) ? '<button class="btn small wide" id="redo2" style="margin-top:8px">最初の召喚をやり直す</button>' : ''}</div>`,
    data: `<div class="card"><h2>データ</h2><div class="sub">自動で保存されます。機種変更や不具合に備えて、ときどきバックアップ（ファイル保存）してください。</div>
      <div class="row"><button class="btn small" id="exp">バックアップ</button><button class="btn small" id="imp">復元</button><button class="btn small" id="reset">最初から</button></div>
      <button class="btn small" id="gallery">絵の確認（試作用）</button>
      <div class="sub">版 ${D.VERSION}</div></div>`,
  };
  const PGD = { mats: '素材のインクと紙が手に入る。曜日で属性が変わる', trials: '属性・種族ごとのしおり飾りが手に入る', swarm: '小さな敵30体を、どれだけ早く一掃できるか', hidden: '物語の裏に隠れたボスたち' };
  C.pages = `<div class="card"><h2>頁</h2><div class="sub center">遊びたい頁をえらびます。ここは何度でも挑めます。</div></div>
    <div class="pgs">${PAGELIST().map(x => `<button class="btn wide pgbtn ${x.st === false ? 'lockd' : ''}" data-pg="${x.k}">${pic('ui_' + x.k, 'pgic')}<span class="grow"><b>${x.n}</b><small>${x.st === false ? x.lk : PGD[x.k]}</small></span>${x.st === false ? ic('key') : ''}</button>`).join('')}</div>`;
  C.profile = C.reader + `<div class="card center"><h2>主人公の力</h2><div class="sub">${esc(HERO().name)}の「書き換え」の段階を確かめます。</div><button class="btn small" id="abil">能力を見る</button></div>` + C.rev;
  const lg = (() => { const now = Date.now(), rd = K.loginReady(S, now); return `<div class="card center" data-g="login"><h2>ログインボーナス</h2><div class="sub">${rd ? '今日の分が受け取れます' : '今日の分は受け取り済みです'}（連続${S.login.streak}日・通算${S.login.total}日）</div>${rd ? '<button class="btn pri" id="lgo">受け取る</button>' : ''}</div>`; })();
  C.login = lg + (K.launchDay(Date.now()) >= 0 ? C.launch : '') + (K.introDone(S) ? '' : C.intro);
  $('#view').innerHTML = `<div class="pad"><div class="mhead sub"><button class="mbtn" id="mback">${backTo ? '◀ 戻る' : '◀ メニューへ'}</button><h1>${SUBS[msub]}</h1><span></span></div>${C[msub]}</div>`;
  $('#mback').onclick = () => { const b = backTo; if (b) { backTo = null; go(b); return; } msub = null; render(); $('#view').scrollTop = 0; };
  $('#view').querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { const it = PAGELIST().find(x => x.k === b.dataset.pg); if (it.st === false) lockInfo(it.lk); else it.go(); });
  const ab = $('#abil'); if (ab) ab.onclick = abilityPop;
  const lgo = $('#lgo'); if (lgo) lgo.onclick = () => { loginPopup(); };
  $$('#zsort').onchange = e => { zsort = e.target.value; render(); };
  bindNameSearch(() => zq, v => { zq = v; });
  $('#view').querySelectorAll('[data-prof]').forEach(b => b.onclick = () => profile(b.dataset.prof));
  const rw = $('#rewrite'); if (rw) rw.onclick = writeLine;
  const r2 = $('#revise2'); if (r2) r2.onclick = reviseAsk;
  const lib = K.library(S);
  const achGo = ids => { let t = 0; ids.forEach(i => t += K.achClaim(S, i)); if (!t) return; save(); const open = $('#view').scrollTop; render(); $('#view').scrollTop = open; SFX.claim(); SFX.reveal(2); popTop(innerWidth / 2, innerHeight * .4, SHIORI(t), 'crit'); };
  $('#view').querySelectorAll('[data-ach]').forEach(b => b.onclick = () => achGo([b.dataset.ach]));
  const aa = $('#achall'); if (aa) aa.onclick = () => achGo(K.achList(S).filter(a => a.done && !a.got).map(a => a.id));
  $('#view').querySelectorAll('[data-ic]').forEach(b => b.onclick = () => { if (K.introClaim(S, b.dataset.ic, Date.now())) { save(); SFX.unlock(); FX.confetti(50); drawTop(); render(); } });
  $('#view').querySelectorAll('[data-lc]').forEach(b => b.onclick = () => { if (K.launchClaim(S, Date.now())) { save(); SFX.unlock(); FX.confetti(70); drawTop(); render(); } });
  { const lf = $('#lfree'); if (lf) lf.onclick = () => { const r = K.launchFree(S, Date.now()); if (!r) return; save(); drawTop(); FX.rate = 1; FX.lite = !!S.lite; SHOW.summon(r, K.showPlan(r), { againOk: false, done: () => render(), again: () => render() }); }; }
  { const ib = $('#ibonus'); if (ib) ib.onclick = () => { if (K.introBonus(S)) { save(); SFX.epic(); FX.confetti(160); drawTop(); render(); } }; }
  $('#view').querySelectorAll('[data-in]').forEach(b => b.onclick = () => { const id = b.dataset.in, n = K.interOpen(S, id), ss = id.startsWith('ss_'), I = ss ? D.SSINTER[id.slice(3)] : D.INTER[id], c = ss ? { name: D.SEASONS.find(x => 'ss_' + x.id === id).name } : D.charById(id);
    const o = overlay(`<div class="card"><h2>${c.name}「${I[0]}」</h2><div class="rws">${[1, 2, 3].map(k => k <= n ? `<button class="btn small" data-p="${k}">${['一', '二', '三'][k - 1]}${K.interRead(S, id) >= k ? '' : ' <b class="mb">!</b>'}</button>` : `<button class="btn small" disabled>${['一', '二', '三'][k - 1]}・${ss ? (k === 2 ? '3段階すべて勝つと開く' : '年版を倒すと開く') : k === 2 ? '進化すると開く' : '最後の姿で開く'}</button>`).join('')}</div></div><button class="btn" id="c">閉じる</button>`);
    $('#c', o).onclick = closeOverlay;
    o.querySelectorAll('[data-p]').forEach(q => q.onclick = () => { const k = +q.dataset.p; closeOverlay(); story(c.name + '　' + I[0] + '（' + ['一', '二', '三'][k - 1] + '）', [I[k]], () => { const g = K.interMark(S, id, k - 1); save(); if (g) SFX.heal(); render(); }); });
  });
  $('#view').querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.st.split('-').map(Number), x = lib[i].list[j]; story(lib[i].name + '　' + x.title, x.lines); });
  { const r2 = $('#redo2'); if (r2) r2.onclick = redoAsk; }
  { const bm = $('#bugmemo'); if (bm) bm.onclick = () => { const t = bugMemo(); const done = () => { bm.textContent = 'コピーしました。連絡に貼りつけてください'; setTimeout(() => { bm.textContent = '不具合メモをコピー'; }, 2500); }; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(done).catch(() => { const o = overlay(`<div class="box"><h2>不具合メモ</h2><textarea readonly rows="9" style="width:100%">${esc(t)}</textarea><button class="btn pri wide" id="c">閉じる</button></div>`); $('#c', o).onclick = closeOverlay; $('textarea', o).select(); }); }; }
  $$('#replay').onclick = () => { go('home'); GUIDE.start(true); };
  $$('#autoset').onclick = () => { S.auto = !S.auto; save(); render(); };
  $$('#bgm').onclick = () => { S.bgm = (BGM.volume + 2) % 3; BGM.volume = S.bgm; SFX.unlock(); BGM.setVolume(S.bgm); save(); render(); };
  $$('#se').onclick = () => { SFX.volume = S.se = (SFX.volume + 2) % 3; save(); SFX.unlock(); setTimeout(() => SFX.levelUp(), 80); render(); };
  $$('#lite').onclick = () => { S.lite = !S.lite; save(); render(); };
  $$('#big').onclick = () => { S.big = !S.big; save(); render(); };
  $$('#gallery').onclick = () => { const o = overlay(`<div class="sub">組み込み済みの絵（ネタばれあり）</div><div class="grid" style="grid-template-columns:repeat(2,1fr)">${D.IMAGES.map(k => `<div class="card" style="padding:4px"><div style="height:150px"><img loading="lazy" src="img/c/${k}.webp" alt="${k}"></div></div>`).join('')}</div><button class="btn pri" id="c">閉じる</button>`);
    $('#c', o).onclick = closeOverlay; };
  $$('#exp').onclick = async () => {
    let code; try { code = await K.exportCodeZ(S); } catch (e) { code = K.exportCode(S); }
    const o = overlay(`<div>バックアップ：ファイルに保存すると、いちばん確実です</div><button class="btn pri" id="fsave">ファイルで保存</button><div class="sub">コードを控える場合（${K.fmt(code.length)}文字${code.startsWith('SK2:') ? '・圧縮ずみ' : ''}）</div><textarea rows="5" readonly>${code}</textarea><button class="btn" id="cp">コピー</button><button class="btn" id="c">閉じる</button><div id="msg"></div>`);
    $('#cp', o).onclick = e => { const t = $('textarea', o); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => e.target.textContent = 'コピーしました', () => e.target.textContent = '長押しでコピーしてください'); };
    $('#fsave', o).onclick = async () => {
      const name = K.backupName(Date.now()), file = new File([code], name, { type: 'text/plain' });
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); $('#msg', o).textContent = '保存しました。'; return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('#msg', o).textContent = 'ファイルを保存しました（' + name + '）。'; } catch (e) { $('#msg', o).textContent = 'ファイルにできませんでした。コードをコピーしてください。'; }
    };
    $('#c', o).onclick = closeOverlay; };
  $$('#imp').onclick = () => { const o = overlay(`<div>バックアップを読み込み（今のデータは上書き）</div><label class="btn pri" style="display:block;text-align:center">ファイルを選ぶ<input type="file" id="ff" accept=".skbak,.txt,text/plain" style="display:none"></label><div class="sub">またはコードを貼り付け</div><textarea rows="5"></textarea><button class="btn pri" id="ok">コードを読み込む</button><button class="btn" id="c">閉じる</button><div id="msg"></div>`);
    const load = async text => { try { const s = await K.importCodeZ(text, Date.now()); if (!s.hero) throw 0; S = s; save(); closeOverlay(); go('home'); } catch (e) { $('#msg', o).textContent = e && e.message === 'nozip' ? 'この端末では圧縮コードを読めません。ファイルか古い形式のコードを使ってください。' : 'データを読めませんでした。全部コピーできているか、ファイルが正しいか確認してください。'; } };
    $('#ok', o).onclick = () => load($('textarea', o).value);
    $('#ff', o).onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => load(String(r.result)); r.onerror = () => { $('#msg', o).textContent = 'ファイルを読めませんでした。'; }; r.readAsText(f); };
    $('#c', o).onclick = closeOverlay; };
  $$('#reset').onclick = () => { const o = overlay(`<div class="big" style="font-size:20px">本当に最初からにしますか？</div><div>仲間もすべて消えます。</div><button class="btn red" id="y">消して最初から</button><button class="btn pri" id="n">やめる</button>`);
    $('#y', o).onclick = () => { GUIDE.stop(); S = K.newState(Date.now()); save(); closeOverlay(); intro(); };
    $('#n', o).onclick = closeOverlay; };
}

// ---- タイトル（起動のたびに最初に出す。タップでホームへ） ----
function titleScreen() {
  titleUp = true; BGM.play('title');
  const n = D.NOTES[0];
  const o = overlay(`<div class="tscr">${K.reach(S) >= K.MAIN_MAX ? '<img class="whale tem" src="img/ui/whale.webp" alt="">' : '<img class="emblem tem" src="img/ui/bk_emblem.webp" alt="">'}<div class="logo tlogo">セカイ改稿録</div><div class="tsub">${esc(HERO().name || '')}${S.rev ? `　${K.title(S)}　第${S.rev + 1}版` : ''}</div>
    <div class="ttap">タップしてはじめる</div>
    <button class="btn small tnews" id="tnews">おしらせ${K.newsCount ? '' : ''}</button><div class="tpanel" id="tpanel" hidden><b>v${n[0]}（${n[1]}）</b>${n[2].map(x => `<div class="sub">・${x}</div>`).join('')}</div>
    <div class="tver">Ver.${D.VERSION}</div></div>`, 'title');
  const start = () => { titleUp = false; closeOverlay(); SFX.unlock && SFX.unlock(); render(); if (!S.seen.tut) GUIDE.start(S.pulls > 0); };
  o.onclick = e => { if (e.target.closest('#tnews')) { const p = $('#tpanel', o); p.hidden = !p.hidden; return; } if (e.target.closest('#tpanel')) return; start(); };
}
// ---- はじめ ----
function intro() {
  let gender = 'm';
  const draw = (name = '') => {
    const o = overlay(`<img class="emblem" src="img/ui/bk_emblem.webp" alt=""><div class="logo">セカイ改稿録</div><div>主人公を選んでください</div>
      <div class="row" style="align-items:stretch">${['m', 'f'].map(x => `<button class="btn grow ${gender === x ? 'pri' : ''}" data-g="${x}"><div style="height:120px">${A.hero(x, 0)}</div>${x === 'm' ? '男の子' : '女の子'}</button>`).join('')}</div>
      <input maxlength="8" placeholder="名前（8文字まで）" value="${esc(name)}"><button class="btn red" id="ok">はじめる</button>`);
    o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { gender = b.dataset.g; draw($('input', o).value); });
    $('#ok', o).onclick = () => { S.hero = { g: gender, name: $('input', o).value.trim() || (gender === 'm' ? 'ツヅル' : 'シオリ') }; save(); closeOverlay(); go('home');
      story('はじまり', ['或帰り途の事。見馴れた品々の上に、短い「説明文」が浮かんでいるのを、あなたは見た。', 'あなたの力は、その文を一字だけ書き換える「改稿」である。', '先ずは仲間と出撃するがよい。栞は十分にある。召喚すれば、仲間も殖えるであろう。'], () => GUIDE.start()); };
  };
  draw();
}

// ---- 起動 ----
K.accrue(S, Date.now());
SFX.volume = S.se === 0 || S.se === 1 ? S.se : 2;
BGM.volume = S.bgm === 0 || S.bgm === 1 ? S.bgm : 2;
GUIDE.init({ state: () => S, save: () => save() });
if (S.hero && !S.seen.tut && S.cleared > 0) { S.seen.tut = 1; save(); }
if (!S.hero) { S.hero = { g: 'm', name: '' }; render(); S.hero = null; intro(); } else { titleUp = true; render(); titleScreen(); }
setInterval(() => { K.accrue(S, Date.now()); if (S.hero) save(); if (tab === 'home' && $('#overlay').hidden) drawTabs(); }, 5000);
PRESS.init({ info: pressInfo, drop: pressDrop, canDrag: el => tab === 'team' && !sel && !!el.closest('[data-slot], [data-id]') });
// 長押しで画像の保存などのメニューを出さない
document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { K.accrue(S, Date.now()); if (S.hero) save(); if (!document.hidden && tab === 'home' && S.hero) render(); });
window.addEventListener('pagehide', () => { K.accrue(S, Date.now()); if (S.hero) save(); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1')) {
  const sw = navigator.serviceWorker;
  let had = !!sw.controller, reloaded = false;
  // 新しい版に切り替わったら読み直す（戦闘中は次に開いたときに反映）
  sw.addEventListener('controllerchange', () => { if (had && !reloaded && tab !== 'battle') { reloaded = true; location.reload(); } had = true; });
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
  // 画面が落ち着いてから、残りの絵を保存してもらう
  const fill = () => sw.ready.then(r => r.active && r.active.postMessage('art')).catch(() => {});
  setTimeout(fill, 2500); sw.addEventListener('controllerchange', () => setTimeout(fill, 2500));
}
window.__game = { get S() { return S; }, render, go, story, startBattle };
})();
