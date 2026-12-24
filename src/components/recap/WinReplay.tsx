import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import type { MatchResult } from "../../types/match";
import type { Player } from "../../data/players";
import { PlayerAvatar } from "../shared/PlayerAvatar";

type Leader = { id: string; name: string; wins: number };
export function WinReplay({
  games,
  leaders,
  players,
}: {
  games: MatchResult[];
  leaders: Leader[];
  players: Map<string, Player>;
}) {
  const reduced = useReducedMotion();
  const frames = useMemo(() => {
    const totals = new Map<string, number>();
    return Array.from({ length: 12 }, (_, i) => {
      for (const m of games.filter(
        (m) => Number(m.date.slice(5, 7)) === i + 1,
      )) {
        if (m.result === "draw") continue;
        for (const p of (m.result === "white"
          ? m.localTeam
          : m.awayTeam
        ).filter(Boolean))
          if (!p.isGuest) totals.set(p._id, (totals.get(p._id) ?? 0) + 1);
      }
      return new Map(totals);
    });
  }, [games]);
  const end = Number(games[games.length - 1].date.slice(5, 7)) - 1;
  const [month, setMonth] = useState(end),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || month >= end) return;
    const timer = window.setTimeout(() => {
      setMonth(month + 1);
      if (month + 1 === end) setPlaying(false);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [playing, month, end]);
  const label = new Intl.DateTimeFormat("ca", {
    month: "long",
    timeZone: "UTC",
  }).format(Date.UTC(2026, month, 1));
  const mostWins = Math.max(0, ...frames[month].values());
  const scale = Math.max(1, ...leaders.map((p) => p.wins));
  const pau = leaders.find((p) => p.name === "Pau"),
    uri = leaders.find((p) => p.name === "Uri");
  const caught =
    !!pau &&
    !!uri &&
    month > 0 &&
    (frames[month - 1].get(pau.id) ?? 0) <
      (frames[month - 1].get(uri.id) ?? 0) &&
    frames[month].get(pau.id) === frames[month].get(uri.id);
  return (
    <div className="rec-replay">
      <div className="replay-date">
        <b>{label}</b>
        <span>Victòries acumulades</span>
      </div>
      <div className="race-film">
        {leaders.map((p) => {
          const wins = frames[month].get(p.id) ?? 0;
          const face = players.get(p.id);
          return (
            <div key={p.id} className="replay-row">
              <div className="race-closeup" aria-hidden="true">
                {face && (
                  <PlayerAvatar
                    player={face}
                    size={160}
                    expression={
                      p.id === pau?.id && wins > 0 && wins === mostWins
                        ? "smile"
                        : "neutral"
                    }
                  />
                )}
              </div>
              <Link to={"/jugador/" + p.id}>{p.name}</Link>
              <div className="replay-lane">
                <div
                  className="replay-run"
                  style={{
                    width: (100 * wins) / scale + "%",
                    transition: reduced ? "none" : undefined,
                  }}
                />
              </div>
              <motion.b
                key={wins}
                initial={reduced ? false : { y: 5 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.18 }}
              >
                {wins}
              </motion.b>
            </div>
          );
        })}
      </div>
      <div className="replay-controls">
        <button
          type="button"
          onClick={() => {
            if (playing) {
              setPlaying(false);
              return;
            }
            if (month === end) setMonth(0);
            setPlaying(true);
          }}
        >
          {playing ? "Pausa" : month === end ? "Reviu la cursa" : "Continua"}
        </button>
        <input
          type="range"
          min={0}
          max={end}
          value={month}
          aria-label="Mes de la cursa"
          aria-valuetext={label}
          onChange={(e) => {
            setPlaying(false);
            setMonth(Number(e.target.value));
          }}
        />
      </div>
      {month === end && (
        <div className="replay-ending">
          {games.length < 48 ? "Continuarà…" : "Classificació final"}
        </div>
      )}
      {caught && (
        <p className="replay-tie">
          En Pau atrapa l’Uri: {frames[month].get(pau.id)} victòries cadascun.
        </p>
      )}
    </div>
  );
}
