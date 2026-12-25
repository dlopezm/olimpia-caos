import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import type { MatchResult } from "../../types/match";
import type { Player } from "../../data/players";
import { PlayerAvatar } from "../shared/PlayerAvatar";

import { seasonFinal2026 } from "./stories-2026";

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
    }, 1450);
    return () => window.clearTimeout(timer);
  }, [playing, month, end]);
  const label = new Intl.DateTimeFormat("ca", {
    month: "long",
    timeZone: "UTC",
  }).format(Date.UTC(2026, month, 1));
  const scale = Math.max(1, ...leaders.map((p) => p.wins));
  const totals = frames[month];
  const high = Math.max(0, ...totals.values());
  const front = Array.from(totals.entries())
    .filter(([, wins]) => wins === high)
    .map(([id]) => ({ id, name: players.get(id)?.name ?? id }))
    .sort((a, b) => a.name.localeCompare(b.name, "ca"));
  const names = front.map((p) => p.name);
  const tie = front.length > 1;
  const hasDuel =
    names.length === 2 && names.includes("Pau") && names.includes("Uri");
  const pau = leaders.find((p) => p.name === "Pau");
  const uri = leaders.find((p) => p.name === "Uri");
  const previous = frames[month - 1];
  let title =
    high === 0
      ? "Encara no hi ha victòries."
      : tie
        ? names.slice(0, -1).join(", ") +
          " i " +
          names[names.length - 1] +
          " empaten a " +
          high +
          (high === 1 ? " victòria." : " victòries.")
        : names[0] +
          " lidera amb " +
          high +
          (high === 1 ? " victòria." : " victòries.");
  if (hasDuel && pau && uri && previous) {
    const gap = (previous.get(pau.id) ?? 0) - (previous.get(uri.id) ?? 0);
    title =
      gap < 0
        ? "En Pau atrapa l’Uri."
        : gap > 0
          ? "L’Uri atrapa en Pau."
          : "En Pau i l’Uri continuen empatats.";
  }
  const contenders = [
    ...leaders,
    ...front.filter((p) => !leaders.some((l) => l.id === p.id)),
  ];
  const film = hasDuel
    ? [...front, ...contenders.filter((p) => !front.some((l) => l.id === p.id))]
    : contenders;
  return (
    <>
      <h2 className="race-headline">{title}</h2>
      <div className="rec-replay">
        <div className="replay-date">
          <b>{label}</b>
          <span>Victòries acumulades</span>
        </div>
        <div
          className="race-film"
          data-duel={hasDuel}
          style={{
            gridTemplateColumns: film
              .map((p) =>
                totals.get(p.id) === high && high > 0
                  ? hasDuel
                    ? "1.5fr"
                    : "1.6fr"
                  : "1fr",
              )
              .join(" "),
          }}
        >
          {film.map((p) => {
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
                        p.id === pau?.id && month === end ? "smile" : "neutral"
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
          {hasDuel && (
            <div className="race-dead-heat" aria-hidden="true">
              {high} | {high}
            </div>
          )}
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
            {seasonFinal2026 ? "Classificació final" : "Continuarà…"}
          </div>
        )}
      </div>
    </>
  );
}
