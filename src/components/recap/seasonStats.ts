import type { MatchResult } from "../../types/match";

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("ca", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

export function seasonStandings(games: MatchResult[]) {
  const people = new Map<
    string,
    { id: string; name: string; played: number; wins: number; draws: number }
  >();
  const pairs = new Map<
    string,
    { ids: string[]; names: string[]; played: number; wins: number }
  >();
  for (const game of games) {
    for (const [result, team] of [
      ["white", game.localTeam],
      ["dark", game.awayTeam],
    ] as const) {
      const lineup = team.filter((p) => p && !p.isGuest);
      const win = Number(game.result === result);
      lineup.forEach((p, i) => {
        const stats = people.get(p._id) ?? {
          id: p._id,
          name: p.name,
          played: 0,
          wins: 0,
          draws: 0,
        };
        stats.played++;
        stats.wins += win;
        if (game.result === "draw") stats.draws++;
        people.set(p._id, stats);
        for (const q of lineup.slice(i + 1)) {
          const key = JSON.stringify([p._id, q._id].sort());
          const pair = pairs.get(key) ?? {
            ids: [p._id, q._id],
            names: [p.name, q.name].sort(),
            played: 0,
            wins: 0,
          };
          pair.played++;
          pair.wins += win;
          pairs.set(key, pair);
        }
      });
    }
  }
  const byAttendance = [...people.values()].sort((a, b) => b.played - a.played);
  return {
    table: [...people.values()]
      .map((p) => ({ ...p, points: 3 * p.wins + p.draws }))
      .sort(
        (a, b) => b.points - a.points || a.name.localeCompare(b.name, "ca"),
      ),
    regulars: byAttendance.filter((p) => p.played === byAttendance[0].played),
    pairs: [...pairs.values()]
      .filter((p) => p.wins > 0)
      .sort((a, b) => b.wins - a.wins),
  };
}

export type Standing = ReturnType<typeof seasonStandings>["table"][number];
