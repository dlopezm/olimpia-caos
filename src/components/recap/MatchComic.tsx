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
import { ImpactLines, MatchBall } from "./OpeningShot";
import { PlayerAvatar } from "../shared/PlayerAvatar";

export function LongPitch() {
  const field = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: field,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(
    scrollYProgress,
    [0, 0.45, 0.82, 1],
    [1.32, 0.82, 0.16, 0.08],
  );
  const top = useTransform(
    scrollYProgress,
    [0, 0.45, 0.82, 1],
    ["95%", "67%", "31%", "26%"],
  );
  const left = useTransform(
    scrollYProgress,
    [0, 0.45, 0.82, 1],
    ["25%", "37%", "49%", "50%"],
  );
  const roll = useTransform(scrollYProgress, [0, 1], [-80, 110]);
  return (
    <div ref={field} className="long-field" aria-hidden="true">
      <svg
        className="distance-ground"
        viewBox="0 0 800 320"
        preserveAspectRatio="none"
      >
        <path fill="#d2e0d4" d="M0 0h800v320H0z" />
        <path
          fill="#7fa49b"
          d="m0 54 130 6 120 -1 112 8 100 -5 166 -4 172 -12v36H0Z"
        />
        <path
          fill="#223941"
          d="m0 57 190 6 210 8 200 -9 200 -11v21l-400 5L0 73Z"
        />
        <path fill="#89ad98" d="M0 75 400 77 800 72v248H0Z" />
        <path
          fill="#729a87"
          d="M0 90q385 -16 800 -5v9Q380 86 0 106Z M0 138q400 -51 800 -28v22Q410 97 0 173Z M0 246q340 -101 800 -98v48Q370 175 0 321Z"
        />
        <g fill="#f3ecd7">
          <path d="M0 314 388 79 6 320H0ZM800 306 416 79 800 316Z" />
          <path d="M242 170q163 -23 310 -9l4 2q-153 -12 -317 9Z" />
        </g>
        <g fill="#273c41">
          <path d="m4 267 60 -34 -19 13Z M95 191l40 -19 -15 10Z M131 285l68 -53 -52 45Z M669 214l-39 -25 24 12Z M777 254l-73 -45 63 32Z M685 284l-78 -65 60 43Z M90 117l52 -8 -34 7Z" />
        </g>
      </svg>
      <div className="field-goal" />
      <motion.div
        className="distance-ball"
        style={reduced ? undefined : { left, top, scale, rotate: roll }}
      >
        <svg viewBox="-121 -112 240 230">
          <MatchBall />
        </svg>
      </motion.div>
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
  const stage = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stage,
    offset: ["start end", "center center"],
  });
  const left = useTransform(scrollYProgress, [0, 0.9, 1], ["21%", "0%", "0%"]);
  const right = useTransform(
    scrollYProgress,
    [0, 0.9, 1],
    ["-21%", "0%", "0%"],
  );
  const cut = useTransform(scrollYProgress, [0, 0.82, 1], [0, 1, 1]);
  const last = games[games.length - 1];
  if (!last) return null;
  const roster = [...last.localTeam, ...last.awayTeam];
  const nacho = roster.find((p) => p?.name === "Nacho");
  const david = roster.find((p) => p?.name === "David M");
  if (!nacho || !david) return null;
  return (
    <div className="duel-page">
      <div className="duel-prologue">
        <div className="duel-together">
          <span aria-hidden="true">
            {[nacho, david].map((p) => (
              <PlayerAvatar
                key={p._id}
                player={players.get(p._id) ?? p}
                size={66}
                teamColor={
                  games[0].localTeam.some((m) => m?._id === p._id)
                    ? "light"
                    : "dark"
                }
              />
            ))}
          </span>
          <h3>Quatre victòries junts.</h3>
        </div>
        <div className="duel-stamps">
          {games.slice(0, 4).map((m, i) => (
            <motion.div
              key={m._id}
              initial={reduced ? false : { y: 7 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.22 }}
            >
              <Link
                to={"/partit/" + m._id}
                aria-description={
                  "Victòria del " +
                  m.date +
                  " · Clars " +
                  m.localScore +
                  ", Foscos " +
                  m.awayScore
                }
              >
                <small>
                  {m.date.slice(8, 10)}/{m.date.slice(5, 7)}
                </small>
                <strong>
                  {m.localScore}–{m.awayScore}
                </strong>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="duel-stage" ref={stage}>
        <svg
          className="duel-fracture"
          viewBox="0 0 640 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M383 -5 334 104 347 98 296 198 308 195 249 325H645V-5Z"
            fill="#ed967d"
          />
          <path
            d="M383 -5 334 104 347 98 296 198 308 195 249 325"
            fill="none"
            stroke="#1b2531"
            strokeWidth="9"
          />
          <motion.path
            d="M383 -5 334 104 347 98 296 198 308 195 249 325"
            fill="none"
            stroke="#fcf6e8"
            strokeWidth="5"
            style={{ pathLength: reduced ? 1 : cut }}
          />
        </svg>
        <ImpactLines />
        <h3>
          <span>18 de desembre.</span> Avui, rivals.
        </h3>
        <div className="duel-cutins">
          {[nacho, david].map((p, i) => (
            <motion.div
              key={p._id}
              className="duel-cutin"
              style={{ x: reduced ? 0 : i === 0 ? left : right }}
            >
              <PlayerAvatar
                player={players.get(p._id) ?? p}
                size={230}
                teamColor={
                  last.awayTeam.some((a) => a?._id === p._id) ? "dark" : "light"
                }
              />
              <b>{p.name}</b>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="duel-score">
        <motion.div
          className="duel-result"
          initial={reduced ? false : { scale: 0.9 }}
          whileInView={{ scale: 1 }}
          transition={{ duration: 0.26, ease: "easeOut" }}
          viewport={{ once: true, amount: 0.65 }}
        >
          <span>
            Foscos <b>{last.awayScore}</b>
          </span>
          <i aria-hidden="true">·</i>
          <span>
            Clars <b>{last.localScore}</b>
          </span>
        </motion.div>
        <div className="duel-aftermath">
          <p>
            En David M encadena la cinquena victòria. La ratxa d’en Nacho es
            queda en cinc.
          </p>
          <Link className="rec-match-link" to={"/partit/" + last._id}>
            Fitxa del partit →
          </Link>
        </div>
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
