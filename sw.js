// 公開のたびに VERSION を js/data.js の D.BUILD と同じ値へ上げる（このファイルが変わらないと iPhone が更新に気づかないことがある）
const VERSION = '1.1.2.2';
importScripts('js/data.js?v=' + VERSION, 'js/artrev.js?v=' + VERSION);
const CACHE = 'kaikou-' + VERSION;
// 絵は版が上がっても残す。中身が変わった絵だけ取り直す（印は js/artrev.js）
const ART = 'kaikou-art';
const CORE = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/lore.js', 'js/lore2.js', 'js/inter.js', 'js/inter2.js', 'js/inter1.js', 'js/skill.js', 'js/balance.js', 'js/core.js', 'js/next.js', 'js/hid9.js', 'js/a113.js', 'js/mo01.js', 'js/art.js', 'js/scene.js', 'js/sfx.js', 'js/bgm.js', 'js/fx.js', 'js/show.js', 'js/guide.js', 'js/press.js', 'js/sig.js', 'js/ui.js', 'fonts/gothic.woff', 'fonts/mincho.woff', 'manifest.webmanifest', 'img/ui/ui_summon.webp', 'img/ui/ui_battle.webp', 'img/ui/ui_mats.webp', 'img/ui/ui_trials.webp', 'img/ui/ui_swarm.webp', 'img/ui/ui_hidden.webp', 'img/ui/ui_tower.webp', 'img/ui/ui_team.webp', 'img/ui/ui_charm.webp', 'img/ui/ui_shop.webp', 'img/ui/ui_quest.webp', 'img/ui/ui_expl.webp', 'img/ui/ui_zukan.webp', 'img/ui/ui_person.webp', 'img/ui/ui_bond.webp', 'img/ui/ui_story.webp', 'img/ui/ui_ach.webp', 'img/ui/ui_sched.webp', 'img/ui/ui_bell.webp', 'img/ui/ui_menu.webp', 'img/ui/ui_rev.webp', 'img/ui/ui_set.webp', 'img/ui/ui_data.webp', 'img/ui/ui_event.webp', 'img/ui/ui_descent.webp', 'img/ui/ui_season.webp', 'img/ui/ui_interlude.webp', 'img/ui/ui_helper.webp', 'img/ui/ui_reset.webp', 'img/ui/ui_home.webp', 'img/ui/ic_ink.webp', 'img/ui/ic_paper.webp', 'img/ui/ic_shiori.webp', 'img/ui/ic_power.webp', 'img/ui/ic_sumi.webp', 'img/ui/bk_emblem.webp', 'img/ui/ic_key.webp', 'img/ui/bk_silver.webp', 'img/ui/bk_gold.webp', 'img/ui/bk_rainbow.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
const fresh = f => new Request(f, { cache: 'reload' });
const base = new URL('./', self.location).href;
const artKey = f => base + f + '?h=' + (self.ART_REV[f] || '0');
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(CORE.map(fresh));
  await self.skipWaiting();
})));
// 前の版が保存した絵を引き継ぐ（通信し直さない）
async function adopt(name) {
  const old = await caches.open(name), art = await caches.open(ART);
  for (const req of await old.keys()) {
    const f = req.url.slice(base.length).split('?')[0];
    if (self.ART_REV[f] && !(await art.match(artKey(f)))) { const res = await old.match(req); if (res) await art.put(artKey(f), res); }
  }
}
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) {
    if (!k.startsWith('kaikou-') || k === CACHE || k === ART) continue;
    try { await adopt(k); } catch (err) { /* 引き継げなくても、あとで取り直せる */ }
    await caches.delete(k);
  }
  const art = await caches.open(ART), live = new Set(Object.keys(self.ART_REV).map(artKey));
  await Promise.all((await art.keys()).filter(r => !live.has(r.url)).map(r => art.delete(r)));
  await self.clients.claim();
})()));
async function artFile(f) {
  const art = await caches.open(ART), hit = await art.match(artKey(f));
  if (hit) return hit;
  const res = await fetch(fresh(base + f));
  if (res.ok) await art.put(artKey(f), res.clone()).catch(() => {});
  return res;
}
// まだ持っていない絵を、遊んでいる裏で少しずつ保存する（圏外でも遊べるように）
async function fill() {
  const art = await caches.open(ART), have = new Set((await art.keys()).map(r => r.url));
  const todo = Object.keys(self.ART_REV).filter(f => !have.has(artKey(f)));
  for (let i = 0; i < todo.length; i += 4) await Promise.allSettled(todo.slice(i, i + 4).map(artFile));
}
self.addEventListener('message', e => { if (e.data === 'art') e.waitUntil(fill()); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const f = url.href.slice(base.length).split('?')[0];
  if (self.ART_REV[f]) { e.respondWith(artFile(f)); return; }
  const keep = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; };
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }));
  // 字は保存分を優先。画面とプログラムは通信できれば最新、できなければ保存分
  if (url.pathname.includes('/fonts/')) { e.respondWith(saved().then(hit => hit || fetch(e.request).then(keep))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => res.ok ? keep(res) : saved().then(hit => hit || res), () => saved()));
});
