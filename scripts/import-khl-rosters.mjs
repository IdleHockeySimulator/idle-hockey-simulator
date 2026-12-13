/**
 * Validate live KHL Webcaster roster endpoints.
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
  const webcasterId = team.id ?? p.team_id;
  const name = team.name ?? p.team_name ?? "Неизвестный клуб";
  if (id != null) teams.set(String(id), { name, webcasterId });
}
console.log("Light roster:", lightRows.length, "players;", teams.size, "clubs");
console.log("CORS allow-origin:", headers.get("access-control-allow-origin") || "NOT PRESENT");
console.log("Sample light player:", JSON.stringify(lightRows[0]));
if (lightRows.length < 700 || teams.size !== 22) {
  throw new Error("Неполная light-база: " + lightRows.length + " игроков / " + teams.size + " клубов");
}
const sampleTeam = [...teams.values()][0];
const teamResult = await getJson(
  "team_v2.json?id=" + sampleTeam.webcasterId + "&season=2027&stage=regular&locale=ru"
);
const teamData = teamResult.body.team || teamResult.body;
console.log("Team response keys:", Object.keys(teamData || {}).join(", "));
console.log("Roster field type:", typeof teamData.players, Array.isArray(teamData.players) ? teamData.players.length : "not array");
console.log("Roster sample:", JSON.stringify(teamData.players).slice(0, 2500));
console.log("LIVE KHL ROSTER API CHECK PASSED — " + lightRows.length + " players / " + teams.size + " clubs.");
