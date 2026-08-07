import { MatchOutcomeLetter, TeamColor } from "../types/match";

/**
 * Team naming used across the UI.
 *
 * The ◻️/◼️ emoji render inconsistently across devices, so the interface
 * identifies teams by name + kit colour instead. The emoji are still used
 * in text shared to WhatsApp, where they work fine — see team-utils.ts.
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
