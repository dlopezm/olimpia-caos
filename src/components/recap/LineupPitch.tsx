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
  return (
    <figure className="rec-lineup-figure">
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
                <div className="rec-formation-row" key={j}>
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
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <figcaption>
        Clars a dalt · Foscos a baix. Posicions orientatives.
      </figcaption>
    </figure>
  );
}
