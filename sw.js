const CACHE='idle-hockey-v3.28';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./data/league-rosters-2026-27.js','./data/khl-calendar-2026-27.js','./assets/clubs/37.png','./assets/clubs/34.png','./assets/clubs/190.png','./assets/clubs/418.png','./assets/clubs/53.png','./assets/clubs/54.png','./assets/clubs/198.png','./assets/clubs/71.png','./assets/clubs/38.png','./assets/clubs/29.png','./assets/clubs/25.png','./assets/clubs/2.png','./assets/clubs/719.png','./assets/clubs/207.png','./assets/clubs/66.png','./assets/clubs/1.png','./assets/clubs/56.png','./assets/clubs/24.png','./assets/clubs/451.png','./assets/clubs/7.png','./assets/clubs/26.png','./assets/clubs/568.png'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(CORE))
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
