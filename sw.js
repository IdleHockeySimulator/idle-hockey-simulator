const CACHE='idle-hockey-v0.1.9';
const CORE=['./','./index.html','./manifest.webmanifest','./landscape.css?v=4','./icon.svg','./data/player-database-2026-27.js','./js/player-portraits.js'];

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
      fetch(req,{cache:'no-store'}).then(async response=>{
        if(!response.ok)return response;
        const html=await response.text();
        const injected=html.includes('landscape.css')?html:html.replace('</head>','<link rel="stylesheet" href="./landscape.css?v=3"></head>');
        const headers=new Headers(response.headers);
        headers.delete('content-length');headers.delete('content-encoding');
        const result=new Response(injected,{status:response.status,statusText:response.statusText,headers});
        caches.open(CACHE).then(cache=>cache.put('./index.html',result.clone()));
        return result;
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
