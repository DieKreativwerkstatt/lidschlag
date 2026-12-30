// Sendepause: löscht das gespeicherte Spiel auch auf Handys, auf denen es schon installiert ist
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lidschlag-')).map(x=>caches.delete(x)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(c=>Promise.all(c.map(x=>x.navigate(x.url))))));
