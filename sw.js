// Service worker: permite usar el juego sin conexión tras la primera visita.
// Archivos propios: primero red (siempre ves la última versión), caché si no hay conexión.
const CACHE = 'backrooms-v18';
const LOCAL = ['./', 'index.html', 'style.css', 'main.js', 'textures.js', 'models.js', 'gen.js', 'entities.js', 'items.js', 'level0.js', 'level0_1.js', 'level0_2.js', 'level0_3.js', 'level0_11.js', 'level1.js', 'manila.js', 'level2.js', 'the_hub.js', 'level13.js', 'level27.js', 'level_m1.js', 'level427.js', 'level0_4.js', 'level0_5.js', 'level0_6.js', 'level0_7.js', 'level0_8.js', 'level37.js', 'level44.js', 'level46.js', 'level113.js', 'level188.js', 'level232.js', 'level262.js', 'level313.js', 'level421.js', 'level38.js', 'void.js', 'mapa.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  // Si falta algún archivo, no se rompe la instalación
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(LOCAL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const guardar = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
  return res;
};
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const propio = new URL(r.url).origin === location.origin;
  e.respondWith(propio
    ? fetch(r).then(res => guardar(r, res)).catch(() => caches.match(r).then(h => h || caches.match('index.html')))
    : caches.match(r).then(h => h || fetch(r).then(res => guardar(r, res))));
});
