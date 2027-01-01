/* Volle Röhre 6.9 ist umgezogen: räumt das früher gespeicherte Spiel vom Gerät und meldet sich ab. Spielstände und die 7.0 bleiben unberührt */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^lidschlag6-/.test(x)).map(x=>caches.delete(x)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(c=>Promise.all(c.filter(x=>!/\/(volle-roehre-7|artbook)\//.test(x.url)).map(x=>x.navigate(x.url).catch(()=>{}))))));
