import fs from "node:fs/promises";
import path from "node:path";
const base="https://khl.api.webcaster.pro/api/khl_mobile/";
const logoIds={"Металлург":37,"Авангард":34,"Автомобилист":190,"Адмирал":418,"Ак Барс":53,"Амур":54,"Барыс":198,"Нефтехимик":71,"Салават Юлаев":38,"Сибирь":29,"Трактор":25,"ЦСКА":2,"Динамо Москва":719,"Динамо Минск":207,"Лада":66,"Локомотив":1,"Северсталь":56,"СКА":24,"Сочи":451,"Спартак":7,"Торпедо":26,"Шанхай Дрэгонс":568};
const aliases=[["Металлург",["металлург"]],["Авангард",["авангард"]],["Автомобилист",["автомобилист"]],["Адмирал",["адмирал"]],["Ак Барс",["ак барс"]],["Амур",["амур"]],["Барыс",["барыс"]],["Нефтехимик",["нефтехимик"]],["Салават Юлаев",["салават"]],["Сибирь",["сибирь"]],["Трактор",["трактор"]],["ЦСКА",["цска"]],["Динамо Москва",["динамо москва"]],["Динамо Минск",["динамо минск","динамо мн"]],["Лада",["лада"]],["Локомотив",["локомотив"]],["Северсталь",["северсталь"]],["СКА",["ска"]],["Сочи",["сочи"]],["Спартак",["спартак"]],["Торпедо",["торпедо"]],["Шанхай Дрэгонс",["шанхай","shanghai","dragons","драконы"]]];
function canonical(t){const n=String(t?.name||"").toLocaleLowerCase("ru"),loc=String(t?.location||t?.city||"").toLocaleLowerCase("ru");if(n.includes("динамо")&&n.includes("м")){if(n.includes("минск")||loc.includes("минск"))return "Динамо Минск";if(n.includes("москва")||n==="динамо м"||loc.includes("москва"))return "Динамо Москва"}for(const [club,keys] of aliases)if(keys.some(k=>n.includes(k)))return club;return null}
async function get(url){const r=await fetch(url,{headers:{Accept:"application/json","User-Agent":"IdleHockeySimulator/1.0"},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(url+" HTTP "+r.status);return r.json()}
const raw=await get(base+"players_v2_light.json?locale=ru"),rows=Array.isArray(raw)?raw:(raw.data||raw.players||raw.items||[]),teams=new Map();
for(const row of rows){const p=row.player||row,t=p.team||{};if(t.id!=null&&!teams.has(String(t.id)))teams.set(String(t.id),t)}
if(rows.length<700||teams.size!==22)throw Error("Expected 22 clubs, got "+rows.length+" players / "+teams.size+" teams");
console.log("Light API sample:",JSON.stringify((rows.slice(0,3)).map(x=>{const p=x.player||x;return{keys:Object.keys(p),team:p.team,role_key:p.role_key,role:p.role,name:p.name,shirt_number:p.shirt_number}})));\nconst directoryByClub={};
for(const row of rows){const p=row.player||row,club=canonical(p.team||{});if(!club||!p.name||!["forward","defensemen","goaltender"].includes(p.role_key))continue;if(!directoryByClub[club])directoryByClub[club]=[];directoryByClub[club].push({id:p.khl_id||p.id,num:Number(p.shirt_number)||null,name:p.name,role_key:p.role_key,country:p.country||"",goals:Number(p.g??p.goals)||0,assists:Number(p.a??p.assists)||0,age:Number(p.age)||null})}
const directoryTotal=Object.values(directoryByClub).reduce((n,list)=>n+list.length,0);
if(Object.keys(directoryByClub).length!==22||directoryTotal<700)throw Error("Incomplete full player directory: "+directoryTotal+" players / "+Object.keys(directoryByClub).length+" clubs");
const rosters={},entries=[...teams.entries()];
for(let i=0;i<entries.length;i+=4){const batch=await Promise.all(entries.slice(i,i+4).map(async([id])=>{const body=await get(base+"team_v2.json?id="+encodeURIComponent(id)+"&season=2027&stage=regular&locale=ru"),data=body.team||body,club=canonical(data),players=Array.isArray(data.players)?data.players:[];if(!club||players.length<18||players.some(p=>!p.name||!["forward","defensemen","goaltender"].includes(p.role_key)))throw Error("Invalid roster: "+(data.name||id));return{club,players:players.map(p=>({id:p.khl_id||p.id,num:Number(p.shirt_number)||null,name:p.name,role_key:p.role_key,country:p.country||"",goals:Number(p.g)||0,assists:Number(p.a)||0,age:Number(p.age)||null}))}}));for(const item of batch){if(rosters[item.club])throw Error("Duplicate club "+item.club);const merged=new Map((directoryByClub[item.club]||[]).map(p=>[String(p.id),p]));for(const p of item.players){const id=p.khl_id||p.id,key=String(id),old=merged.get(key)||{};merged.set(key,{...old,id,num:Number(p.shirt_number)||old.num||null,name:p.name||old.name,role_key:p.role_key||old.role_key,country:p.country||old.country||"",goals:Number(p.g??p.goals)||old.goals||0,assists:Number(p.a??p.assists)||old.assists||0,age:Number(p.age)||old.age||null})}rosters[item.club]=[...merged.values()]}console.log("Imported",Math.min(i+4,22),"/22 clubs")}
if(Object.keys(rosters).length!==22)throw Error("Incomplete club set");
await fs.mkdir("data",{recursive:true});await fs.writeFile("data/league-rosters-2026-27.js","window.IHS_LEAGUE_RAW_ROSTERS="+JSON.stringify(rosters)+";\n");
await fs.mkdir("assets/clubs",{recursive:true});
const logoSlugs={"Металлург":"metallurg-magnitogorsk","Авангард":"avangard-omsk","Автомобилист":"avtomobilist-yekaterinburg","Адмирал":"admiral-vladivostok","Ак Барс":"ak-bars-kazan","Амур":"amur-khabarovsk","Барыс":"barys-astana","Нефтехимик":"hc-neftekhimik-nizhnekamsk","Салават Юлаев":"salavat-yulaev-ufa","Сибирь":"hc-sibir-novosibirsk","Трактор":"traktor-chelyabinsk","ЦСКА":"hc-cska-moscow","Динамо Москва":"hc-dynamo-moscow","Динамо Минск":"hc-dinamo-minsk","Лада":"lada-togliatti","Локомотив":"lokomotiv-yaroslavl","Северсталь":"severstal-cherepovets","СКА":"ska-saint-petersburg","Сочи":"hc-sochi","Спартак":"hc-spartak-moscow","Торпедо":"torpedo-nizhny-novgorod","Шанхай Дрэгонс":"shanghai-dragons"};
for(const [club,id] of Object.entries(logoIds)){
 let imageUrl;
 if(club==="Амур"){imageUrl="https://hcamur.ru/media/teams/54_490mCG0"}
 else {
  const page=await fetch("https://www.footylogos.com/logos/"+logoSlugs[club],{headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"},signal:AbortSignal.timeout(15000)});
  if(!page.ok)throw Error("Logo page "+club+" HTTP "+page.status);
  const html=await page.text();
  const match=html.match(/property=["']og:image["'][^>]*content=["']([^"']+)["']/i)||html.match(/content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
  if(!match)throw Error("No logo image URL for "+club);
  imageUrl=match[1].replace(/&amp;/g,"&");
 }
 const imageResponse=await fetch(imageUrl,{headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36","Referer":"https://www.footylogos.com/"},signal:AbortSignal.timeout(20000)});
 if(!imageResponse.ok)throw Error("Logo image "+club+" HTTP "+imageResponse.status);
 const bytes=Buffer.from(await imageResponse.arrayBuffer());
 if(bytes.length<300)throw Error("Logo response too small: "+club);
 await fs.writeFile(path.join("assets/clubs",id+".png"),bytes);
 console.log("Saved logo:",club,bytes.length,"bytes");
}
console.log("Saved offline roster data and 22 club logos.");
