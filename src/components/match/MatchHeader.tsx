import React from "react";
import { FaMagnifyingGlassChart } from "react-icons/fa6";
import { TEAM_LABEL } from "../../utils/team-labels";

interface MatchHeaderProps {
  result: "white" | "dark" | "draw";
  date: string;
  localScore?: number;
  awayScore?: number;
  matchId: string;
  onExplore: () => void;
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("ca-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const MatchHeader: React.FC<MatchHeaderProps> = ({
  result,
  date,
  localScore,
  awayScore,
  onExplore,
}) => {
  const hasScore = localScore != null && awayScore != null;
  const lightWon = result === "white";
  const darkWon = result === "dark";

  return (
    <div className="match-header">
      <div className="match-scoreline">
        <span className={`match-team light ${lightWon ? "won" : ""}`.trim()}>
          <span className="oc-swatch light" aria-hidden="true" />
          {TEAM_LABEL.light}
        </span>

        {hasScore ? (
          <span className="match-score">
            <span className={lightWon ? "won" : "lost"}>{localScore}</span>
            <span className="sep" aria-hidden="true">
              :
            </span>
            <span className={darkWon ? "won" : "lost"}>{awayScore}</span>
          </span>
        ) : (
          <span className="match-score no-score" aria-label="Sense resultat">
            —
          </span>
        )}

        <span
          className={`match-team dark trailing ${darkWon ? "won" : ""}`.trim()}
        >
          {TEAM_LABEL.dark}
          <span className="oc-swatch dark" aria-hidden="true" />
        </span>
      </div>

      <div className="match-meta">
        <span className="match-date">
          {formatDate(date)}
          {result === "draw" && " · Empat"}
        </span>
        <button
          type="button"
          className="oc-btn ghost match-explore"
          onClick={onExplore}
        >
          Explora <FaMagnifyingGlassChart aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
