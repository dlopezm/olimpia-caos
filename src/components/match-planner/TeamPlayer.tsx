import { Player } from "../../data/players";
import { TRUESKILL_CONSTANTS } from "../../constants";
import { calculateEnhancedAverage } from "../../trueskill-utils";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import { TeamColor } from "../../types/match";
import { TEAM_LABEL } from "../../utils/team-labels";
import "./TeamPlayer.css";

interface SelectedPlayerProps {
  player: Player;
  teamColor: TeamColor;
  onClick?: (player: Player) => void;
}

export const TeamPlayer = ({
  player,
  teamColor,
  onClick,
}: SelectedPlayerProps) => {
  const otherTeam = teamColor === "light" ? "dark" : "light";

  return (
    <button
      type="button"
      className="team-player"
      onClick={() => onClick?.(player)}
      title={`Mou ${player.name} a ${TEAM_LABEL[otherTeam]}`}
      aria-label={`${player.name}. Mou a ${TEAM_LABEL[otherTeam]}`}
    >
      <PlayerAvatar
        player={player}
        size={36}
        teamColor={teamColor}
        className="team-player-avatar"
      />

      <span className="team-player-main">
        <span className="team-player-name">{player.name}</span>
        {!player.isGuest && (
          <span className="team-player-stats">
            <span>ATK {player.attack.toFixed(1)}</span>
            <span>DEF {player.defense.toFixed(1)}</span>
            <span>FIS {player.physical.toFixed(1)}</span>
            <span>VIS {player.vision.toFixed(1)}</span>
            <span>TEC {player.technique.toFixed(1)}</span>
            <span>TS {(player.mu ?? TRUESKILL_CONSTANTS.DEFAULT_MU).toFixed(1)}</span>
          </span>
        )}
      </span>

      <span className="team-player-rating">
        {calculateEnhancedAverage(player).toFixed(2)}
      </span>
    </button>
  );
};
