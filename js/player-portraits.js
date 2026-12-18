(()=>{
'use strict';
const PHOTO_FILES=['alikin-yevgeni',
  'amirbekov-dzhelal-ad-din',
  'barabanov-aleksandr',
  'blacker-jesse',
  'boyarkin-nikita',
  'bulavchuk-oskar',
  'busugin-yaroslav',
  'camara-anthony',
  'chernikov-yegor',
  'chezganov-yegor',
  'clague-kale',
  'denezhkin-maksim',
  'der-arguchintsev-semyon',
  'galkin-vladimir',
  'golyshev-anatoliy',
  'gorbunov-roman-s',
  'grass-mikhail',
  'grman-mario',
  'gross-jordan',
  'guschin-danil',
  'ibragimov-semyon',
  'kadeikin-aleksandr',
  'karpukhin-ilya',
  'kashtanov-artyom',
  'korbit-yegor',
  'kroschinskiy-fyodor',
  'kudashov-artyom',
  'kulbakov-ivan',
  'luchevnikov-konstantin',
  'morozov-ilya-d',
  'mukhtarov-dmitriy',
  'muranov-ivan',
  'musorov-maksim',
  'olson-kyle',
  'pimenov-artyom',
  'rendulic-borna',
  'ruzicka-adam',
  'sharov-aleksandr-a',
  'shashkov-nikita',
  'slepyshev-anton',
  'sprong-daniel',
  'sulak-libor',
  'tarasov-maksim',
  'tryamkin-nikita',
  'tsitsura-vladislav',
  'tulinov-nikita',
  'usmanov-daniel',
  'vaschenko-grigoriy',
  'volkov-aleksandr-s',
  'vorobyov-kirill',
  'yanchenko-ivan',
  'yefremov-nikita',
  'yudin-dmitriy',
  'zavgorodniy-dmitriy',
  'zhukov-kirill',
  'zinaddin-lorens'].map(x=>'khl-'+x+'.png');
const RU={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const translit=s=>String(s||'').toLowerCase().replace(/[а-яё]/g,c=>RU[c]??c).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/(^|-)evgeniy(?=-|$)/g,'$1yevgeni').replace(/(^|-)egor(?=-|$)/g,'$1yegor').replace(/(^|-)bleker(?=-|$)/g,'$1blacker').replace(/(^|-)dzhessi(?=-|$)/g,'$1jesse').replace(/(^|-)kamara(?=-|$)/g,'$1camara').replace(/(^|-)entoni(?=-|$)/g,'$1anthony').replace(/(^|-)kleig(?=-|$)/g,'$1clague').replace(/(^|-)keyl(?=-|$)/g,'$1kale').replace(/(^|-)dzhordan(?=-|$)/g,'$1jordan').replace(/(^|-)kayl(?=-|$)/g,'$1kyle').replace(/(^|-)rendulich(?=-|$)/g,'$1rendulic').replace(/(^|-)ruzhichka(?=-|$)/g,'$1ruzicka').replace(/(^|-)deniel(?=-|$)/g,'$1daniel').replace(/(^|-)gushchin(?=-|$)/g,'$1guschin').replace(/(^|-)efremov(?=-|$)/g,'$1yefremov').replace(/(^|-)vashchenko(?=-|$)/g,'$1vaschenko');
const photoIndex=new Map(PHOTO_FILES.map(file=>[file.slice(4,-4),file]));
function photoFor(player){
 const parts=String(player.name||'').trim().split(/\s+/);
 if(parts.length<2)return '';
 const candidates=[translit(parts[0]+'-'+parts.slice(1).join('-')),translit(parts[0]+'-'+parts[1])];
 if(parts.length>2&&/^[А-ЯЁA-Z]\.?$/i.test(parts[parts.length-1]))candidates.push(translit(parts[0]+'-'+parts.slice(1,-1).join('-')+'-'+parts[parts.length-1]));
 for(const candidate of candidates){if(photoIndex.has(candidate))return './assets/players/Photos/'+photoIndex.get(candidate);}
 return '';
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function resolveRoster(career){
 const db=window.IHS_PLAYER_DATABASE||{};
 const aliases={dragons:'Шанхай Дрэгонс'};
 const exact=aliases[career.club]||career.clubName;
 const key=Object.keys(db).find(k=>k===exact)||Object.keys(db).find(k=>k.toLowerCase().includes(String(career.clubName||'').toLowerCase())||String(career.clubName||'').toLowerCase().includes(k.toLowerCase()));
 return key?{team:key,players:Array.isArray(db[key])?db[key]:[]}:{team:career.clubName,players:[]};
}
function render(career){
 const main=document.getElementById('dashMain');if(!main)return;
 const {team,players}=resolveRoster(career||{});
 if(!players.length){main.innerHTML='<div class="dash-page-heading"><div><div class="dash-section-label">СОСТАВ КОМАНДЫ</div><h2>База игроков</h2><p>Для выбранного клуба пока не найдена запись в базе сезона 2026/27.</p></div></div><div class="dash-empty"><div class="dash-empty-icon">♙</div><b>Ростер не найден</b><span>Проверь соответствие названия клуба в карьере и базе игроков.</span></div>';return;}
 const sorted=[...players].sort((a,b)=>(Number(b.ovr)||0)-(Number(a.ovr)||0)||String(a.name).localeCompare(String(b.name),'ru'));
 main.innerHTML='<div class="dash-page-heading"><div><div class="dash-section-label">СОСТАВ · '+esc(team.toUpperCase())+'</div><h2>Игроки команды</h2><p>'+players.length+' хоккеистов · сезон 2026/27</p></div><div class="dash-date-card"><span>РОСТЕР</span><b>'+players.length+' ИГРОКОВ</b></div></div><div class="ihs-roster-grid">'+sorted.map((p,i)=>{
 const photo=photoFor(p),rating=Number.isFinite(Number(p.ovr))&&p.ovr!==null?Number(p.ovr):null;
 const ratingClass=rating>=75?'gold':rating>=65?'silver':'bronze';
 return '<button class="ihs-player-card" type="button" data-player-index="'+i+'"><span class="ihs-player-photo">'+(photo?'<img loading="lazy" src="'+photo+'" alt="" onerror="this.remove()">':'<span>♙</span>')+'</span><span class="ihs-player-info"><b>'+esc(p.name)+'</b><small>'+esc(p.role||p.pos||'Игрок')+' · №'+esc(p.num??'—')+'</small></span><strong class="ihs-rating '+ratingClass+'">'+(rating??'—')+'</strong></button>';
 }).join('')+'</div><div class="ihs-profile-layer" id="ihsProfile" aria-hidden="true"><div class="ihs-profile-backdrop" data-profile-close></div><section class="ihs-profile-dialog" role="dialog" aria-modal="true"><button class="ihs-profile-close" data-profile-close type="button">×</button><div id="ihsProfileBody"></div></section></div>';
 main.querySelectorAll('.ihs-player-card').forEach((button,index)=>button.addEventListener('click',()=>{
  const p=sorted[index],photo=photoFor(p),layer=main.querySelector('#ihsProfile'),body=main.querySelector('#ihsProfileBody');
  body.innerHTML='<div class="ihs-profile-top">'+(photo?'<img src="'+photo+'" alt="" onerror="this.style.display=\'none\'">':'<div class="ihs-profile-placeholder">♙</div>')+'<div><div class="dash-section-label">ПРОФИЛЬ ИГРОКА</div><h2>'+esc(p.name)+'</h2><p>'+esc(p.role||p.pos||'')+' · '+esc(p.country||'')+'</p></div></div><div class="ihs-profile-stats"><div><small>РЕЙТИНГ</small><b>'+(p.ovr??'—')+'</b></div><div><small>ВОЗРАСТ</small><b>'+(p.age??'—')+'</b></div><div><small>НОМЕР</small><b>'+(p.num??'—')+'</b></div><div><small>КОНТРАКТ</small><b>'+(p.contract??'—')+'</b></div></div><p class="ihs-profile-note">Подробная статистика и атрибуты будут доступны в следующих этапах развития профиля.</p>';
  layer.classList.add('open');layer.setAttribute('aria-hidden','false');
 }));
 main.querySelectorAll('[data-profile-close]').forEach(el=>el.addEventListener('click',()=>{const layer=main.querySelector('#ihsProfile');layer.classList.remove('open');layer.setAttribute('aria-hidden','true');}));
}
window.IHS_renderSquad=render;
})();