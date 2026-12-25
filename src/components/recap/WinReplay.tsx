import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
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
  const [playing, setPlaying] = useState(false);
  const started = month >= 0;
  const finished = month === frames.length - 1;
  useEffect(() => {
    if (!playing || finished) return;
    const timer = window.setTimeout(() => {
      setMonth(month + 1);
      if (month + 2 === frames.length) setPlaying(false);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [playing, month, finished, frames.length]);

  function toggle() {
    if (!started || finished) {
      setMonth(0);
      setPlaying(frames.length > 1);
    } else {
      setPlaying(!playing);
    }
  }
  const rows = frames[month] ?? [];
  return (
    <>
      <h2 className="race-headline">
        {started
          ? headline(rows, frames[month - 1] ?? [])
          : "Qui sumarà més victòries?"}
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
              {rows.map((p) => {
                const face = players.get(p.id);
                return (
                  <motion.li
                    key={p.id}
                    layout={reduced ? false : "position"}
                    initial={false}
                    animate={{
                      backgroundColor: ["#ecc76b", "#c8d3db", "#dca080"][
                        p.rank - 1
                      ],
                    }}
                    transition={reduced ? { duration: 0 } : { duration: 0.45 }}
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
          <button type="button" onClick={toggle}>
            {!started
              ? "Comença la cursa"
              : finished
                ? "Torna-la a veure"
                : playing
                  ? "Pausa"
                  : "Continua"}
          </button>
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
    </>
  );
}
