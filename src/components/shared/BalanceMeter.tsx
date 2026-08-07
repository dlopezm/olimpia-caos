import React from "react";
import { TEAM_LABEL } from "../../utils/team-labels";
import { getBalanceTone } from "../../utils/stat-colors";
import "./BalanceMeter.css";

interface BalanceMeterProps {
  /** Positive favours the light team, negative the dark team. */
  difference: number;
  lightValue: number;
  darkValue: number;
  /** Difference at which the teams stop reading as "fair". */
  midpoint?: number;
  label?: string;
}

const VERDICT: Record<"even" | "fair" | "skewed", string> = {
  even: "Molt igualat",
  fair: "Equilibrat",
  skewed: "Desequilibrat",
};

/**
 * Replaces the old "Diferència de X punts a favor de ◻️" sentence with a
 * tug-of-war meter: the number, a verdict, and which way the balance tips.
 */
export const BalanceMeter: React.FC<BalanceMeterProps> = ({
  difference,
  lightValue,
  darkValue,
  midpoint = 0.4,
  label = "Diferència",
}) => {
  const total = lightValue + darkValue;
  const lightShare = total > 0 ? (lightValue / total) * 100 : 50;
  const tone = getBalanceTone(difference, midpoint);
  const magnitude = Math.abs(difference);

  return (
    <div className="balance-meter oc-card">
      <div className="balance-top">
        <div className="balance-headline">
          <span className="oc-label">{label}</span>
          <span className="balance-num">{magnitude.toFixed(2)}</span>
        </div>
        <span className={`balance-verdict ${tone}`}>{VERDICT[tone]}</span>
      </div>

      <div
        className="balance-track"
        role="img"
        aria-label={`${TEAM_LABEL.light} ${lightValue.toFixed(2)}, ${
          TEAM_LABEL.dark
        } ${darkValue.toFixed(2)}`}
      >
        <span className="balance-side light" style={{ width: `${lightShare}%` }} />
        <span
          className="balance-side dark"
          style={{ width: `${100 - lightShare}%` }}
        />
        <span className="balance-mid" aria-hidden="true" />
      </div>

      <div className="balance-ends">
        <span>
          {TEAM_LABEL.light} {lightValue.toFixed(2)}
        </span>
        <span>
          {TEAM_LABEL.dark} {darkValue.toFixed(2)}
        </span>
      </div>
    </div>
  );
};
