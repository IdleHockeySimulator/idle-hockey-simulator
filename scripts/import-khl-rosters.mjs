/**
 * Integration check for the live KHL Webcaster roster used by the app.
 * season=2027 means 2026/27. No source dataset is mirrored in this repository.
 */
const base="https://khl.api.webcaster.pro/api/khl_mobile/";
async function get(path){const r=await fetch(base+path,{headers:{Accept:"application/json",Origin:"https://idlehockeysimulator.github.io","User-Agent":"Mozilla/5.0 IdleHockeySimulator/1.0"},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(path+" HTTP "+r.status);return{body:await r.json(),headers:r.headers}}
const {body:light,headers}=await get("players_v2_light.json?locale=ru");
const rows=(Array.isArray(light)?light:(light.data||light.players||light.items||[])).map(x=>x.player||x);
const teams=new Map();
for(const p of rows){const t=p.team||{};if(t.id!=null&&!teams.has(String(t.id)))teams.set(String(t.id),t)}
console.log("Light roster:",rows.length,"players;",teams.size,"clubs; CORS:",headers.get("access-control-allow-origin"));
if(rows.length!==804||teams.size!==22)throw Error("Expected current 804-player/22-club directory; got "+rows.length+"/"+teams.size);
const results=[];
const entries=[...teams.entries()];
for(let i=0;i<entries.length;i+=4){
 const batch=await Promise.all(entries.slice(i,i+4).map(async([id,team])=>{
  const {body}=await get("team_v2.json?id="+encodeURIComponent(id)+"&season=2027&stage=regular&locale=ru");
  const data=body.team||body;
  const players=Array.isArray(data.players)?data.players:[];
  if(players.length<18)throw Error("Roster too short for "+team.name+": "+players.length);
  return{team:team.name,location:team.location,count:players.length,players};
 }));
 results.push(...batch);
 console.log("Club roster requests:",Math.min(i+4,entries.length),"/",entries.length);
}
const total=results.reduce((n,x)=>n+x.count,0);
const missing=results.filter(x=>!x.players.some(p=>p.name&&p.role_key));
const canonicalRules=[
 [/металлург/i,"Металлург"],[/авангард/i,"Авангард"],[/автомобилист/i,"Автомобилист"],[/адмирал/i,"Адмирал"],[/ак барс/i,"Ак Барс"],[/амур/i,"Амур"],[/барыс/i,"Барыс"],[/нефтехимик/i,"Нефтехимик"],[/салават/i,"Салават Юлаев"],[/сибирь/i,"Сибирь"],[/трактор/i,"Трактор"],[/цска/i,"ЦСКА"],[/динамо\\s*мн/i,"Динамо Минск"],[/динамо\\s*м$/i,"Динамо Москва"],[/лада/i,"Лада"],[/локомотив/i,"Локомотив"],[/северсталь/i,"Северсталь"],[/ска/i,"СКА"],[/сочи/i,"Сочи"],[/спартак/i,"Спартак"],[/торпедо/i,"Торпедо"],[/дракон|dragon/i,"Шанхай Дрэгонс"]];
function canonical(name){return canonicalRules.find(([re])=>re.test(name))?.[1]||null}
const mapped=results.map(x=>({source:x.team,club:canonical(x.team)}));
const unknown=mapped.filter(x=>!x.club);
const duplicates=mapped.filter((x,i)=>mapped.findIndex(y=>y.club===x.club)!==i);
const roles=[...new Set(results.flatMap(x=>x.players.map(p=>p.role_key)))];
if(unknown.length||duplicates.length||new Set(mapped.map(x=>x.club)).size!==22)throw Error("Club mapping mismatch: "+JSON.stringify({unknown,duplicates}));
if(roles.some(x=>!["forward","defensemen","goaltender"].includes(x)))throw Error("Unknown role keys: "+roles.join(", "));
console.log("Canonical club mapping:",mapped.map(x=>x.source+" => "+x.club).join("; "));
console.log("Position keys validated:",roles.join(", "));

console.log("Team rosters:",results.map(x=>x.team+" ("+x.count+")").join("; "));
console.log("Total active roster entries:",total);
const sample=results[0]?.players?.[0]||{};
console.log("Player sample fields:",Object.keys(sample).join(", "));
console.log("Role keys:",[...new Set(results.flatMap(x=>x.players.map(p=>p.role_key)))].join(", "));
console.log("Sample player:",JSON.stringify(sample));
if(results.length!==22||missing.length)throw Error("One or more club rosters are incomplete");
console.log("LIVE ROSTER INTEGRATION CHECK PASSED");
