/* JOMATH service worker. Lessons, questions and updates always come from the live site; nothing of them is kept here.
   Its one job: when the phone has no internet, show offline.html instead of the browser's error page.
   (A+ Maths Hub lives on the same web address, so only caches that start with "jomath-app-" are touched.) */
const P = 'jomath-app-', C = P + '1', OFF = 'offline.html';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add(new Request(OFF, { cache: 'reload' })))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(async x => { const c = await caches.open(C), r = await c.match(OFF); if (r) return r; throw x; }));
});
