import { track } from "../../analytics";
import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import type { ReactNode } from "react";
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
import { splitMatchIds, marcStreakMatches } from "./stories-2026";
import { LineupPitch } from "./LineupPitch";
import { ChapterMenu } from "./ChapterMenu";
import { StreakFeature } from "./StreakFeature";
import { HolidayChapter } from "./HolidayChapter";
import { RainChapter, WeatherChapter } from "./WeatherChapter";
import { WinReplay } from "./WinReplay";
import { LongPitch } from "./LongPitch";
import { MatchComic } from "./MatchComic";
import { ShirtRecord } from "./ShirtRecord";
import { GoalNet } from "./GoalNet";
import { CoverScoreboard, ImpactLines, MatchBall } from "./OpeningShot";
import { TouchlineArt } from "./TouchlineArt";
import { Scene } from "./Scene";
import { LeagueChapter } from "./LeagueChapter";
import { PersonalRecap } from "./PersonalRecap";
import { formatDate, seasonStandings } from "./seasonStats";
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
const members = (m: MatchResult) =>
  [...m.localTeam, ...m.awayTeam].filter(Boolean);
const hasScore = (m: MatchResult) =>
  m.localScore != null &&
  m.awayScore != null &&
  !(m.localScore === 1 && m.awayScore === 0) &&
  !(m.localScore === 0 && m.awayScore === 1);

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
  const standing = player && table.find((row) => row.id === player._id);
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
  const total = (result: MatchResult["result"]) =>
    games.filter((m) => m.result === result).length;
  function selectPlayer(id: string, source?: HTMLElement | null) {
    track("recap_player_selected");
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
  useEffect(() => {
    if (!ready || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          track("recap_chapter_reached", { chapter: entry.target.id });
          observer.unobserve(entry.target);
        }
      }
    });
    for (const link of document.querySelectorAll<HTMLAnchorElement>(
      ".rec-chapter-dialog a[href^='#']",
    )) {
      const chapter = document.getElementById(link.hash.slice(1));
      if (chapter) observer.observe(chapter);
    }
    return () => observer.disconnect();
  }, [ready, year]);
  useEffect(() => {
    const recap = document.querySelector(".manga-recap");
    if (!ready || !recap) return;
    const desktop = matchMedia("(hover: hover) and (pointer: fine)");
    let timer = 0;
    let direction = 0;

    function settle() {
      const down = direction > 0;
      direction = 0;
      if (
        !desktop.matches ||
        document.documentElement.classList.contains("duel-playing")
      )
        return;
      const slides = recap?.querySelectorAll<HTMLElement>(
        ".rec-cover, .rec-person, .rec-scene, .race-chapter, .holiday-chapter, .holiday-next, .duel-scroll",
      );
      if (!slides) return;
      let previousBottom = -Infinity;
      for (const slide of slides) {
        if (
          !slide.getClientRects().length ||
          getComputedStyle(slide).scrollSnapAlign === "none"
        )
          continue;
        const { top, bottom } = slide.getBoundingClientRect();
        // Keep ordinary scrolling inside tall slides and scroll-driven chapters.
        if (top <= 1 && bottom >= innerHeight - 1) return;
        if (top > 1 && previousBottom < innerHeight - 1) {
          const offset = down ? top : previousBottom - innerHeight;
          if (Number.isFinite(offset)) {
            window.scrollBy({
              top: offset,
              behavior: reduced ? "instant" : "smooth",
            });
          }
          return;
        }
        previousBottom = bottom;
      }
    }
    function schedule() {
      if (!direction) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 120);
    }
    function onWheel(event: WheelEvent) {
      if (
        !desktop.matches ||
        event.ctrlKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        !(event.target instanceof Element) ||
        event.target.closest("dialog")
      )
        return;
      direction = Math.sign(event.deltaY);
      schedule();
    }
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", schedule);
    };
  }, [ready, editorial, reduced]);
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
          <>
            <Scene className="weather-chapter">
              <WeatherChapter games={games} roster={roster} />
            </Scene>
            <RainChapter />
          </>
        )}
        {editorial && <HolidayChapter games={games} roster={roster} />}
        {splitGames.length === 5 && (
          <MatchComic games={splitGames} players={rosterById} />
        )}
        {editorial && (
          <LeagueChapter
            year={year}
            table={table}
            eligibleIds={eligibleIds}
            selectPlayer={selectPlayer}
          />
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
        {player && standing && (
          <PersonalRecap
            key={player._id}
            player={player}
            year={year ?? ""}
            games={games}
            matches={matches}
            rosterById={rosterById}
            standing={standing}
            coverRef={personal}
          />
        )}
      </RecapChapters>
    </main>
  );
}
