import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import type { MatchResult } from "../../types/match";
import type { Player } from "../../data/players";
import { PlayerAvatar } from "../shared/PlayerAvatar";

export function LongPitch() {
  const field = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: field,
    offset: ["start end", "end start"],
  });
  const stretch = useTransform(scrollYProgress, [0, 0.65, 1], [0.65, 1.8, 2.4]);
  return (
    <div ref={field} className="long-field" aria-hidden="true">
      <div className="field-goal" />
      <motion.div
        className="field-distance"
        style={{ scaleY: reduced ? 1 : stretch }}
      />
    </div>
  );
}

export function MatchComic({
  games,
  players,
}: {
  games: MatchResult[];
  players: Map<string, Player>;
}) {
  const reduced = useReducedMotion();
  const last = games[games.length - 1];
  const pair = ["Nacho", "David M"].map((name) =>
    [...last.localTeam, ...last.awayTeam].find((p) => p?.name === name),
  );
  if (!pair[0] || !pair[1]) return null;
  const portraits = (split: boolean) =>
    pair.map(
      (p, i) =>
        p && (
          <motion.div
            key={p._id}
            className="duel-face"
            initial={split && !reduced ? { x: i === 0 ? 16 : -16 } : false}
            whileInView={{ x: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5 }}
          >
            <PlayerAvatar
              player={players.get(p._id) ?? p}
              size={86}
              teamColor={
                split && last.awayTeam.some((a) => a?._id === p._id)
                  ? "dark"
                  : "light"
              }
            />
            <b>{p.name}</b>
          </motion.div>
        ),
    );
  return (
    <div className="duel-page">
      <div className="duel-panel">
        <h3>Quatre victòries junts.</h3>
        <div className="duel-faces">{portraits(false)}</div>
        <div className="duel-stamps">
          {games.slice(0, 4).map((m, i) => (
            <motion.div
              key={m._id}
              initial={reduced ? false : { scale: 1.15, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.2 }}
            >
              <Link
                to={"/partit/" + m._id}
                aria-label={"Victòria del " + m.date}
              >
                V{" "}
                <small>
                  {m.date.slice(8, 10)}/{m.date.slice(5, 7)}
                </small>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="duel-panel duel-split">
        <h3>18 de desembre. Avui, rivals.</h3>
        <div className="duel-faces">{portraits(true)}</div>
      </div>
      <div className="duel-panel duel-score">
        <Link to={"/partit/" + last._id}>
          <b>
            Foscos {last.awayScore} · Clars {last.localScore}
          </b>{" "}
          <span>Fitxa del partit →</span>
        </Link>
        <p>
          En David M encadena la cinquena victòria. La ratxa d’en Nacho es queda
          en cinc.
        </p>
        <div className="duel-teams">
          {[last.awayTeam, last.localTeam].map((team, i) => (
            <div key={i}>
              <b>{i === 0 ? "Foscos" : "Clars"}</b>{" "}
              {team
                .filter(Boolean)
                .map((p) => p.name)
                .join(" · ")}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
