const CACHE='idle-hockey-v4.96';
const CORE=['./','./index.html','./manifest.webmanifest','./landscape.css','./icon.svg','./data/player-database-2026-27.js','./data/player-updates-2026-27.js','./data/khl-calendar-2026-27.js','./assets/clubs/37.webp','./assets/clubs/34.webp','./assets/clubs/190.webp','./assets/clubs/418.webp','./assets/clubs/53.webp','./assets/clubs/54.webp','./assets/clubs/54.png','./assets/clubs/198.webp','./assets/clubs/71.webp','./assets/clubs/38.webp','./assets/clubs/29.webp','./assets/clubs/25.webp','./assets/clubs/2.webp','./assets/clubs/719.webp','./assets/clubs/207.webp','./assets/clubs/66.webp','./assets/clubs/1.webp','./assets/clubs/56.webp','./assets/clubs/24.webp','./assets/clubs/451.webp','./assets/clubs/7.webp','./assets/clubs/26.webp','./assets/clubs/568.webp','./assets/club-logos/admiral-vladivostok-logo.png','./assets/club-logos/ak-bars-kazan.png','./assets/club-logos/amur-khabarovsk-logo.png','./assets/club-logos/avangard-omsk-logo.png','./assets/club-logos/avtomobilist-yekatinburg-logo.png','./assets/club-logos/avto-yekatinburg-logo.png','./assets/club-logos/barys-astana-logo.png','./assets/club-logos/cska-moskva-logo.png','./assets/club-logos/dinamo-minsk-logo.png','./assets/club-logos/dinamo-moskva-logo.png','./assets/club-logos/hc-sochi-logo.png','./assets/club-logos/lada-togliatti-logo.png','./assets/club-logos/lokomotiv-yaroslavl-logo.png','./assets/club-logos/metallurg-magnitogorsk-logo.png','./assets/club-logos/neftekhimik-nizhnekamsk-logo.png','./assets/club-logos/salavat-yulayev-ufa-logo.png','./assets/club-logos/severstal-cherepovets-logo.png','./assets/club-logos/shankhaiskiye-drakony-logo.png','./assets/club-logos/sibir-novosibirsk-logo.png','./assets/club-logos/ska-sankt-peterburg-logo.png','./assets/club-logos/spartak-moskva-logo.png','./assets/club-logos/torpedo-nizhniy-novgorod-logo.png','./assets/club-logos/traktor-chelyabinsk-logo.png','./assets/club-logos/kubok-pervykh-logo.png','./assets/club-logos/kubok-pervykh.png','./assets/club-logos/avtomobilist-yekatinburg-kubok-pervykh-logo.png','./assets/club-logos/cska-moskva-kubok-pervykh-logo.png','./assets/club-logos/cska-moskva-kubok-pervykh-2-logo.png','./assets/club-logos/dinamo-moskva-kubok-pervykh-logo.png','./assets/club-logos/dinamo-moskva-kubok-pervykh-2-logo.png','./assets/club-logos/ska-sankt-peterburg-kubok-pervykh-logo.png','./assets/club-logos/ska-sankt-peterburg-kubok-pervykh-2-logo.png','./assets/club-logos/spartak-moskva-kubok-pervykh-logo.png','./assets/club-logos/spartak-moskva-kubok-pervykh-2-logo.png','./assets/club-logos/torpedo-nizhniy-novgorod-kubok-pervykh-logo.png','./assets/club-logos/torpedo-nizhniy-novgorod-kubok-pervykh-2-logo.png','./assets/players/Photos/khl-adamchuk-kirill.png','./assets/players/Photos/khl-afanasyev-yegor-yu.png','./assets/players/Photos/khl-burlaka-gleb.png','./assets/players/Photos/khl-cecconi-joseph.png','./assets/players/Photos/khl-chistyakov-semyon.png','./assets/players/Photos/khl-dolzhenkov-kirill.png','./assets/players/Photos/khl-gulyayev-mikhail.png','./assets/players/Photos/khl-ibragimov-marsel.png','./assets/players/Photos/khl-ilyenko-artyom.png','./assets/players/Photos/khl-kashnikov-yevgeniy.png','./assets/players/Photos/khl-lajoie-maxime.png','./assets/players/Photos/khl-leivo-joshua.png','./assets/players/Photos/khl-mcleod-michael.png','./assets/players/Photos/khl-okulov-konstantin.png','./assets/players/Photos/khl-paquette-cedric.png','./assets/players/Photos/khl-ponomaryov-vasiliy.png','./assets/players/Photos/khl-poturalski-andrew.png','./assets/players/Photos/khl-prokhorkin-nikolay.png','./assets/players/Photos/khl-rashevskiy-dmitriy.png','./assets/players/Photos/khl-reingardt-ilya.png','./assets/players/Photos/khl-serebryakov-nikita.png','./assets/players/Photos/khl-sharipzyanov-damir.png','./assets/players/Photos/khl-starikov-lev.png','./assets/players/Photos/khl-volkov-aleksandr-v.png','./assets/players/Photos/khl-yakupov-nail.png','./assets/players/Photos/knl-prosvetov-ivan.png','./assets/twemoji-flags/1f1e7-1f1ec.svg','./assets/twemoji-flags/1f1f0-1f1ff.svg','./assets/twemoji-flags/1f1e8-1f1e6.svg','./assets/twemoji-flags/1f1f3-1f1f1.svg','./assets/twemoji-flags/1f1f3-1f1f4.svg','./assets/twemoji-flags/1f1f7-1f1fa.svg','./assets/twemoji-flags/1f1fa-1f1f8.svg','./assets/twemoji-flags/1f1f8-1f1f0.svg','./assets/twemoji-flags/1f1eb-1f1f7.svg','./assets/twemoji-flags/1f1ed-1f1f7.svg','./assets/twemoji-flags/1f1e8-1f1ff.svg','./assets/twemoji-flags/1f1f8-1f1ea.svg','./assets/twemoji-flags/1f1e7-1f1fe.svg'];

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
        const injected=html.includes('landscape.css')?html:html.replace('</head>','<link rel="stylesheet" href="./landscape.css?v=1"></head>');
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
