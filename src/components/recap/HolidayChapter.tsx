import { Link } from "react-router-dom";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import "./holiday-chapter.css";

// Barcelona City Council's 2026 calendar, including both municipal holidays.
// https://ajuntament.barcelona.cat/calendarifestius/ca/
const holidays: Record<string, string> = {
  "2026-01-01": "Cap d’Any",
  "2026-01-06": "Reis",
  "2026-04-03": "Divendres Sant",
  "2026-04-06": "Dilluns de Pasqua",
  "2026-05-01": "Festa del Treball",
  "2026-05-25": "Segona Pasqua",
  "2026-06-24": "Sant Joan",
  "2026-08-15": "L’Assumpció",
  "2026-09-11": "La Diada",
  "2026-09-24": "La Mercè",
  "2026-10-12": "Festa Nacional d’Espanya",
  "2026-12-08": "La Immaculada",
  "2026-12-25": "Nadal",
  "2026-12-26": "Sant Esteve",
};
const month = new Intl.DateTimeFormat("ca", {
  month: "short",
  timeZone: "UTC",
});

export function HolidayChapter({
  games,
  roster,
}: {
  games: MatchResult[];
  roster: Player[];
}) {
  const fixtures = games.filter((m) => holidays[m.date.slice(0, 10)]);
  const records = roster.map((player) => {
    let played = 0,
      wins = 0,
      draws = 0;
    for (const match of fixtures) {
      const light = match.localTeam.some((p) => p?._id === player._id);
      if (!light && !match.awayTeam.some((p) => p?._id === player._id))
        continue;
      played++;
      if (match.result === "draw") draws++;
      else if ((match.result === "white") === light) wins++;
    }
    return { player, played, wins, draws };
  });
  const pau = records.find((r) => r.player.name === "Pau");
  const regulars = records
    .filter((r) => r.played === fixtures.length)
    .sort((a, b) => a.player.name.localeCompare(b.player.name, "ca"));
  const unbeaten = pau && pau.played > 0 && pau.wins + pau.draws === pau.played;
  return (
    <>
      <div className="rec-cap" id="festius">
        Els festius de Barcelona · 2026
      </div>
      <h2>
        {unbeaten
          ? "En Pau no perd ni els festius."
          : "Els festius també es juga."}
      </h2>
      <p>
        {fixtures.length} partits en dies festius.
        {unbeaten && (
          <>
            {" "}
            En Pau en va jugar {pau.played}:{" "}
            <strong>
              {pau.wins} victòries i {pau.draws}{" "}
              {pau.draws === 1 ? "empat" : "empats"}.
            </strong>
          </>
        )}
      </p>
      <ul className="holiday-days" aria-label="Partits en dies festius">
        {fixtures.map((m) => {
          const date = m.date.slice(0, 10);
          return (
            <li key={m._id}>
              <Link to={"/partit/" + m._id}>
                <time dateTime={date}>
                  <b>{Number(date.slice(8))}</b> {month.format(new Date(date))}
                </time>
                <span>{holidays[date]}</span>
                <strong
                  aria-label={`Clars ${m.localScore ?? "?"}, Foscos ${m.awayScore ?? "?"}`}
                >
                  {m.localScore ?? "–"}–{m.awayScore ?? "–"}
                </strong>
              </Link>
            </li>
          );
        })}
      </ul>
      {regulars.length > 0 && fixtures.length > 0 && (
        <div className="holiday-regulars">
          <h3>Hi van ser cada festiu</h3>
          <ul>
            {regulars.map(({ player }) => (
              <li key={player._id}>
                <PlayerAvatar player={player} size={48} />
                <b>{player.name}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
