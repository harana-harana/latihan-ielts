/* Service worker Latihan IELTS: selalu ambil versi terbaru; simpanan dipakai saat offline. Rekaman tidak disimpan otomatis. */
const VERSI = 'latihan-ielts-v2';
const INTI = ['./', 'index.html', 'style.css', 'config.js', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('latihan-ielts') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp3')) return;
  e.respondWith(fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(VERSI).then(a => a.put(r, c)) } return x }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
