/* Modo sin internet de la caja: primero intenta traer la versión nueva
   y, si no hay internet o tarda más de 3 segundos, abre la guardada. */
const CACHE = 'caja-2026.12.11-1716';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'icono-maskable.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('caja-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(responder(e, r));
});

async function responder(e, r) {
  const cache = await caches.open(CACHE);
  const clave = r.mode === 'navigate' ? './' : r;
  const red = fetch(r).then((resp) => {
    if (resp && resp.ok) cache.put(clave, resp.clone());
    return resp;
  });
  e.waitUntil(red.catch(() => {}));
  try {
    return await Promise.race([red, new Promise((_, no) => setTimeout(() => no(new Error('lento')), 3000))]);
  } catch (err) {
    const guardada = await cache.match(clave, { ignoreSearch: true });
    return guardada || red;
  }
}
