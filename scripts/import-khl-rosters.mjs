/**
 * Validate access to the live KHL Webcaster roster.
 * No player data is mirrored or written into this public repository.
 * season=2027 means 2026/27 (season end year).
 */
const base = "https://khl.api.webcaster.pro/api/khl_mobile/";
async function getJson(path) {
  const response = await fetch(base + path, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; IdleHockeySimulator/1.0)",
      "Accept": "application/json",
      "Origin": "https://idlehockeysimulator.github.io"
    },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(path + " HTTP " + response.status);
  return { body: await response.json(), headers: response.headers };
}
function rowsOf(body) {
  if (Array.isArray(body)) return body;
  for (const key of ["data", "players", "items", "result"]) {
    if (Array.isArray(body?.[key])) return body[key];
  }
  return [];
}
const { body: lightBody, headers } = await getJson("players_v2_light.json?locale=ru");
const lightRows = rowsOf(lightBody).map(row => row.player || row);
const teams = new Map();
for (const p of lightRows) {
  const team = p.team || {};
  const id = team.khl_id ?? p.team_khl_id ?? team.id ?? p.team_id;
  const name = team.name ?? p.team_name ?? "Неизвестный клуб";
  if (id != null) teams.set(String(id), name);
}
console.log("Light roster:", lightRows.length, "players;", teams.size, "clubs");
console.log("CORS allow-origin:", headers.get("access-control-allow-origin") || "NOT PRESENT");
console.log("Sample light player:", JSON.stringify(lightRows[0]));
if (lightRows.length < 700 || teams.size !== 22) {
  throw new Error("Неполная light-база: " + lightRows.length + " игроков / " + teams.size + " клубов");
}
const sample = lightRows.slice(0, 20);
const query = new URLSearchParams({ season: "2027", stage: "regular", locale: "ru" });
for (const p of sample) query.append("q[id_in][]", String(p.id));
const detailResult = await getJson("players_v2.json?" + query.toString());
const detailRows = rowsOf(detailResult.body).map(row => row.player || row);
console.log("Detailed sample profiles:", detailRows.length, "/", sample.length);
console.log("Detailed sample:", JSON.stringify(detailRows[0]).slice(0, 1400));
if (detailRows.length < 15) throw new Error("Detailed API returned too few player profiles: " + detailRows.length);
console.log("LIVE KHL ROSTER API CHECK PASSED — " + lightRows.length + " players / " + teams.size + " clubs.");
