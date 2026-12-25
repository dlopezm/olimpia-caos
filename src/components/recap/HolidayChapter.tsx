import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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

function festiveResult(match: MatchResult, player: Player) {
  const light = match.localTeam.some((p) => p?._id === player._id);
  if (!light && !match.awayTeam.some((p) => p?._id === player._id))
    return "No hi va jugar";
  if (match.result === "draw") return "Empat";
  return (match.result === "white") === light ? "Victòria" : "Derrota";
}

export function HolidayChapter({
  games,
  roster,
}: {
  games: MatchResult[];
  roster: Player[];
}) {
  const [showPau, setShowPau] = useState(false);
  const reduced = useReducedMotion();
  const fixtures = games.filter((m) => holidays[m.date.slice(0, 10)]);
  const regulars = roster
    .filter(
      (p) =>
        fixtures.length &&
        fixtures.every((m) => festiveResult(m, p) !== "No hi va jugar"),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "ca"));
  const pau = roster.find((p) => p.name === "Pau");
  const results = pau ? fixtures.map((m) => festiveResult(m, pau)) : [];
  const played = results.filter((r) => r !== "No hi va jugar").length;
  const wins = results.filter((r) => r === "Victòria").length;
  const draws = results.filter((r) => r === "Empat").length;

  const marker = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const next = marker.current;
    if (!next) return;
    const update = () =>
      setShowPau(
        window
          .getComputedStyle(next)
          .getPropertyValue("--holiday-pinned")
          .trim() === "1" &&
          next.getBoundingClientRect().top <= window.innerHeight / 2,
      );
    update();
    const observer = new IntersectionObserver(update, {
      threshold: [0, 0.5, 1],
    });
    observer.observe(next);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [played]);
  function panel(second: boolean) {
    const focused = second && pau;
    const cast = focused ? [pau] : regulars;
    return (
      <>
        <div className="rec-cap">Els festius de Barcelona · 2026</div>
        <div className="holiday-story" aria-live="polite">
          <h2>
            {focused
              ? played === wins + draws
                ? "Als festius, en Pau és imbatible"
                : "Els festius d’en Pau."
              : "Dia festiu? Toca Olímpia"}
          </h2>
          <p>
            {focused ? (
              <>
                Va jugar {played} dels {fixtures.length} partits:{" "}
                <strong>
                  {wins} victòries i {draws} {draws === 1 ? "empat" : "empats"}
                </strong>
                {played > wins + draws && (
                  <> i {played - wins - draws} derrotes</>
                )}
                .
              </>
            ) : (
              <>Van jugar els {fixtures.length} partits en dies festius.</>
            )}
          </p>
        </div>
        <div className="holiday-cast">
          <AnimatePresence initial={false} mode="wait">
            <motion.ul
              key={focused ? "pau" : "regulars"}
              className="holiday-portraits"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 1 } : { opacity: 0, y: -16 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
            >
              {cast.map((p) => (
                <li key={p._id}>
                  <PlayerAvatar
                    player={p}
                    size={60}
                    teamColor={p._id === pau?._id ? "dark" : undefined}
                  />
                  <b>{p.name}</b>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
        <ul className="holiday-days" aria-label="Partits en dies festius">
          {fixtures.map((m, i) => {
            const date = m.date.slice(0, 10);
            return (
              <li key={m._id} data-result={focused ? results[i] : undefined}>
                <Link to={"/partit/" + m._id}>
                  <time dateTime={date}>
                    <b>{Number(date.slice(8))}</b>{" "}
                    {month.format(new Date(date))}
                  </time>
                  <span>{holidays[date]}</span>
                  <strong
                    aria-label={`Clars ${m.localScore ?? "?"}, Foscos ${m.awayScore ?? "?"}`}
                  >
                    {m.localScore ?? "–"}–{m.awayScore ?? "–"}
                  </strong>
                  {focused && results[i] !== "No hi va jugar" && (
                    <span className="holiday-stamp" aria-hidden="true">
                      {results[i][0]}
                    </span>
                  )}
                  <small aria-hidden={!focused}>
                    {focused ? results[i] : " "}
                  </small>
                </Link>
              </li>
            );
          })}
        </ul>
      </>
    );
  }
  return (
    <section id="festius" className="holiday-chapter">
      <div className="rec-scene holiday-stage">
        <div className="rec-sheet">{panel(showPau && played > 0)}</div>
      </div>
      {played > 0 && (
        <div ref={marker} className="holiday-next">
          <div className="rec-scene holiday-fallback">
            <div className="rec-sheet">{panel(true)}</div>
          </div>
        </div>
      )}
    </section>
  );
}
