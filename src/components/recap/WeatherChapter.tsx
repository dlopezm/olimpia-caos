import { track } from "../../analytics";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import { weather2026 } from "./weather-2026";
import { Scene } from "./Scene";
import "./weather-chapter.css";

type Fixture = { match: MatchResult; temp: number };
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
    return reading ? [{ match, temp: reading[0] }] : [];
  });
  const albert = roster.find((p) => p.name === "Albert");
  const hottest = fixtures.filter(
    (f) => f.temp > 30 && albert && outcome(f.match, albert._id),
  );
  const wins = hottest.filter(
    (f) => albert && outcome(f.match, albert._id) === "V",
  ).length;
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
        I ara, el temps
      </div>
      <div className="heat-splash">
        <div>
          <h2>
            {albert && hottest.length ? (
              <>
                L’Albert va calent:{" "}
                <em>{Math.round((100 * wins) / hottest.length)}%</em> de
                victòries a més de 30&nbsp;°C
              </>
            ) : (
              "Com us prova la calor?"
            )}
          </h2>
        </div>
        {albert && (
          <div className="heat-face" aria-hidden="true">
            <span className="heat-sun" />
            <div className="heat-portrait">
              <PlayerAvatar player={albert} size={160} />
              <span className="heat-sweat" />
            </div>
          </div>
        )}
      </div>
      {hottest.length > 0 && (
        <ul
          className="heat-fixtures"
          aria-label="Partits de l’Albert a més de 30 graus"
        >
          {hottest.map(({ match, temp }) => (
            <li key={match._id}>
              <Link
                to={"/partit/" + match._id}
                aria-description="Fitxa del partit"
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
      <button
        ref={opener}
        className="weather-open"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          track("recap_interaction", { action: "weather_table_opened" });
          dialog.current?.showModal();
        }}
      >
        Compara els {roster.length} jugadors ↗
      </button>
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
                        onClick={() => {
                          const descending =
                            sort?.band === i ? !sort.descending : true;
                          track("table_sorted", {
                            table: "weather",
                            field: b.label,
                            direction: descending ? "desc" : "asc",
                          });
                          setSort({ band: i, descending });
                        }}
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

// Published 2026 fixtures and AROME rainfall at CEM Bogatell, noon–17:00 local.
const rainyFridays = [
  ["13 feb.", "10,5"],
  ["6 març", "4,2"],
  ["21 ag.", "11,2"],
  ["2 oct.", "3,3"],
] as const;

export function RainChapter() {
  return (
    <Scene className="rain-chapter">
      <h2>Si plou, quedem?</h2>
      <p className="rain-reply">No pas, no pas</p>
      <p>
        Divendres amb almenys 1 mm de pluja al Bogatell entre les 12 i les 17 h
      </p>
      <dl className="rain-score">
        <div>
          <dt>Sense partit</dt>
          <dd>{rainyFridays.length}</dd>
        </div>
        <div>
          <dt>Amb partit</dt>
          <dd>0</dd>
        </div>
      </dl>
      <ul className="rain-dates" aria-label="Pluja acumulada de 12 a 17 h">
        {rainyFridays.map(([day, amount]) => (
          <li key={day}>
            <span>{day}</span>
            <strong>{amount} mm</strong>
          </li>
        ))}
      </ul>
      <p>
        En total, hi va haver 12 divendres sense partit. Només vam jugar sota la
        pluja el 9 de gener: 0,1 mm entre les 17 i les 18 h.
      </p>
    </Scene>
  );
}
