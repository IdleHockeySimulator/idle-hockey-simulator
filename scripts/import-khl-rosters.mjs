/**
 * Validate the KHL live player endpoints. No player dataset is copied into the repo.
 * Detailed API season uses END year: 2027 means 2026/27.
 */
const base = "https://khl.api.webcaster.pro/api/khl_mobile/";
async function getJson(path) {
  const response = await fetch(base + path, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; IdleHockeySimulator/1.0)", "Accept": "application/json" },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(path + " HTTP " + response.status);
  return response.json();
}
function rowsOf(body) {
  if (Array.isArray(body)) return body;
  for (const key of ["data", "players", "items", "result"]) {
    if (Array.isArray(body?.[key])) return body[key];
  }
  return [];
}
const lightBody = await getJson("players_v2_light.json?locale=ru");
const lightRows = rowsOf(lightBody).map(row => row.player || row);
console.log("Light response type:", Array.isArray(lightBody) ? "array" : Object.keys(lightBody || {}).join(", "));
console.log("Light count:", lightRows.length);
console.log("Light sample:", JSON.stringify(lightRows[0]));
const teamMap = new Map();
for (const p of lightRows) {
  const t = p.team || {};
  const id = t.khl_id ?? p.team_khl_id ?? t.id ?? p.team_id;
  const name = t.name ?? p.team_name ?? p.team ?? "Неизвестный клуб";
  if (id != null) teamMap.set(String(id), name);
}
console.log("Teams:", teamMap.size, [...teamMap.values()].join(" | "));
if (lightRows.length < 500) throw new Error("Список текущих игроков неполный: " + lightRows.length);
if (teamMap.size !== 22) throw new Error("Ожидалось 22 клуба, API вернул " + teamMap.size);

const ids = lightRows.slice(0, 5).map(p => p.id).filter(Boolean);
const query = new URLSearchParams({ season: "2027", stage: "regular", locale: "ru" });
for (const id of ids) query.append("q[id_in][]", String(id));
const detailBody = await getJson("players_v2.json?" + query.toString());
const detailRows = rowsOf(detailBody);
console.log("Detailed sample:", JSON.stringify(detailRows[0]).slice(0, 2500));
console.log("Detailed count for sample IDs:", detailRows.length);
if (!detailRows.length) throw new Error("Подробный API не вернул данные по ID игроков");
console.log("LIVE API CHECK PASSED");
