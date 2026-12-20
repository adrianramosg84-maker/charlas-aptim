/**
 * service-worker.js v76
 * APTIM PERÚ S.A.C.
 */

const CACHE_NAME = 'charlas-aptim-v78';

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

// Instalar — cachear archivos esenciales
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ARCHIVOS).catch(e => console.warn('Cache parcial:', e)))
      .then(() => self.skipWaiting())
  );
});

// Activar — borrar TODOS los cachés anteriores y reclamar clientes inmediatamente
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => {
          console.log('Borrando caché viejo:', k);
          return caches.delete(k);
        })
      ))
      .then(() => self.clients.claim())
      .then(() => {
        // Notificar a todos los clientes que se actualicen
        return self.clients.matchAll({ type: 'window' }).then(clients => {
          clients.forEach(client => client.postMessage({ tipo: 'SW_ACTUALIZADO', version: CACHE_NAME }));
        });
      })
  );
});

// Fetch — red primero, caché como respaldo
// Para archivos estáticos (CSS, JS, assets) usa caché primero si está disponible
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Para archivos estáticos (CSS, JS, assets, fonts) — caché primero
  const esEstatico = url.pathname.match(/\.(css|js|png|jpg|svg|pdf|woff|woff2|ico)$/);

  if (esEstatico) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        // Actualizar en segundo plano
        const fetchPromise = fetch(event.request).then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => null);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // Para HTML — red primero, caché como respaldo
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
