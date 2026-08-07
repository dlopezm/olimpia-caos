import React from "react";
import { Player } from "../../data/players";
import "./TeamView.css";
import { TeamPlayer } from "./TeamPlayer";
import { TeamColor } from "../../types/match";
import { TEAM_LABEL } from "../../utils/team-labels";
import { calculateTeamEnhancedAverage } from "../../utils/team-utils";

interface TeamProps {
  players: Player[];
  teamColor: TeamColor;
  onClickPlayer: (player: Player) => void;
}

export const TeamView: React.FC<TeamProps> = ({
  players,
  teamColor,
  onClickPlayer,
}) => {
  const average = players.length > 0 ? calculateTeamEnhancedAverage(players) : 0;

  return (
    <section className={`team-col ${teamColor}`}>
      <h3 className="team-col-head">
        <span className="team-col-name">{TEAM_LABEL[teamColor]}</span>
        <span className="team-col-avg">{average.toFixed(2)}</span>
      </h3>

      <div className="team-col-list">
        {players.map((player) => (
          <TeamPlayer
            key={player._id}
            player={player}
            teamColor={teamColor}
            onClick={onClickPlayer}
          />
        ))}
      </div>
    </section>
  );
};
