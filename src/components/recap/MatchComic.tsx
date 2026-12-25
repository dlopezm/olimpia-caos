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
import { ImpactLines } from "./OpeningShot";
import { PlayerAvatar } from "../shared/PlayerAvatar";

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
  const sharedWins = games.slice(0, 4);
  const chartMax = Math.max(
    1,
    ...sharedWins.flatMap((m) => [m.localScore ?? 0, m.awayScore ?? 0]),
  );
  return (
    <>
      <section
        className="rec-scene duel-chapter duel-friends"
        id="duel"
        aria-labelledby="duel-friends-title"
      >
        <div className="rec-sheet">
          <div className="rec-cap">David M i Nacho · Novembre — desembre</div>
          <h2 id="duel-friends-title">Junts, qui els atura?</h2>
          <div className="duel-prologue">
            <div className="duel-together">
              <span aria-hidden="true">
                {[david, nacho].map((p) => (
                  <PlayerAvatar
                    key={p._id}
                    player={players.get(p._id) ?? p}
                    size={140}
                    expression="slightSmile"
                    teamColor={
                      games[0].localTeam.some((m) => m?._id === p._id)
                        ? "light"
                        : "dark"
                    }
                  />
                ))}
              </span>
              <div>
                <h3>Quatre divendres. Quatre victòries.</h3>
                <p>
                  En David M i en Nacho, sempre amb la samarreta dels Clars.
                </p>
                <small className="duel-key">
                  Marcadors en ordre Clars – Foscos
                </small>
              </div>
            </div>
            <div className="duel-stamps">
              {sharedWins.map((m, i) => (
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
                    <span className="duel-ink-bars" aria-hidden="true">
                      {[m.localScore, m.awayScore].map((score, side) => (
                        <i
                          key={side}
                          style={{
                            width: ((score ?? 0) / chartMax) * 100 + "%",
                          }}
                        />
                      ))}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
          <p className="duel-turn">
            Fins que arriba el sorteig del 18 de desembre. En Nacho continua de
            clar. En David M, de fosc.
          </p>
          <a className="rec-match-link" href="#duel-resultat">
            Qui s’endú el duel? ↓
          </a>
        </div>
      </section>
      <section
        className="rec-scene duel-chapter duel-reveal"
        id="duel-resultat"
        aria-labelledby="duel-result-title"
      >
        <div className="rec-sheet">
          <div className="rec-cap">18 de desembre · El cara a cara</div>
          <h2 id="duel-result-title">El duel és d’en David M.</h2>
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
              <em>Avui, rivals.</em>
            </h3>
            <div className="duel-cutins">
              {[david, nacho].map((p, i) => (
                <motion.div
                  key={p._id}
                  className="duel-cutin"
                  style={{ x: reduced ? 0 : i === 0 ? left : right }}
                >
                  <PlayerAvatar
                    player={players.get(p._id) ?? p}
                    size={230}
                    teamColor={
                      last.awayTeam.some((a) => a?._id === p._id)
                        ? "dark"
                        : "light"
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
      </section>
    </>
  );
}
