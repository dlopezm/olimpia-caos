import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useMotionValueEvent,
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
  const chapter = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    const measure = () =>
      node.style.setProperty("--duel-height", node.offsetHeight + "px");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({
    target: chapter,
    offset: ["start 12%", "end end"],
  });
  const [triggered, setTriggered] = useState(false);
  const [rivals, setRivals] = useState(false);
  const sequence = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (progress >= 0.05) setTriggered(true);
    else if (progress <= 0.005) setTriggered(false);
  });
  // A fling can carry the document beyond the chapter in a single frame.
  // Remember gestures from this panel so we can recover that overshoot without
  // intercepting direct links to later chapters.
  const gestureAt = useRef(-Infinity);
  const markGesture = () => {
    gestureAt.current = performance.now();
  };
  useLayoutEffect(() => {
    const section = chapter.current;
    const frame = panel.current;
    if (!triggered || reduced || rivals || !section || !frame) return;
    const bounds = section.getBoundingClientRect();
    const fromPanel = performance.now() - gestureAt.current < 1200;
    gestureAt.current = -Infinity;
    if (
      bounds.top > window.innerHeight * 0.12 ||
      (bounds.bottom <= window.innerHeight && !fromPanel)
    )
      return;

    const root = document.documentElement;
    const start = window.scrollY + bounds.top;
    const travel = section.offsetHeight - window.innerHeight;
    // Keep the portrait visible even when the chapter is taller than a phone
    // held in landscape. Stay beyond the reset threshold on releasing the pin.
    const portrait = frame.querySelector(".duel-stage");
    const portraitOffset = portrait
      ? portrait.getBoundingClientRect().top - frame.getBoundingClientRect().top
      : 0;
    const pinY = Math.round(
      start +
        Math.min(
          Math.max(-bounds.top, travel * 0.06),
          Math.max(travel * 0.1, portraitOffset - 20),
        ),
    );
    root.classList.add("duel-playing");
    const holdPosition = () => {
      if (Math.abs(window.scrollY - pinY) > 1)
        window.scrollTo({ top: pinY, behavior: "instant" });
    };
    holdPosition();
    window.addEventListener("scroll", holdPosition, { passive: true });
    const release = () => {
      window.removeEventListener("scroll", holdPosition);
      root.classList.remove("duel-playing");
    };
    window.addEventListener("hashchange", release);
    return () => {
      release();
      window.removeEventListener("hashchange", release);
    };
  }, [triggered, reduced, rivals]);
  useEffect(() => {
    if (!triggered || reduced) {
      sequence.set(triggered ? 1 : 0);
      setRivals(triggered);
      return;
    }
    const playback = animate(sequence, 1, {
      duration: 0.85,
      ease: "linear",
      onComplete: () => setRivals(true),
    });
    return () => playback.stop();
  }, [triggered, reduced, sequence]);
  const split = useTransform(sequence, [0, 0.78], [0, 1]);
  const change = useTransform(sequence, [0.35, 0.68], [0, 1]);
  const together = useTransform(change, [0, 1], [1, 0]);
  const left = useTransform(split, [0, 1], ["24%", "0%"]);
  const right = useTransform(split, [0, 1], ["-24%", "0%"]);
  const turnLeft = useTransform(split, [0, 1], [0, 30]);
  const turnRight = useTransform(split, [0, 1], [0, -30]);
  const crack = useTransform(
    split,
    [0, 1],
    ["inset(0 0 100% 0)", "inset(0 0 0% 0)"],
  );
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
        id="duel"
        className="rec-scene duel-chapter duel-friends"
        aria-labelledby="duel-friends-title"
        onTouchMove={markGesture}
        onWheel={markGesture}
      >
        <div className="rec-sheet">
          <div className="rec-cap">David M i Nacho · Novembre — desembre</div>
          <h2 id="duel-friends-title">Junts, ningú els atura</h2>
          <div className="duel-friends-portrait" aria-hidden="true">
            {[david, nacho].map((p) => (
              <PlayerAvatar
                key={p._id}
                player={players.get(p._id) ?? p}
                size={160}
                expression="smile"
                teamColor="light"
              />
            ))}
          </div>
          <div className="duel-prologue">
            <div className="duel-together">
              <div>
                <h3>Quatre divendres. Quatre victòries.</h3>
                <p>
                  En David M i en Nacho, sempre amb la samarreta dels Clars.
                </p>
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
        </div>
      </section>
      <section
        ref={chapter}
        onTouchMove={markGesture}
        onWheel={markGesture}
        className="duel-scroll"
        id="duel-rivals"
        aria-labelledby="duel-rivals-title"
      >
        <div ref={panel} className="rec-scene duel-chapter duel-friends">
          <div className="rec-sheet">
            <div className="rec-cap">18 de desembre · Ara, rivals</div>
            <h2 id="duel-rivals-title">En David M passa al costat fosc.</h2>
            <div
              className="duel-stage"
              aria-label="David M i Nacho, de companys a rivals"
            >
              <motion.svg
                className="duel-fracture"
                style={{
                  clipPath: reduced ? undefined : crack,
                  opacity: reduced ? change : 1,
                }}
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
                />
              </motion.svg>
              <motion.div className="duel-speed" style={{ opacity: change }}>
                <ImpactLines />
              </motion.div>

              <div className="duel-cutins">
                {[david, nacho].map((p, i) => (
                  <motion.div
                    key={p._id}
                    className="duel-cutin"
                    style={{ x: reduced ? 0 : i === 0 ? left : right }}
                  >
                    <motion.div
                      className="duel-turn-face"
                      style={{
                        rotateY: reduced ? 0 : i === 0 ? turnLeft : turnRight,
                      }}
                    >
                      <motion.span style={{ opacity: together }}>
                        <PlayerAvatar
                          player={players.get(p._id) ?? p}
                          size={230}
                          expression="smile"
                          teamColor="light"
                        />
                      </motion.span>
                      <motion.span
                        className="duel-rival-face"
                        style={{ opacity: change }}
                      >
                        <PlayerAvatar
                          player={players.get(p._id) ?? p}
                          size={230}
                          expression="sideGlance"
                          teamColor={
                            last.awayTeam.some((a) => a?._id === p._id)
                              ? "dark"
                              : "light"
                          }
                        />
                      </motion.span>
                    </motion.div>
                    <b>{p.name}</b>
                  </motion.div>
                ))}
              </div>
            </div>
            <p className="duel-turn">
              En Nacho continua de clar. Avui, cara a cara.
            </p>
            <span className="duel-cue">Baixa per veure el duel ↓</span>
          </div>
        </div>
        <div className="duel-distance" aria-hidden="true" />
      </section>
      <section
        className="rec-scene duel-chapter duel-reveal"
        id="duel-resultat"
        aria-labelledby="duel-result-title"
      >
        <div
          className="rec-sheet"
          style={{ visibility: rivals ? "visible" : "hidden" }}
        >
          <div className="rec-cap">18 de desembre · El cara a cara</div>
          <h2 id="duel-result-title">En David M s’endú el duel.</h2>
          <div className="duel-score">
            <motion.div
              className="duel-result"
              initial={reduced ? false : { scale: 0.9 }}
              whileInView={{ scale: 1 }}
              transition={{ duration: 0.26, ease: "easeOut" }}
              viewport={{ once: true, amount: 0.65 }}
            >
              <div className="duel-victor" aria-hidden="true">
                <ImpactLines />
                <PlayerAvatar
                  player={players.get(david._id) ?? david}
                  size={200}
                  expression="smile"
                  teamColor="dark"
                />
              </div>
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
