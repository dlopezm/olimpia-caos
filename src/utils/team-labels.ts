import { MatchOutcomeLetter, TeamColor } from "../types/match";

/**
 * Team naming used across the UI.
 *
 * The ◻️/◼️ emoji render inconsistently across devices, so both the interface
 * and copied/shared text identify teams by name instead.
 */
export const TEAM_LABEL: Record<TeamColor, string> = {
  light: "Clars",
  dark: "Foscos",
};

/** Catalan single-letter outcome: Victòria / Empat / Derrota. */
export const OUTCOME_LETTER: Record<MatchOutcomeLetter, string> = {
  W: "V",
  D: "E",
  L: "D",
};

export const OUTCOME_TITLE: Record<MatchOutcomeLetter, string> = {
  W: "Victòria",
  D: "Empat",
  L: "Derrota",
};
