import React from "react";
import { Player } from "../../data/players";
import { PlayerTrueSkill } from "../../trueskill-utils";
import { PlayerTrueSkillDisplay } from "./PlayerTrueSkillDisplay";
import { TeamColor } from "../../types/match";
import { TEAM_LABEL } from "../../utils/team-labels";

interface TeamTrueSkillDisplayProps {
  team: Player[];
  teamColor: TeamColor;
  beforeRatings?: Map<string, PlayerTrueSkill>;
  afterRatings?: Map<string, PlayerTrueSkill>;
}

export const TeamTrueSkillDisplay: React.FC<TeamTrueSkillDisplayProps> = ({
  team,
  teamColor,
  beforeRatings,
  afterRatings,
}) => {
  // Sort players by enhanced average (TS+Avg) in descending order
  const sortedTeam = [...team].sort((a, b) => {
    const aEnhanced = a.enhancedAverage || 0;
    const bEnhanced = b.enhancedAverage || 0;
    return bEnhanced - aEnhanced; // Descending order (highest first)
  });

  return (
    <div className="team-trueskill-display">
      <h3 className={`team-header ${teamColor}`}>
        <span className={`oc-swatch ${teamColor}`} aria-hidden="true" />
        {TEAM_LABEL[teamColor]}
      </h3>

      <div className="players-list">
        {sortedTeam.map((player) => (
          <PlayerTrueSkillDisplay
            key={player._id}
            player={player}
            beforeRating={beforeRatings?.get(player._id)}
            afterRating={afterRatings?.get(player._id)}
          />
        ))}
      </div>
    </div>
  );
};
