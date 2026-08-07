/**
 * Shared colour helpers for stat display.
 *
 * These used to be duplicated as hardcoded hex in PlayerList.tsx and
 * PlayerPage.tsx, which meant they were invisible to the dark theme.
 * They now resolve to theme tokens defined in theme.css.
 */

import { MatchOutcomeLetter } from "../types/match";

/** Background token for a 1-5 attribute rating, as a five-stop heat scale. */
export const getStatHeat = (value: number): string => {
  if (value >= 4.25) return "var(--heat-5)";
  if (value >= 3.75) return "var(--heat-4)";
  if (value >= 3) return "var(--heat-3)";
  if (value >= 2.25) return "var(--heat-2)";
  return "var(--heat-1)";
};

/** Foreground token that stays legible on every heat stop, in both themes. */
export const STAT_HEAT_INK = "var(--heat-ink)";

/** Semantic colour token for a win / draw / loss outcome. */
export const getOutcomeColor = (outcome: MatchOutcomeLetter): string => {
  if (outcome === "W") return "var(--win)";
  if (outcome === "D") return "var(--draw)";
  return "var(--loss)";
};

/** Modifier class for the shared `.oc-pip` primitive. */
export const getOutcomeClass = (outcome: MatchOutcomeLetter): string => {
  if (outcome === "W") return "win";
  if (outcome === "D") return "draw";
  return "loss";
};

/**
 * Maps a team-balance difference onto a semantic token.
 * Small differences read as balanced (good), large ones as lopsided.
 */
export const getBalanceTone = (
  difference: number,
  midpoint: number,
): "even" | "fair" | "skewed" => {
  const diff = Math.abs(difference);
  if (diff <= midpoint * 0.4) return "even";
  if (diff <= midpoint) return "fair";
  return "skewed";
};
