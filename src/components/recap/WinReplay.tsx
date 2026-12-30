import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import type { MatchResult } from "../../types/match";
import type { Player } from "../../data/players";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import { seasonFinal2026 } from "./stories-2026";

const monthName = new Intl.DateTimeFormat("ca", {
  month: "long",
  timeZone: "UTC",
});
type Runner = { id: string; name: string; wins: number; rank: number };

function raceFrames(games: MatchResult[]) {
  const totals = new Map<string, Runner>();
  const end = Number(games[games.length - 1].date.slice(5, 7));
  return Array.from({ length: end }, (_, index) => {
    for (const match of games) {
      if (
        Number(match.date.slice(5, 7)) !== index + 1 ||
        match.result === "draw"
      )
        continue;
      const winners =
        match.result === "white" ? match.localTeam : match.awayTeam;
      for (const p of winners) {
        if (!p || p.isGuest) continue;
        const wins = (totals.get(p._id)?.wins ?? 0) + 1;
        totals.set(p._id, { id: p._id, name: p.name, wins, rank: 0 });
      }
    }
    const sorted = [...totals.values()].sort(
      (a, b) => b.wins - a.wins || a.name.localeCompare(b.name, "ca"),
    );
    let rank = 0;
    return sorted
      .map((p, i) => {
        if (p.wins !== sorted[i - 1]?.wins) rank = i + 1;
        return { ...p, rank };
      })
      .filter((p) => p.rank <= 3);
  });
}

function headline(current: Runner[], previous: Runner[]) {
  const leaders = current.filter((p) => p.rank === 1);
  if (!leaders.length) return "Encara no hi ha victòries.";
  const { name, wins } = leaders[0];
  const count = wins + (wins === 1 ? " victòria." : " victòries.");
  if (leaders.length === 1) return name + " lidera amb " + count;
  if (
    leaders.length === 2 &&
    leaders.some((p) => p.name === "Pau") &&
    leaders.some((p) => p.name === "Uri")
  ) {
    const last = previous.filter((p) => p.rank === 1);
    if (last.length === 1 && last[0].name === "Uri")
      return "En Pau atrapa l’Uri.";
    if (last.length === 1 && last[0].name === "Pau")
      return "L’Uri atrapa en Pau.";
  }
  const names = leaders.map((p) => p.name);
  return (
    names.slice(0, -1).join(", ") +
    " i " +
    names[names.length - 1] +
    " empaten a " +
    count
  );
}

export function WinReplay({
  games,
  players,
}: {
  games: MatchResult[];
  players: Map<string, Player>;
}) {
  const reduced = useReducedMotion();
  const frames = useMemo(() => raceFrames(games), [games]);
  const [month, setMonth] = useState(-1);
  const chapter = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const started = month >= 0;
  const finished = month === frames.length - 1;

  useEffect(() => {
    const section = chapter.current;
    const panel = stage.current;
    if (!section || !panel) return;
    let pending = 0;
    function update() {
      pending = 0;
      if (!section || !panel) return;
      const travel = section.offsetHeight - panel.offsetHeight;
      if (!travel) return;
      // On short screens let the reader scroll the whole panel into view first.
      const offset = Math.max(0, panel.offsetHeight - window.innerHeight);
      const progress = (-section.getBoundingClientRect().top - offset) / travel;
      setMonth(
        Math.max(
          -1,
          Math.min(
            frames.length - 1,
            Math.floor(progress * (frames.length + 1)) - 1,
          ),
        ),
      );
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(() => {
      section.style.setProperty(
        "--race-panel-height",
        panel.offsetHeight + "px",
      );
      schedule();
    });
    observer.observe(panel);
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(pending);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [frames.length]);

  const titles = [
    "Qui suma més victòries?",
    ...frames.map((rows, i) =>
      seasonFinal2026 && i === frames.length - 1
        ? "La 25a d’en Pau."
        : headline(rows, frames[i - 1] ?? []),
    ),
  ];
  const rows = frames[month] ?? [];
  return (
    <section
      ref={chapter}
      id="victories"
      className="race-chapter"
      aria-label="La cursa per les victòries"
      style={{ "--race-steps": frames.length + 1 } as CSSProperties}
    >
      <div ref={stage} className="rec-scene race-spread">
        <div className="rec-sheet">
          <div className="rec-cap">Victòries individuals · 2026</div>
          <h2 className="race-headline">
            {titles.map((title, i) => (
              <span key={i} aria-hidden={i !== month + 1}>
                {title}
              </span>
            ))}
          </h2>
          <div className="rec-replay">
            <div className="replay-date">
              <b>
                {started
                  ? monthName.format(Date.UTC(2026, month, 1))
                  : "A la línia de sortida"}
              </b>
              <span>Victòries acumulades</span>
            </div>
            <div className="race-track">
              {started ? (
                <ol className="medal-list" aria-label="Podi del mes">
                  <AnimatePresence mode="popLayout">
                    {rows.map((p) => {
                      const face = players.get(p.id);
                      return (
                        <motion.li
                          key={p.id}
                          layout={reduced ? false : "position"}
                          initial={reduced ? false : { opacity: 0, x: 30 }}
                          exit={
                            reduced ? { opacity: 0 } : { opacity: 0, x: -30 }
                          }
                          animate={{
                            opacity: 1,
                            x: 0,
                            backgroundColor: ["#ecc76b", "#c8d3db", "#dca080"][
                              p.rank - 1
                            ],
                          }}
                          transition={
                            reduced ? { duration: 0 } : { duration: 0.45 }
                          }
                          value={p.rank}
                          data-rank={p.rank}
                        >
                          <span
                            className="race-place"
                            aria-label={"Posició " + p.rank}
                          >
                            {p.rank}
                          </span>
                          <span className="race-face" aria-hidden="true">
                            {face && (
                              <PlayerAvatar
                                player={face}
                                size={56}
                                expression={
                                  p.name === "Pau" && finished && p.rank === 1
                                    ? "smile"
                                    : "neutral"
                                }
                              />
                            )}
                          </span>
                          <Link to={"/jugador/" + p.id}>{p.name}</Link>
                          <b>{p.wins}</b>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ol>
              ) : (
                <div className="race-grid" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <div key={n}>
                      <span>{n}</span>
                      <i />
                      <b>–</b>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="replay-controls">
              <span className="race-scroll-hint">
                {finished
                  ? "Continua el resum ↓"
                  : started
                    ? "Mes següent ↓"
                    : "Baixa per començar ↓"}
              </span>
              <div className="race-months" aria-hidden="true">
                {frames.map((_, i) => (
                  <i key={i} data-past={i <= month} />
                ))}
              </div>
            </div>
            {finished && (
              <div className="replay-ending">
                {seasonFinal2026 ? "Classificació final" : "Continuarà…"}
              </div>
            )}
          </div>
          <a className="rec-match-link" href="#lliga-individual">
            Veure la classificació per punts ↓
          </a>
        </div>
      </div>
      <div className="race-distance" aria-hidden="true" />
    </section>
  );
}
