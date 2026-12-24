import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import { weather2026 } from "./weather-2026";
import "./weather-chapter.css";

type Fixture = { match: MatchResult; temp: number; rain: number };
type Group = { label: string; includes: (f: Fixture) => boolean };
const groups: Group[] = [
  { label: "≤15 °C", includes: (f) => f.temp <= 15 },
  { label: "15–27 °C", includes: (f) => f.temp > 15 && f.temp < 27 },
  { label: "≥27 °C", includes: (f) => f.temp >= 27 },
];
function outcome(match: MatchResult, id: string) {
  const light = match.localTeam.some((p) => p?._id === id);
  if (!light && !match.awayTeam.some((p) => p?._id === id)) return;
  if (match.result === "draw") return "E";
  return (match.result === "white") === light ? "V" : "D";
}
const formatTemp = (value: number) =>
  value.toLocaleString("ca", { minimumFractionDigits: 1 });

export function WeatherChapter({
  games,
  roster,
}: {
  games: MatchResult[];
  roster: Player[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [sort, setSort] = useState<{
    band: number;
    descending: boolean;
  } | null>(null);
  const fixtures = games.flatMap((match) => {
    const reading = weather2026[match.date.slice(0, 10)];
    return reading ? [{ match, temp: reading[0], rain: reading[1] }] : [];
  });
  const albert = roster.find((p) => p.name === "Albert");
  const hottest = fixtures.filter(
    (f) => f.temp >= 30 && albert && outcome(f.match, albert._id),
  );
  const wins = hottest.filter(
    (f) => albert && outcome(f.match, albert._id) === "V",
  ).length;
  const wet = fixtures.filter((f) => f.rain > 0).length;
  const bands = groups.map((g) => ({
    label: g.label,
    fixtures: fixtures.filter(g.includes),
  }));
  const rows = roster
    .map((player) => ({
      player,
      records: bands.map((band) => {
        const results = band.fixtures
          .map((f) => outcome(f.match, player._id))
          .filter(Boolean);
        const played = results.length;
        const wins = results.filter((r) => r === "V").length;
        const draws = results.filter((r) => r === "E").length;
        return {
          played,
          wins,
          draws,
          losses: played - wins - draws,
          rate: played ? wins / played : 0,
        };
      }),
    }))
    .sort((a, b) => {
      if (sort) {
        const x = a.records[sort.band],
          y = b.records[sort.band];
        const byRate = sort.descending ? y.rate - x.rate : x.rate - y.rate;
        const difference =
          Number(!x.played) - Number(!y.played) ||
          byRate ||
          y.played - x.played;
        if (difference) return difference;
      }
      return a.player.name.localeCompare(b.player.name, "ca");
    });
  return (
    <>
      <div className="rec-cap" id="el-temps">
        El temps al CEM Bogatell
      </div>
      <div className="heat-splash">
        <div>
          <h2>
            {albert && hottest.length ? (
              <>
                A 30 °C o més, l’Albert guanya {wins} de {hottest.length}.
              </>
            ) : (
              "Com us prova la calor?"
            )}
          </h2>
        </div>
        {albert && (
          <div className="heat-face" aria-hidden="true">
            <PlayerAvatar player={albert} size={160} />
          </div>
        )}
      </div>
      {hottest.length > 0 && (
        <ul
          className="heat-fixtures"
          aria-label="Partits de l’Albert a 30 graus o més"
        >
          {hottest.map(({ match, temp }) => (
            <li key={match._id}>
              <Link
                to={"/partit/" + match._id}
                aria-label={
                  match.date.slice(0, 10) +
                  ", " +
                  formatTemp(temp) +
                  " °C, fitxa del partit"
                }
              >
                <time dateTime={match.date}>
                  {match.date.slice(8, 10)}/{match.date.slice(5, 7)}
                </time>
                <strong>{formatTemp(temp)}°</strong>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p>
        {wet === 1 ? "Només en un partit" : "En " + wet + " partits"} dels{" "}
        {fixtures.length} amb dades, el model estima pluja entre les 17 i les 18
        h.
      </p>
      <button
        ref={opener}
        className="weather-open"
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Compara els {roster.length} jugadors ↗
      </button>
      <small className="weather-source">
        Temperatura estimada a les 17 h, hora de Barcelona.{" "}
        <a href="https://open-meteo.com/en/docs/historical-forecast-api">
          Météo-France AROME · Open-Meteo
        </a>
      </small>
      <dialog
        ref={dialog}
        className="weather-book"
        onClose={() => opener.current?.focus({ preventScroll: true })}
        aria-labelledby="weather-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="weather-book-inner">
          <header>
            <h3 id="weather-title">Resultats per temperatura</h3>
            <button
              type="button"
              aria-label="Tanca la taula"
              autoFocus
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </header>
          <p>
            Prem una temperatura per ordenar pel percentatge de victòries. A
            sota, victòries · empats · derrotes.
          </p>
          <div
            className="weather-rows"
            tabIndex={0}
            role="region"
            aria-label="Taula de tots els jugadors"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Jugador</th>
                  {bands.map((b, i) => (
                    <th
                      key={b.label}
                      scope="col"
                      aria-sort={
                        sort?.band === i
                          ? sort.descending
                            ? "descending"
                            : "ascending"
                          : undefined
                      }
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSort({
                            band: i,
                            descending:
                              sort?.band === i ? !sort.descending : true,
                          })
                        }
                      >
                        {b.label}{" "}
                        <span aria-hidden="true">
                          {sort?.band === i
                            ? sort.descending
                              ? "↓"
                              : "↑"
                            : "↕"}
                        </span>
                        <small>{b.fixtures.length} partits</small>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ player, records }) => (
                  <tr key={player._id}>
                    <th scope="row">{player.name}</th>
                    {records.map((record, i) => (
                      <td key={bands[i].label}>
                        {record.played ? (
                          <>
                            <b>{Math.round(record.rate * 100)}%</b>
                            <small>
                              {record.wins} · {record.draws} · {record.losses}
                            </small>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </dialog>
    </>
  );
}
