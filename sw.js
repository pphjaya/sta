/* versi f127761e */
const C = 'sta-f127761e', BIG = 'sta-kamus';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.all([
  caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(u => new Request(u, {cache:'reload'})))),
  caches.open(BIG).then(async c => await c.match('eng-traineddata.gz.txt') || c.add('eng-traineddata.gz.txt'))])); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sta-') && x !== C && x !== BIG).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('uji.html')) return;
  if (u.pathname.endsWith('eng-traineddata.gz.txt')) return e.respondWith(caches.match('eng-traineddata.gz.txt').then(r => r || fetch(e.request)));
  const key = e.request.mode === 'navigate' ? './' : e.request;
  /* versi terbaru bila ada internet; sinyal lemah atau tidak ada: pakai yang tersimpan */
  e.respondWith((async () => { const c = await caches.open(C), old = await c.match(key, {ignoreSearch:true});
    const net = fetch(e.request, {cache:'no-cache'}).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!old) return net;
    return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]); })()); });
