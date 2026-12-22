// Medident Photo Studio: works offline after the first visit. Page: network first; library files: cache first.
const C = 'mps-v2';
const CORE = ['/studio', '/studio/manifest.webmanifest', '/studio/icon-192.png', '/studio/icon-512.png',
  '/studio/lib/flashraw/browser.js', '/studio/lib/flashraw/core.js', '/studio/lib/flashraw/errors.js', '/studio/lib/flashraw/flashraw_bindgen.js',
  '/studio/lib/flashraw/threads.js', '/studio/lib/flashraw/worker-entry.browser.js', '/studio/lib/flashraw/worker-protocol.js', '/studio/lib/flashraw/worker.browser.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/studio')) return;
  if (e.request.mode === 'navigate' || u.pathname === '/studio' || u.pathname.endsWith('.html')) {
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put('/studio', k)); return r; }).catch(() => caches.match('/studio')));
    return; }
  e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; })));
});
