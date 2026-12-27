/* Nodnarb · service worker: offline play, and updates when there is a connection (from the games' www/sw.js).
   A game is index.html (the code) plus the files in a/ (pictures, named after their contents). The saved copy opens
   at once, with or without a connection. A copy is always saved whole: every file in a/ first, index.html last, so
   a cut download never breaks the game. An update downloads only the files that changed, in the background, and is
   used the next time the game is opened. */
const CACHE = 'NB_GAME_ID-v1';
const SMALL = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const HTML = { 'Content-Type': 'text/html; charset=utf-8' };
const saved = () => caches.open(CACHE).then(c => c.match('index.html'));
let saving = null;
function save() {
  if (saving) return saving;
  saving = fetch('index.html', { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.text(); }).then(async t => {
    const c = await caches.open(CACHE), need = [...t.matchAll(/<script src="(a\/[0-9a-f]+\.js)">/g)].map(m => m[1]);
    let i = 0;
    const one = async () => { while (i < need.length) { const u = need[i++]; if (await c.match(u)) continue; const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, new Response(await r.blob(), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } })); } };
    await Promise.all([one(), one(), one(), one()]);
    const old = await c.match('index.html').then(r => r ? r.text() : '');
    await c.put('index.html', new Response(t, { headers: HTML }));
    const v = (/window\.NB_BUILD='([^']*)'/.exec(t) || [])[1] || '';
    await c.put('saved-version', new Response(v));
    for (const q of await c.keys()) { const m = /a\/[0-9a-f]+\.js$/.exec(new URL(q.url).pathname); if (m && !need.includes(m[0]) && old.indexOf(m[0]) < 0) await c.delete(q); }
  });
  const done = () => { saving = null; };
  saving.then(done, done);
  return saving;
}
/* is there a newer build than the saved one? (version.txt always comes straight from the network) */
async function check() {
  const c = await caches.open(CACHE), have = await c.match('saved-version').then(r => r ? r.text() : '');
  const v = await fetch('version.txt', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').catch(() => '');
  if (v.trim() && v.trim() !== have.trim()) await save();
}
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SMALL)).catch(() => null).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); saved().then(r => r || save()).catch(() => null); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.url.indexOf('version.txt') >= 0) return;
  if (req.mode === 'navigate' || req.url.indexOf('/index.html') >= 0) {
    e.respondWith(saved().then(r => r || fetch(req)));
    e.waitUntil(saved().then(r => r ? check() : save()).catch(() => null));
  } else e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
