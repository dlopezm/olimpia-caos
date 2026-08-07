import React from "react";
import { MatchOutcomeLetter } from "../types/match";
import { getOutcomeClass } from "./stat-colors";
import { OUTCOME_LETTER, OUTCOME_TITLE } from "./team-labels";

interface ClickableMatchResultProps {
  result: MatchOutcomeLetter;
  matchId?: string;
  navigate?: (path: string) => void;
  size?: "small" | "medium" | "large";
}

export const ClickableMatchResult: React.FC<ClickableMatchResultProps> = ({
  result,
  matchId,
  navigate,
  size = "medium",
}) => {
  const className = `oc-pip ${getOutcomeClass(result)}${
    size === "small" ? " small" : ""
  }`;
  const label = OUTCOME_TITLE[result];

  if (!matchId || !navigate) {
    return (
      <span className={className} title={label} aria-label={label}>
        {OUTCOME_LETTER[result]}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={() => navigate(`/partit/${matchId}`)}
      title={`${label} — veure el partit`}
      aria-label={`${label} — veure el partit`}
    >
      {OUTCOME_LETTER[result]}
    </button>
  );
};
