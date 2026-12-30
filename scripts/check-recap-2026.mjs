// Run npm run check:recap before publishing. After reviewing affected copy,
// use npm run check:recap -- --record-reviewed to accept that fixture set.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const baseline = new URL("./recap-2026-reviewed.json", import.meta.url);
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
});
try {
  const { sanityClient } = await vite.ssrLoadModule("/src/sanity-client.ts");
  const { weather2026 } = await vite.ssrLoadModule(
    "/src/components/recap/weather-2026.ts",
  );
  const { headlines2026 } = await vite.ssrLoadModule(
    "/src/components/recap/stories-2026.ts",
  );
  const games = await sanityClient
    .withConfig({ useCdn: false })
    .fetch(
      '*[_type=="match" && date >= "2026-01-01" && date < "2027-01-01"] | order(date asc, _createdAt asc, _id asc){_id,date,result,localScore,awayScore,"light":localTeam[]->{_id,name,isGuest},"dark":awayTeam[]->{_id,name,isGuest}}',
    );
  if (!games.length)
    throw Error("No 2026 fixtures returned. Check the data connection.");
  const players = new Map();
  const missingDates = new Set();
  for (const match of games) {
    const day = match.date.slice(0, 10);
    if (!weather2026[day]) missingDates.add(day);
    for (const [team, side] of [
      [match.light, "white"],
      [match.dark, "dark"],
    ]) {
      for (const player of team.filter((p) => p && !p.isGuest)) {
        const record = players.get(player._id) ?? {
          name: player.name,
          played: 0,
          wins: 0,
          draws: 0,
        };
        record.played++;
        record.wins += Number(match.result === side);
        record.draws += Number(match.result === "draw");
        players.set(player._id, record);
      }
    }
  }
  const eligible = [...players].filter(([, p]) => p.played >= 3);
  const uncovered = eligible
    .filter(([id]) => !headlines2026[id])
    .map(([, p]) => p.name);
  const summary = Object.fromEntries(
    [...players].sort(([a], [b]) => a.localeCompare(b)),
  );
  // Includes scores, lineups, fixture order and dates so corrections that leave
  // the W/D/L totals intact still trigger review of the editorial stories.
  const signature = createHash("sha256")
    .update(
      JSON.stringify(
        games.map((m) => [
          m._id,
          m.date,
          m.result,
          m.localScore,
          m.awayScore,
          ...[m.light, m.dark].map((team) =>
            team
              .filter(Boolean)
              .map((p) => p._id)
              .sort(),
          ),
        ]),
      ),
    )
    .digest("hex");
  const current = { matches: games.length, signature, players: summary };
  if (missingDates.size)
    console.error(
      "Missing kickoff weather for:",
      [...missingDates].sort().join(", "),
    );
  if (uncovered.length)
    console.error("Eligible players without a headline:", uncovered.join(", "));
  if (missingDates.size || uncovered.length) process.exitCode = 1;
  if (process.argv.includes("--record-reviewed")) {
    if (!process.exitCode)
      await writeFile(baseline, JSON.stringify(current, null, 2) + "\n");
  } else {
    const reviewed = JSON.parse(await readFile(baseline, "utf8"));
    if (
      reviewed.signature !== signature ||
      JSON.stringify(reviewed.players) !== JSON.stringify(summary)
    ) {
      console.error(
        "Review 2026 season totals, race, pair stories and personal headlines before publishing.",
      );
      console.error(
        `Reviewed ${reviewed.matches} matches; current ${games.length}.`,
      );
      for (const id of new Set([
        ...Object.keys(reviewed.players),
        ...players.keys(),
      ])) {
        const before = reviewed.players[id],
          after = summary[id];
        const record = (p) =>
          p
            ? `${p.played} played, ${p.wins} wins, ${p.draws} draws`
            : "no appearances";
        if (JSON.stringify(before) !== JSON.stringify(after))
          console.error(
            `${after?.name ?? before.name}: ${record(before)} → ${record(after)}`,
          );
      }
      process.exitCode = 1;
    }
  }
  if (!process.exitCode)
    console.log(
      `Recap checked: ${games.length} fixtures, ${eligible.length} personal headlines, weather for every match date.`,
    );
} finally {
  await vite.close();
}
