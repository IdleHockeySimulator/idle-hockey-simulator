/**
 * Validate access to the current KHL Webcaster player API.
 * The endpoint is queried live; this script does not mirror or publish player data.
 * Season parameter is the END year: 2027 means 2026/27.
 */
const url = "https://khl.api.webcaster.pro/api/khl_mobile/players_v2.json?season=2027&stage=regular&locale=ru";
const response = await fetch(url, {
  headers: {
    "User-Agent": "Mozilla/5.0 (compatible; IdleHockeySimulator/1.0)",
    "Accept": "application/json"
  },
  signal: AbortSignal.timeout(30000)
});
if (!response.ok) throw new Error("KHL Webcaster API HTTP " + response.status);
const body = await response.json();

function findRows(value) {
  if (Array.isArray(value)) {
    if (value.length && value.every(row => row && typeof row === "object")) return value;
    for (const item of value) {
      const found = findRows(item);
      if (found.length) return found;
    }
  } else if (value && typeof value === "object") {
    for (const child of Object.values(value)) {
      const found = findRows(child);
      if (found.length) return found;
    }
  }
  return [];
}

const rows = findRows(body);
if (!rows.length) throw new Error("API ответил без массива игроков: " + JSON.stringify(body).slice(0, 1000));
const teams = new Map();
for (const player of rows) {
  const teamId = player.team_khl_id ?? player.team_id;
  const teamName = player.team_name ?? player.team ?? "Неизвестный клуб";
  if (teamId != null) teams.set(String(teamId), teamName);
}
console.log("API response keys:", Object.keys(body || {}).join(", "));
console.log("Sample player:", JSON.stringify(rows[0]));
console.log("Players:", rows.length);
console.log("Teams:", teams.size, [...teams.values()].join(" | "));
if (teams.size !== 22) {
  throw new Error("Ожидалось 22 клуба, API вернул " + teams.size);
}
if (rows.length < 500) throw new Error("Подозрительно мало игроков: " + rows.length);
console.log("API CHECK PASSED. Player data is available live; no dataset file was written.");
