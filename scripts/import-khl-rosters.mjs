/**
 * Import current KHL club rosters into data/league-rosters.json.
 *
 * Run with: node scripts/import-khl-rosters.mjs
 * Source: official KHL REST endpoints (www.khl.ru/rest).
 * This utility is intentionally a local/manual import; review KHL terms before
 * publishing or redistributing the resulting roster dataset.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const BASE = "https://www.khl.ru";
const SEASON = 2026; // season end year: 2026/27
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function findSessid(html) {
  const patterns = [
    /BX\.bitrix_sessid\s*=\s*["']([^"']+)["']/,
    /bitrix_sessid["']?\s*:\s*["']([^"']+)["']/,
    /name=["']sessid["'][^>]*value=["']([^"']+)["']/,
    /value=["']([^"']+)["'][^>]*name=["']sessid["']/
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  throw new Error("Не удалось получить sessid с khl.ru");
}

function collectObjects(value, predicate, out = []) {
  if (!value || typeof value !== "object") return out;
  if (!Array.isArray(value) && predicate(value)) out.push(value);
  for (const child of Object.values(value)) collectObjects(child, predicate, out);
  return out;
}

function unwrap(payload) {
  if (!payload || payload.status !== "success") {
    throw new Error("KHL API вернул ошибку: " + JSON.stringify(payload?.errors || payload));
  }
  return payload.data;
}

async function main() {
  const root = await fetch(BASE + "/", { headers: { "User-Agent": "IdleHockeySimulator roster importer" } });
  if (!root.ok) throw new Error("KHL homepage HTTP " + root.status);
  const html = await root.text();
  const sessid = findSessid(html);
  const rawCookies = typeof root.headers.getSetCookie === "function"
    ? root.headers.getSetCookie()
    : [root.headers.get("set-cookie") || ""];
  const cookie = rawCookies
    .flatMap(value => value.split(/, (?=[^;,]+=)/))
    .map(item => item.split(";")[0])
    .filter(Boolean)
    .join("; ");

  async function post(path, fields) {
    const body = new URLSearchParams({ ...fields, sessid });
    const response = await fetch(BASE + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "X-Requested-With": "XMLHttpRequest",
        "Origin": BASE,
        "Referer": BASE + "/",
        "Cookie": cookie,
        "User-Agent": "IdleHockeySimulator roster importer"
      },
      body
    });
    if (!response.ok) throw new Error(path + " HTTP " + response.status);
    return response.json();
  }

  // The official calendar contains stable club IDs and Russian club names.
  const calendarPayload = await post("/rest/calendar/list/", { season: String(SEASON), stage: "regular" });
  const calendar = unwrap(calendarPayload);
  const games = collectObjects(calendar, row =>
    row.home_club_id != null && row.away_club_id != null &&
    row.home_name && row.away_name
  );
  const clubsById = new Map();
  for (const game of games) {
    clubsById.set(Number(game.home_club_id), String(game.home_name));
    clubsById.set(Number(game.away_club_id), String(game.away_name));
  }
  if (clubsById.size !== 22) {
    throw new Error("Ожидалось 22 клуба в календаре, получено: " + clubsById.size);
  }

  const clubs = [];
  for (const [clubId, clubName] of clubsById) {
    await delay(1100);
    const rosterPayload = await post("/rest/clubs/team/", {
      page: "team",
      "values[club_id]": String(clubId)
    });
    const rosterData = unwrap(rosterPayload);
    const rows = collectObjects(rosterData, row =>
      row.player_id != null && (row.firstname || row.lastname)
    );
    const unique = new Map();
    for (const row of rows) {
      const group = String(row.group || "").toLowerCase();
      const position = /goal|врат/.test(group) ? "G"
        : /defen|защит/.test(group) ? "D"
        : /forward|напад/.test(group) ? "F" : null;
      const player = {
        sourceId: Number(row.player_id),
        name: [row.firstname, row.lastname].filter(Boolean).join(" ").trim(),
        clubId,
        club: clubName,
        position,
        number: Number(row.jn) || null,
        age: Number(row.age) || null,
        country: row.country || null,
        photo: row.photo ? (String(row.photo).startsWith("//") ? "https:" + row.photo : row.photo) : null,
        source: "khl.ru"
      };
      if (player.name) unique.set(player.sourceId, player);
    }
    const players = [...unique.values()];
    if (!players.length) throw new Error("Пустой состав: " + clubName + " (id " + clubId + ")");
    clubs.push({ id: clubId, name: clubName, players });
    console.log(clubName + ": " + players.length + " игроков");
  }

  const totalPlayers = clubs.reduce((sum, club) => sum + club.players.length, 0);
  const output = {
    season: "2026/27",
    seasonEndYear: SEASON,
    source: "https://www.khl.ru/",
    generatedAt: new Date().toISOString(),
    totalClubs: clubs.length,
    totalPlayers,
    clubs: clubs.sort((a, b) => a.name.localeCompare(b.name, "ru"))
  };
  const path = "data/league-rosters.json";
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log("Готово: " + path + " — " + totalPlayers + " игроков / " + clubs.length + " клубов");
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
