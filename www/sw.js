/* Çevrimdışı oynama: önce ağ, olmazsa önbellek. */
const C = 'kul-1', F = ['./', 'style.css', 'manifest.json', 'fonts/jersey-latin.woff2', 'fonts/jersey-latin-ext.woff2', 'icons/icon-180.png', ...['sprites', 'data', 'audio', 'game', 'render', 'ui', 'main'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kul-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
