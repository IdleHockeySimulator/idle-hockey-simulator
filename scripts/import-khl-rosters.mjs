/**
 * Import the 2026/27 KHL player roster directory from HockeyLedger.
 * KHL's own website currently returns HTTP 403 to GitHub-hosted runners.
 *
 * Run: npm install --no-save cheerio && node scripts/import-khl-rosters.mjs
 * This produces data/league-rosters.json for review; it does not publish or
 * deploy the dataset automatically.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import * as cheerio from "cheerio";

const URL = "https://www.hockeyledger.com/en/leagues/khl/?season=2026%E2%80%9327";
const response = await fetch(URL, {
  headers: {
    "User-Agent": "Mozilla/5.0 (compatible; IdleHockeySimulatorRosterImporter/1.0)",
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "en-US,en;q=0.9"
  },
  signal: AbortSignal.timeout(30000)
});
if (!response.ok) throw new Error("HockeyLedger HTTP " + response.status);
const html = await response.text();
const $ = cheerio.load(html);

const teamHeadings = $("h1,h2,h3,h4,h5").filter((_, el) =>
  /·\s*\d+\s*players\s*$/i.test($(el).text().trim())
);

const clubs = [];
teamHeadings.each((_, heading) => {
  const title = $(heading).text().replace(/\s+/g, " ").trim();
  const match = title.match(/^(.*?)\s*·\s*(\d+)\s*players\s*$/i);
  if (!match) return;
  let table = $(heading).nextAll("table").first();
  if (!table.length) table = $(heading).parent().nextAll("table").first();
  if (!table.length) table = $(heading).parent().find("table").first();
  if (!table.length) table = $(heading).parent().parent().find("table").first();
  if (!table.length) {
    console.warn("Таблица не найдена для клуба: " + match[1]);
    return;
  }

  const players = [];
  table.find("tr").each((_, tr) => {
    const cells = $(tr).find("td");
    if (cells.length < 2) return;
    const nameCell = $(cells[0]);
    const name = nameCell.text().replace(/\s+/g, " ").trim();
    const rawPosition = $(cells[1]).text().trim().toUpperCase();
    if (!name || /^(PLAYER|NAME)$/i.test(name)) return;
    const position = rawPosition === "G" ? "G"
      : rawPosition === "D" ? "D"
      : ["F", "C", "L", "R", "LW", "RW"].includes(rawPosition) ? "F" : null;
    if (!position) return;
    const href = nameCell.find("a").attr("href") || null;
    const number = nameCell.find("[data-number]").attr("data-number") || null;
    const gp = Number($(cells[2]).text().trim()) || 0;
    const goals = Number($(cells[3]).text().trim()) || 0;
    const assists = Number($(cells[4]).text().trim()) || 0;
    const points = Number($(cells[5]).text().trim()) || 0;
    const pim = Number($(cells[6]).text().trim()) || 0;
    players.push({
      sourceId: href,
      name,
      position,
      number: number ? Number(number) : null,
      stats: { gp, goals, assists, points, pim },
      source: "HockeyLedger"
    });
  });
  const expected = Number(match[2]);
  if (players.length !== expected) {
    throw new Error(
      match[1] + ": ожидалось " + expected + " игроков по заголовку, распознано " +
      players.length + ". Импорт остановлен, чтобы не сохранить неполные данные."
    );
  }
  clubs.push({ name: match[1], players });
  console.log(match[1] + ": " + players.length + " игроков");
});

if (clubs.length !== 22) {
  throw new Error("Ожидалось 22 клуба, найдено " + clubs.length);
}
const totalPlayers = clubs.reduce((sum, club) => sum + club.players.length, 0);
if (totalPlayers < 600) {
  throw new Error("Подозрительно мало игроков: " + totalPlayers + ". Файл не создан.");
}
const output = {
  season: "2026/27",
  generatedAt: new Date().toISOString(),
  source: URL,
  sourceNote: "Составы и сезонная статистика из HockeyLedger; игровая оценка OVR рассчитывается отдельно.",
  totalClubs: clubs.length,
  totalPlayers,
  clubs: clubs.sort((a, b) => a.name.localeCompare(b.name, "en"))
};
const path = "data/league-rosters.json";
await mkdir(dirname(path), { recursive: true });
await writeFile(path, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log("ГОТОВО: " + totalPlayers + " игроков / " + clubs.length + " клубов");
