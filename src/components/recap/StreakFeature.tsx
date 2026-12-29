import { track } from "../../analytics";
import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import { marcStreakExpression } from "./stories-2026";
import { ImpactLines } from "./OpeningShot";

function StreakFrame({
  game,
  player,
  players,
  step,
  count,
}: {
  game: MatchResult;
  player: Player;
  players: Map<string, Player>;
  step: number;
  count: number;
}) {
  const reduced = useReducedMotion();
  const light = game.localTeam.some((p) => p?._id === player._id);
  const team = light ? game.localTeam : game.awayTeam;
  return (
    <div
      className="streak-frame"
      id="ratxa-alineacio"
      data-final={step === count - 1}
    >
      <div className="streak-anchor">
        <ImpactLines />
        <PlayerAvatar
          player={player}
          size={220}
          expression={marcStreakExpression(step + 1)}
          teamColor={light ? "light" : "dark"}
        />
        <b>{player.name}</b>
      </div>
      <div className="streak-changing">
        <div className="streak-frame-heading">
          <span>
            Victòria{" "}
            <b>
              {step + 1}/{count}
            </b>
          </span>
          <time dateTime={game.date}>
            {game.date.slice(8, 10)}/{game.date.slice(5, 7)}
          </time>
        </div>
        <ul aria-label="Companys de partit">
          {team
            .filter((p) => p && p._id !== player._id)
            .map((p) => (
              <motion.li
                key={p._id}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0.5, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
              >
                <PlayerAvatar
                  player={players.get(p._id) ?? p}
                  size={75}
                  teamColor={light ? "light" : "dark"}
                />
                <span>{p.name}</span>
              </motion.li>
            ))}
        </ul>
        <Link
          className="frame-sheet"
          to={"/partit/" + game._id}
          aria-label={`${game.localScore}-${game.awayScore}. Clars contra Foscos. Marc M amb els ${light ? "Clars" : "Foscos"}. Fitxa del partit.`}
        >
          <b className={light ? "marc-score" : undefined}>{game.localScore}</b>-
          <b className={!light ? "marc-score" : undefined}>{game.awayScore}</b>
        </Link>
      </div>
    </div>
  );
}

export function StreakFeature({
  games,
  player,
  players,
  year,
  selectPlayer,
}: {
  games: MatchResult[];
  player: Player;
  players: Map<string, Player>;
  year: string;
  selectPlayer: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const sticky = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(true);
  useLayoutEffect(() => {
    const panel = sticky.current;
    if (!panel) return;
    const measure = () => setFits(panel.offsetHeight <= window.innerHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  const reading = useInView(section, { margin: "-40% 0px -40% 0px" });
  const manualAt = useRef<number | null>(null);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (reduced || !fits || window.innerHeight < 640) return;
    if (
      manualAt.current !== null &&
      Math.abs(manualAt.current - progress) < 0.12
    )
      return;
    manualAt.current = null;
    setStep(
      Math.round(Math.min(1, Math.max(progress, 0)) * (games.length - 1)),
    );
  });
  const featured = games[step] ?? games[0];
  const final = games[games.length - 1];
  if (!featured || !final) return null;
  return (
    <section
      className="rec-scene streak-feature"
      id="ratxa"
      data-reading={reading && fits}
      data-fits={fits}
      ref={section}
    >
      <div className="streak-sticky" ref={sticky}>
        <div className="rec-sheet">
          <div className="rec-cap">La ratxa de l’any</div>
          <h2>Marc M: nou victòries seguides.</h2>
          <p>
            Del 17 d’abril al 19 de juny va guanyar tots els partits que va
            jugar. És la ratxa més llarga del {year}.
          </p>
          <StreakFrame
            game={featured}
            player={player}
            players={players}
            step={step}
            count={games.length}
          />
          <div
            className="streak-steps"
            role="group"
            aria-label="Tria una victòria de la ratxa"
          >
            {games.map((game, i) => (
              <button
                type="button"
                key={game._id}
                aria-pressed={i === step}
                aria-controls="ratxa-alineacio"
                aria-description={"Victòria " + (i + 1) + ", " + game.date}
                onClick={() => {
                  track("recap_interaction", {
                    action: "streak_step_selected",
                  });
                  manualAt.current = scrollYProgress.get();
                  setStep(i);
                }}
              >
                <b>V</b>
                <small>{i + 1}</small>
              </button>
            ))}
          </div>
          <div className="streak-actions">
            <Link className="rec-match-link" to={"/partit/" + final._id}>
              Reviu la novena victòria →
            </Link>
            <button type="button" onClick={() => selectPlayer(player._id)}>
              El resum d’en Marc M →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
