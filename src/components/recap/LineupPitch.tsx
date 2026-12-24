import { motion, useReducedMotion } from "motion/react";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";
import type { AvatarExpression } from "../../utils/avatar-utils";
import { PlayerAvatar } from "../shared/PlayerAvatar";

// Lucas won his only appearance 14–13. NilV's first win was the 18–9.
const expressions: Record<string, Record<string, AvatarExpression>> = {
  "856deb70-d1a9-4a23-a3d8-82e287556693": {
    "947c444c-1bac-4ad5-ba23-782393f6547b": "wink",
  },
  "b1226004-320c-46a1-b78e-045c56b276d5": {
    "27d030d0-4488-4f6b-893e-88c5e36560e1": "smile",
  },
};

export function LineupPitch({
  match,
  players,
}: {
  match: MatchResult;
  players: Map<string, Player>;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.figure
      className="rec-lineup-figure"
      initial={reduced ? false : "ready"}
      whileInView="field"
      viewport={{ once: true, amount: 0.35 }}
    >
      <div className="rec-field">
        <div className="rec-field-lines" aria-hidden="true">
          <i />
          <b />
          <b />
        </div>
        {[match.localTeam, match.awayTeam].map((team, i) => {
          const lineup = team.filter(Boolean);
          const mid = Math.ceil(lineup.length / 2);
          const rows = [lineup.slice(0, mid), lineup.slice(mid)].filter(
            (row) => row.length,
          );
          if (i === 1) rows.reverse();
          return (
            <div
              key={i}
              className="rec-half"
              role="group"
              aria-label={i === 0 ? "Clars" : "Foscos"}
            >
              {rows.map((row, j) => (
                <motion.div
                  className="rec-formation-row"
                  key={j}
                  variants={{
                    ready: { opacity: 0, y: i === 0 ? -38 : 38 },
                    field: { opacity: 1, y: 0 },
                  }}
                  transition={{
                    duration: 0.48,
                    ease: "easeOut",
                    delay: (i === 0 ? j : rows.length - 1 - j) * 0.14,
                  }}
                >
                  {row.map((p) => (
                    <div
                      className={
                        "rec-field-player " + (i === 0 ? "light" : "dark")
                      }
                      key={p._id}
                    >
                      <span aria-hidden="true">
                        <PlayerAvatar
                          player={players.get(p._id) ?? p}
                          size={76}
                          teamColor={i === 0 ? "light" : "dark"}
                          expression={expressions[match._id]?.[p._id]}
                        />
                      </span>
                      <b>{p.name}</b>
                    </div>
                  ))}
                </motion.div>
              ))}
            </div>
          );
        })}
      </div>
    </motion.figure>
  );
}
