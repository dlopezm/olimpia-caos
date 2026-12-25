import {
  Children,
  Fragment,
  isValidElement,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { useData } from "../../stores/DataStore";
import type { MatchResult } from "../../types/match";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import {
  headlines2026,
  splitMatchIds,
  marcStreakMatches,
} from "./stories-2026";
import { RatingHistory, WinRate } from "./PlayerNumbers";
import { LineupPitch } from "./LineupPitch";
import { ChapterMenu } from "./ChapterMenu";
import { ShareSticker } from "./ShareSticker";
import { StreakFeature } from "./StreakFeature";
import { HolidayChapter } from "./HolidayChapter";
import { WeatherChapter } from "./WeatherChapter";
import { WinReplay } from "./WinReplay";
import { StoryEvidence } from "./StoryEvidence";
import { LongPitch } from "./LongPitch";
import { MatchComic } from "./MatchComic";
import { portraitTone } from "./match-print";
import { ShirtRecord } from "./ShirtRecord";
import { GoalNet } from "./GoalNet";
import { CoverScoreboard, ImpactLines, MatchBall } from "./OpeningShot";
import { TouchlineArt } from "./TouchlineArt";
import "./recap.css";
import "./manga.css";
import "./portrait-ink.css";
import "./matchday-print.css";

const MIN_RECAP_APPEARANCES = 3;

const months = Array.from({ length: 12 }, (_, i) =>
  new Intl.DateTimeFormat("ca", { month: "short", timeZone: "UTC" }).format(
    Date.UTC(2020, i, 1),
  ),
);
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("ca", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
const members = (m: MatchResult) =>
  [...m.localTeam, ...m.awayTeam].filter(Boolean);
const hasScore = (m: MatchResult) =>
  m.localScore != null &&
  m.awayScore != null &&
  !(m.localScore === 1 && m.awayScore === 0) &&
  !(m.localScore === 0 && m.awayScore === 1);

function seasonStandings(games: MatchResult[]) {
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

// Each child is one story. Group its slides together so internal reveals
// (including the two record matches and the three duel slides) stay uninterrupted.
function RecapChapters({
  children,
  transitions,
}: {
  children: ReactNode;
  transitions: boolean;
}) {
  return (
    <>
      {transitions && <LongPitch />}
      <div className="rec-wrap rec-body" id="temporada">
        {Children.toArray(children).map((chapter, index) => (
          <Fragment key={isValidElement(chapter) ? chapter.key : index}>
            {transitions && index > 0 && <LongPitch />}
            {chapter}
          </Fragment>
        ))}
      </div>
    </>
  );
}

function Scene({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.section
      className={"rec-scene " + className}
      initial={false}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45 }}
    >
      <motion.div
        className="rec-sheet"
        initial={reduced ? false : { y: 24 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
      >
        {children}
      </motion.div>
    </motion.section>
  );
}

export default function YearRecap() {
  const { year } = useParams();
  const { hash } = useLocation();
  const { players, matches, loading, error } = useData();
  const [params, setParams] = useSearchParams();
  const portraitReady = useRef<(() => void) | null>(null);
  const personal = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const games = useMemo(
    () =>
      matches
        .filter((m) => m.date?.slice(0, 4) === year)
        .sort(
          (a, b) =>
            a.date.localeCompare(b.date) ||
            (a._createdAt || "").localeCompare(b._createdAt || "") ||
            a._id.localeCompare(b._id),
        ),
    [matches, year],
  );
  const roster = useMemo(() => {
    const ids = new Set(games.flatMap((m) => members(m).map((p) => p._id)));
    return players.filter((p) => !p.isGuest && ids.has(p._id));
  }, [games, players]);
  const rosterById = new Map(players.map((p) => [p._id, p]));
  const [expandedTable, setExpandedTable] = useState(false);
  const { regulars, pairs, table } = useMemo(
    () => seasonStandings(games),
    [games],
  );
  const eligibleIds = new Set(
    table.filter((p) => p.played >= MIN_RECAP_APPEARANCES).map((p) => p.id),
  );
  const recapRoster = roster.filter((p) => eligibleIds.has(p._id));
  const player = recapRoster.find((p) => p._id === params.get("jugador"));
  const topPairs = pairs.filter((p) => p.wins >= (pairs[1]?.wins ?? 0));
  const editorial = year === "2026";
  const pauUri =
    editorial &&
    topPairs.find(
      (pair) => pair.names.includes("Pau") && pair.names.includes("Uri"),
    );
  const headline = editorial && player ? headlines2026[player._id] : undefined;
  const streakPlayer = editorial
    ? roster.find((p) => p.name === "Marc M")
    : undefined;
  const splitGames = editorial
    ? splitMatchIds.flatMap((id) => games.filter((m) => m._id === id))
    : [];
  const scored = games.filter(hasScore);
  const goals = (m: MatchResult) => (m.localScore ?? 0) + (m.awayScore ?? 0);
  const record = Math.max(...scored.map(goals));
  const highlights = scored.filter((m) => goals(m) === record);
  const doubleRecord = editorial && highlights.length === 2 && record === 27;
  const counts = months.map(
    (_, i) => games.filter((m) => Number(m.date.slice(5, 7)) === i + 1).length,
  );
  const own = player
    ? games.filter((m) => members(m).some((p) => p._id === player._id))
    : [];
  const partners = new Map<string, { name: string; count: number }>();
  const form = own.map((m) => {
    const light = m.localTeam.some((p) => p?._id === player?._id);
    for (const p of light ? m.localTeam : m.awayTeam) {
      if (!p || p.isGuest || p._id === player?._id) continue;
      partners.set(p._id, {
        name: p.name,
        count: (partners.get(p._id)?.count ?? 0) + 1,
      });
    }
    return m.result === "draw"
      ? "E"
      : (m.result === "white") === light
        ? "V"
        : "D";
  });
  const mostTogether = Math.max(
    0,
    ...Array.from(partners.values(), (p) => p.count),
  );
  const topPartners = Array.from(partners.values()).filter(
    (p) => p.count === mostTogether,
  );
  const total = (result: MatchResult["result"]) =>
    games.filter((m) => m.result === result).length;
  function selectPlayer(id: string, source?: HTMLElement | null) {
    const show = () => {
      setParams({ jugador: id }, { preventScrollReset: true });
      if (player?._id === id) personal.current?.scrollIntoView();
    };
    const portrait = source?.querySelector<HTMLElement>(".album-face");
    if (
      !portrait ||
      reduced ||
      !document.startViewTransition ||
      player?._id === id
    ) {
      show();
      return;
    }
    portrait.style.viewTransitionName = "rec-sticker";
    const transition = document.startViewTransition(async () => {
      portrait.style.viewTransitionName = "";
      // BrowserRouter commits the selected player asynchronously. Capture the
      // new portrait only after its cover has mounted and scrolled into view.
      await new Promise<void>((resolve) => {
        portraitReady.current = resolve;
        show();
      });
      const cover = personal.current?.querySelector<HTMLElement>(".cover-face");
      if (cover) cover.style.viewTransitionName = "rec-sticker";
    });
    transition.finished.finally(() => {
      portrait.style.viewTransitionName = "";
      personal.current
        ?.querySelector<HTMLElement>(".cover-face")
        ?.style.removeProperty("view-transition-name");
    });
  }
  useLayoutEffect(() => {
    if (player && personal.current) {
      personal.current.focus({ preventScroll: true });
      personal.current.scrollIntoView({ block: "start", behavior: "instant" });
      portraitReady.current?.();
      portraitReady.current = null;
    }
  }, [player]);
  const ready = !loading && !error && games.length > 0;
  useLayoutEffect(() => {
    // Direct chapter links arrive before the asynchronous match list mounts.
    if (!ready || !hash || player) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() =>
      target.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [ready, hash, player]);
  useLayoutEffect(
    () => () => {
      portraitReady.current?.();
      portraitReady.current = null;
    },
    [],
  );
  if (loading || error || !games.length)
    return (
      <main
        className={
          editorial ? "recap manga-recap rec-empty" : "recap rec-empty"
        }
        lang="ca"
        aria-busy={loading}
      >
        {editorial && (
          <svg
            className="rec-empty-ball"
            viewBox="-121 -112 240 230"
            aria-hidden="true"
          >
            <MatchBall />
          </svg>
        )}
        <h1>
          {loading
            ? "Carregant el resum…"
            : error
              ? "No s’ha pogut carregar el resum"
              : "Encara no hi ha partits per a aquest any"}
        </h1>
        <Link to="/">Torna a Olimpia Caos</Link>
      </main>
    );
  return (
    <main className={editorial ? "recap manga-recap" : "recap"} lang="ca">
      <ChapterMenu editorial={editorial} />
      <header className="rec-cover">
        <div className="rec-wrap">
          <div className="rec-brand">
            <Link to="/">OLIMPIA CAOS</Link>
            <span>Resum de l’any · {year}</span>
          </div>
          <div className="rec-hero">
            <div>
              <div className={editorial ? "masthead-panel" : undefined}>
                {editorial && <TouchlineArt shot="stadium" />}
                <h1>
                  L’any
                  <br />
                  al camp<span>.</span>
                </h1>
              </div>
              {!editorial && (
                <p className="rec-lead">
                  <strong>{games.length} partits</strong>,{" "}
                  <strong>
                    {scored.reduce((sum, m) => sum + goals(m), 0)} gols
                    registrats
                  </strong>{" "}
                  i <strong>{roster.length} jugadors de la plantilla</strong>.
                </p>
              )}
              <span className="rec-next">
                Baixa per reviure la temporada <span aria-hidden="true">↓</span>
              </span>
            </div>
            {editorial ? (
              <CoverScoreboard
                matches={games.length}
                goals={scored.reduce((sum, m) => sum + goals(m), 0)}
                players={roster.length}
              />
            ) : (
              <div className="rec-poster" aria-hidden="true">
                <div className="rec-pitch">
                  <i />
                  <b />
                </div>
                <span>{year}</span>
              </div>
            )}
          </div>
        </div>
      </header>
      <RecapChapters transitions={editorial}>
        {highlights.length > 0 && (
          <>
            {doubleRecord && (
              <Scene className="record-intro">
                <div className="rec-cap">El rècord golejador de {year}</div>
                <h2>
                  <strong>{record}</strong> gols en un sol partit.
                </h2>
                <p>
                  És el màxim de l’any, sumant els gols dels dos equips. Dos
                  partits van arribar a aquesta xifra.
                </p>
              </Scene>
            )}
            <div className="rec-score-pair">
              {doubleRecord && (
                <div className="record-thread">
                  <span>27 gols</span>
                </div>
              )}
              {highlights.map((m, i) => (
                <Scene
                  key={m._id}
                  className={
                    "rec-score " + (i % 2 ? "rec-score-dark" : "rec-score-red")
                  }
                >
                  {editorial && (i % 2 ? <GoalNet /> : <ImpactLines />)}
                  <div className="rec-score-layout">
                    <div>
                      <div
                        className="rec-cap"
                        id={
                          doubleRecord && i === 0 ? "primer-record" : undefined
                        }
                      >
                        {formatDate(m.date)}
                        {!doubleRecord && " · " + record + " gols"}
                      </div>
                      <h2>
                        {doubleRecord
                          ? i === 0
                            ? "Per la mínima."
                            : "Per golejada."
                          : "El rècord golejador."}
                      </h2>
                      <div
                        className={
                          doubleRecord
                            ? "rec-bigscore record-score"
                            : "rec-bigscore"
                        }
                      >
                        <span>
                          <small>Clars</small>
                          {m.localScore}
                        </span>
                        <i>–</i>
                        <span>
                          <small>Foscos</small>
                          {m.awayScore}
                        </span>
                      </div>
                      <Link className="rec-match-link" to={"/partit/" + m._id}>
                        Fitxa del partit ↗
                      </Link>
                    </div>
                    <LineupPitch
                      match={m}
                      players={rosterById}
                      comic={editorial}
                    />
                  </div>
                </Scene>
              ))}
            </div>
          </>
        )}
        <Scene className="season-spread">
          {editorial && <TouchlineArt shot="corner" />}
          <div className="rec-cap">La temporada</div>
          <h2>{games.length} partits en un any.</h2>
          <p>Partits jugats cada mes del {year}.</p>
          <div className="rec-chart">
            {counts.map((n, i) => (
              <div key={i}>
                <strong>{n}</strong>
                <motion.i
                  initial={{ scaleY: reduced ? 1 : 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: reduced ? 0 : i * 0.025 }}
                  style={{
                    height: Math.max(2, (100 * n) / Math.max(...counts)),
                  }}
                />
                <small>{months[i].replace(".", "")}</small>
              </div>
            ))}
          </div>
          <div className="attendance-note">
            {editorial && (
              <span className="attendance-faces" aria-hidden="true">
                {regulars.map((p) => {
                  const member = rosterById.get(p.id);
                  return member ? (
                    <PlayerAvatar key={p.id} player={member} size={48} />
                  ) : null;
                })}
              </span>
            )}
            <p>
              Al capdavant en assistència:{" "}
              <strong>{regulars.map((p) => p.name).join(" i ")}</strong>, amb{" "}
              {regulars[0]?.played} dels {games.length} partits.
            </p>
          </div>
          <Link className="rec-match-link" to="/historial">
            Consulta l’historial de partits →
          </Link>
        </Scene>
        {editorial && <WinReplay games={games} players={rosterById} />}
        {topPairs.length > 0 && (
          <Scene className="pair-spread">
            <div className="rec-cap" id="victories-compartides">
              Victòries compartides
            </div>
            <h2>
              {pauUri
                ? "I quan en Pau i l’Uri juguen junts?"
                : pairs.filter((pair) => pair.wins === pairs[0].wins).length ===
                    1
                  ? pairs[0].names.join(" i ") +
                    ", " +
                    pairs[0].wins +
                    " victòries junts."
                  : "Les parelles amb més victòries."}
            </h2>
            {pauUri && (
              <p>
                De les {table.find((p) => p.name === "Pau")?.wins} victòries
                d’en Pau i les {table.find((p) => p.name === "Uri")?.wins} de
                l’Uri, {pauUri.wins} les van celebrar junts.
                {pauUri === pairs[0] &&
                  pauUri.wins > (pairs[1]?.wins ?? 0) &&
                  " Cap altra parella n’ha sumat tantes."}
              </p>
            )}
            {topPairs.map((pair) => (
              <div className="rec-ticket" key={pair.names.join("|")}>
                <div className="rec-pair-faces">
                  <span aria-hidden="true">
                    {pair.ids.map((id) => {
                      const member = rosterById.get(id);
                      return (
                        member && (
                          <PlayerAvatar key={id} player={member} size={46} />
                        )
                      );
                    })}
                  </span>
                  <b>{pair.names.join(" + ")}</b>
                </div>
                <span>
                  {editorial ? <strong>{pair.wins}</strong> : pair.wins}{" "}
                  victòries en {pair.played} partits junts
                </span>
              </div>
            ))}
          </Scene>
        )}
        {streakPlayer && (
          <StreakFeature
            games={marcStreakMatches(games, streakPlayer._id)}
            year={year ?? ""}
            player={streakPlayer}
            players={rosterById}
            selectPlayer={selectPlayer}
          />
        )}
        {editorial && (
          <Scene className="weather-chapter">
            <WeatherChapter games={games} roster={roster} />
          </Scene>
        )}
        {editorial && <HolidayChapter games={games} roster={roster} />}
        {splitGames.length === 5 && (
          <MatchComic games={splitGames} players={rosterById} />
        )}
        {editorial && (
          <Scene className="league-spread">
            <div className="rec-cap" id="lliga-individual">
              La lliga individual
            </div>
            <h2>Classificació per punts.</h2>
            <ul className="league-scoring" aria-label="Punts per resultat">
              <li>
                Victòria <b>3</b>
              </li>
              <li>
                Empat <b>1</b>
              </li>
              <li>
                Derrota <b>0</b>
              </li>
            </ul>
            <div className="rec-league-scroll">
              <table
                className="rec-league"
                aria-label={"Classificació individual del " + year}
              >
                <thead>
                  <tr>
                    {[
                      ["#", "Posició"],
                      ["Jugador", "Jugador"],
                      ["PJ", "Partits jugats"],
                      ["V", "Victòries"],
                      ["E", "Empats"],
                      ["D", "Derrotes"],
                      ["Pts", "Punts"],
                      ["Pts/PJ", "Punts per partit"],
                    ].map(([label, title]) => (
                      <th
                        key={label}
                        scope="col"
                        aria-label={title}
                        title={title}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table
                    .filter(
                      (p) =>
                        expandedTable || p.points >= (table[4]?.points ?? 0),
                    )
                    .map((p) => (
                      <tr key={p.id}>
                        <td>
                          {table.findIndex((row) => row.points === p.points) +
                            1}
                        </td>
                        <th scope="row">
                          {eligibleIds.has(p.id) ? (
                            <button onClick={() => selectPlayer(p.id)}>
                              {p.name}
                            </button>
                          ) : (
                            <Link
                              to={"/jugador/" + p.id}
                              aria-label={"Fitxa individual · " + p.name}
                            >
                              {p.name}
                            </Link>
                          )}
                        </th>
                        <td>{p.played}</td>
                        <td>{p.wins}</td>
                        <td>{p.draws}</td>
                        <td>{p.played - p.wins - p.draws}</td>
                        <td>
                          <strong>{p.points}</strong>
                        </td>
                        <td>
                          {(p.points / p.played).toLocaleString("ca", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {table.some((p) => p.points < (table[4]?.points ?? 0)) && (
              <button
                className="rec-league-toggle"
                type="button"
                aria-expanded={expandedTable}
                onClick={() => setExpandedTable(!expandedTable)}
              >
                {expandedTable
                  ? "Mostra els primers llocs"
                  : "Veure la classificació completa (" + table.length + ")"}
              </button>
            )}
          </Scene>
        )}
        <Scene className="rec-shirts">
          {editorial && <TouchlineArt shot="shirt" />}
          <div className="rec-cap">Clars i Foscos · {year}</div>
          <h2>Quina samarreta ha guanyat més?</h2>
          <p>
            Els jugadors canvien d’equip al llarg de l’any. Les victòries, aquí,
            les comptem per samarreta.
          </p>
          {editorial ? (
            <ShirtRecord
              clars={total("white")}
              draws={total("draw")}
              foscos={total("dark")}
            />
          ) : (
            <div className="rec-strip">
              <b>
                {total("white")} <small>victòries dels clars</small>
              </b>
              <b>
                {total("draw")} <small>empats</small>
              </b>
              <b>
                {total("dark")} <small>victòries dels foscos</small>
              </b>
            </div>
          )}
        </Scene>
        <Scene className="album-spread">
          <div className="rec-cap" id="tria-jugador">
            El teu resum
          </div>
          <h2>
            {editorial
              ? "I tu, quin any has fet?"
              : `El teu cromo del ${year}.`}
          </h2>
          <p>
            Tria el teu nom. Tenen resum personal els jugadors amb{" "}
            {MIN_RECAP_APPEARANCES} partits o més.
          </p>
          <div className="rec-roster rec-album">
            {recapRoster.map((p) => (
              <button
                type="button"
                aria-pressed={p._id === player?._id}
                key={p._id}
                onClick={(e) => selectPlayer(p._id, e.currentTarget)}
              >
                <span className="album-face" aria-hidden="true">
                  <PlayerAvatar player={p} size={80} />
                </span>
                <b>{p.name}</b>
              </button>
            ))}
          </div>
        </Scene>
        {player && (
          <div key={player._id}>
            <section
              className="rec-person"
              style={
                {
                  "--portrait-tone": portraitTone(player._id),
                } as CSSProperties
              }
              tabIndex={-1}
              ref={personal}
              key={player._id}
              aria-label={"El teu any, " + player.name}
            >
              <div className="rec-sheet">
                <div className="personal-splash">
                  {editorial && <ImpactLines />}
                  <div className="cover-face">
                    <PlayerAvatar player={player} size={120} />
                  </div>
                  <div className="rec-cap">
                    {year} · {own.length} partits
                  </div>
                  <h2>
                    El teu any,
                    <br />
                    {player.name}.
                  </h2>
                </div>
                {headline && (
                  <div className="rec-headline">
                    <h3>{headline.title}</h3>
                    <p>{headline.detail}</p>
                  </div>
                )}
                <p>
                  {form.filter((v) => v === "V").length} victòries ·{" "}
                  {form.filter((v) => v === "E").length} empats ·{" "}
                  {form.filter((v) => v === "D").length} derrotes
                </p>
                {editorial && (
                  <StoryEvidence
                    key={player._id}
                    player={player}
                    own={own}
                    players={rosterById}
                  />
                )}
                <ShareSticker
                  year={year ?? ""}
                  player={player}
                  title={headline?.title ?? "El teu any al camp."}
                  summary={
                    own.length +
                    " partits · " +
                    form.filter((v) => v === "V").length +
                    " victòries"
                  }
                />
              </div>
            </section>
            <Scene className="rec-analytics">
              {editorial && <TouchlineArt shot="strike" />}
              <WinRate form={form} illustrated={editorial} />
            </Scene>
            <Scene className="rec-skill-chapter">
              <RatingHistory player={player} own={own} matches={matches} />
            </Scene>
            <Scene className="form-spread">
              <div className="rec-cap">
                {player.name} · {year}
              </div>
              <h2>Partit a partit.</h2>
              <p>
                <strong>
                  {table.find((p) => p.id === player._id)?.points} punts
                </strong>{" "}
                a la lliga individual · {own.length} de {games.length} partits
                jugats.
              </p>
              <div className="rec-form">
                {own.map((m, i) => (
                  <Link
                    key={m._id}
                    data-result={form[i]}
                    to={"/partit/" + m._id}
                    aria-label={
                      formatDate(m.date) +
                      " · " +
                      { V: "victòria", E: "empat", D: "derrota" }[form[i]]
                    }
                  >
                    {editorial && (
                      <small>
                        {m.date.slice(8, 10)}/{m.date.slice(5, 7)}
                      </small>
                    )}
                    {form[i]}
                  </Link>
                ))}
              </div>
              <small>
                Del primer a l’últim partit · V victòria, E empat, D derrota
              </small>
              {mostTogether > 0 && (
                <>
                  <h3>Amb qui has jugat més?</h3>
                  <p>
                    <strong>{topPartners.map((p) => p.name).join(", ")}</strong>{" "}
                    · {mostTogether} {mostTogether === 1 ? "partit" : "partits"}{" "}
                    al mateix equip
                    {topPartners.length > 1 ? " amb cadascun" : ""}.
                  </p>
                </>
              )}
              <Link
                className="rec-match-link rec-profile-link"
                to={"/jugador/" + player._id}
              >
                Fitxa completa · {player.name} →
              </Link>
              <a href="#tria-jugador" className="rec-match-link">
                Tria un altre jugador ↑
              </a>
            </Scene>
          </div>
        )}
      </RecapChapters>
    </main>
  );
}
