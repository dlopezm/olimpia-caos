import React from "react";
import { Match } from "../../types/match";
import "./match.css";
import { calculateTeamDifference } from "../../generate-teams";
import { MatchHeader } from "./MatchHeader";
import { TeamComparison } from "../shared/TeamComparison";
import { PlayerTrueSkill } from "../../trueskill-utils";
import { getBalanceTone } from "../../utils/stat-colors";

interface MatchCardProps {
  match: Match;
  onExplore: (match: Match) => void;
  compact?: boolean;
  beforeRatings?: Map<string, PlayerTrueSkill>;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onExplore,
  compact = true,
  beforeRatings,
}) => {
  const difference = calculateTeamDifference(match.localTeam, match.awayTeam);
  const magnitude = Math.abs(difference);
  const tone = getBalanceTone(difference, 0.4);

  return (
    <article className="match-card" data-match-id={match._id}>
      <MatchHeader
        result={match.result}
        date={match.date}
        localScore={match.localScore}
        awayScore={match.awayScore}
        matchId={match._id}
        onExplore={() => onExplore(match)}
      />

      <div className="match-teams">
        <TeamComparison
          team1={match.localTeam}
          team2={match.awayTeam}
          compact={compact}
          beforeRatings={beforeRatings}
        />
      </div>

      <div className="match-foot">
        <span className={`match-balance ${tone}`}>
          <span aria-hidden="true">⚖</span>
          {magnitude.toFixed(2)}
        </span>
        <span className="match-balance-note">
          {magnitude < 0.005
            ? "Igualtat màxima"
            : "Diferència de punts de crack"}
        </span>
      </div>
    </article>
  );
};
