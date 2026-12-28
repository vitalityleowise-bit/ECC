'use strict';
/* Lien Internet (iPhone) : garde l'application sur l'appareil pour qu'elle s'ouvre sans Internet,
   et sert la mise à jour que la page a reçue et vérifiée (21-web.js). Les données ne passent pas ici. */
const CACHE = 'unie-muso-1';
const PAGE = './';
const FILES = [PAGE, 'manifest.webmanifest', 'logo-192.png', 'logo-512.png'];

async function readMeta(c) { const r = await c.match('maj-info'); return r ? r.json() : { v: '', shell: '', essais: 0, refus: '' }; }
function writeMeta(c, m) { return c.put('maj-info', new Response(JSON.stringify(m))); }
function newer(a, b) { const x = String(a).split('.').map(Number); const y = String(b).split('.').map(Number); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; }
/* Page du serveur : relue en arrière-plan, sans rien télécharger si elle n'a pas changé */
async function refresh(c) {
  const r = await fetch(PAGE, { cache: 'no-cache' }); if (!r.ok) return null;
  const text = await r.clone().text(); const v = (text.match(/const APP_VERSION = '([\d.]+)'/) || [])[1]; if (!v) return null;
  await c.put(PAGE, r.clone()); const m = await readMeta(c); if (m.shell !== v) await writeMeta(c, Object.assign(m, { shell: v })); return r;
}
async function openPage(event) {
  const c = await caches.open(CACHE); const m = await readMeta(c);
  if (m.v) {
    if (newer(m.v, m.shell) && m.essais < 3) { const r = await c.match('maj-page'); if (r) { await writeMeta(c, Object.assign(m, { essais: m.essais + 1 })); event.waitUntil(refresh(c).catch(() => {})); return r; } }
    await c.delete('maj-page'); await writeMeta(c, Object.assign(m, { refus: m.essais >= 3 ? m.v : m.refus, v: '', essais: 0 }));
  }
  const kept = await c.match(PAGE); if (kept) { event.waitUntil(refresh(c).catch(() => {})); return kept; }
  return (await refresh(c)) || fetch(event.request);
}
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => Promise.all([refresh(c)].concat(FILES.slice(1).map((f) => c.add(f)))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.startsWith('/__')) return;
  if (e.request.mode === 'navigate') { e.respondWith(openPage(e)); return; }
  const f = u.pathname.split('/').pop(); if (FILES.includes(f)) e.respondWith(caches.match(f).then((r) => r || fetch(e.request)));
});
