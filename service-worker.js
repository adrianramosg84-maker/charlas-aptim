/**
 * service-worker.js v72
 * APTIM PERÚ S.A.C.
 */

const CACHE_NAME = 'charlas-aptim-v75';

const ARCHIVOS = [
  './',
  './index.html',
  './registro.html',
  './cierre.html',
  './historial.html',
  './personal.html',
  './configuracion.html',
  './manifest.json',
  './css/styles.css',
  './js/app.js',
  './js/firestore.js',
  './js/firma.js',
  './js/scanner.js',
  './js/pdf.js',
  './js/pdf-lib.min.js',
  './assets/formato_v2.pdf',
  './assets/logo.png',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

// Instalar — cachear archivos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ARCHIVOS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

// Activar — borrar cachés viejos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch — red primero, caché como respaldo
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.tipo === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
