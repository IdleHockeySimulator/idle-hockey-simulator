const CACHE='idle-hockey-v4.00';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./data/player-database-2026-27.js','./data/player-updates-2026-27.js','./data/khl-calendar-2026-27.js','./assets/clubs/37.webp','./assets/clubs/34.webp','./assets/clubs/190.webp','./assets/clubs/418.webp','./assets/clubs/53.webp','./assets/clubs/54.webp','./assets/clubs/54.png','./assets/clubs/198.webp','./assets/clubs/71.webp','./assets/clubs/38.webp','./assets/clubs/29.webp','./assets/clubs/25.webp','./assets/clubs/2.webp','./assets/clubs/719.webp','./assets/clubs/207.webp','./assets/clubs/66.webp','./assets/clubs/1.webp','./assets/clubs/56.webp','./assets/clubs/24.webp','./assets/clubs/451.webp','./assets/clubs/7.webp','./assets/clubs/26.webp','./assets/clubs/568.webp'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>Promise.all(CORE.map(url=>cache.add(url).catch(error=>console.warn('IHS cache skipped:',url,error)))))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith('idle-hockey-')&&key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('message',event=>{
  if(event.data==='SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;

  // Always fetch the app shell from the network first; use cache only offline.
  if(req.mode==='navigate'||req.destination==='document'){
    event.respondWith(
      fetch(req,{cache:'no-store'}).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE).then(cache=>cache.put('./index.html',copy));
        }
        return response;
      }).catch(()=>caches.match('./index.html').then(cached=>cached||caches.match('./')))
    );
    return;
  }

  event.respondWith(
    fetch(req,{cache:'no-store'}).then(response=>{
      if(response.ok){
        const copy=response.clone();
        caches.open(CACHE).then(cache=>cache.put(req,copy));
      }
      return response;
    }).catch(()=>caches.match(req))
  );
});
