import { Player } from "../data/players";
import { calculateEnhancedAverage } from "../trueskill-utils";
import { TEAM_LABEL } from "./team-labels";

export const formatTeamNames = (team: Player[]): string => {
  return team.map((p) => p.name).join(", ");
};

const formatTeamShareStats = (players: Player[]) => ({
  rating: calculateTeamEnhancedAverage(players).toFixed(2),
  trueSkill: calculateTeamTrueSkillAverage(players).toFixed(1),
});

/**
 * Formats a complete team distribution for copying/sharing. Plain text labels
 * avoid the platform-dependent light/dark square emoji used previously.
 */
export const formatTeamDistributionForSharing = (
  lightTeam: Player[],
  darkTeam: Player[],
): string => {
  const playerRowCount = Math.max(lightTeam.length, darkTeam.length);
  const playerRows = Array.from({ length: playerRowCount }, (_, index) => [
    lightTeam[index]?.name ?? "",
    darkTeam[index]?.name ?? "",
  ]);
  const leftColumn = [
    TEAM_LABEL.light.toUpperCase(),
    ...playerRows.map(([name]) => name),
  ];
  const leftColumnWidth = Math.max(...leftColumn.map((value) => value.length));
  const formatColumns = (left: string, right: string) =>
    `${left.padEnd(leftColumnWidth + 3)}${right}`.trimEnd();

  const lightStats = formatTeamShareStats(lightTeam);
  const darkStats = formatTeamShareStats(darkTeam);

  return [
    "```",
    formatColumns(
      TEAM_LABEL.light.toUpperCase(),
      TEAM_LABEL.dark.toUpperCase(),
    ),
    ...playerRows.map(([lightPlayer, darkPlayer]) =>
      formatColumns(lightPlayer, darkPlayer),
    ),
    "```",
    `Rating: ${lightStats.rating} / ${darkStats.rating}`,
    `TS: ${lightStats.trueSkill} / ${darkStats.trueSkill}`,
  ].join("\n");
};

export const calculateTeamEnhancedAverage = (team: Player[]): number => {
  return (
    team.reduce((acc, p) => acc + calculateEnhancedAverage(p), 0) / team.length
  );
};

export const calculateTeamTrueSkillAverage = (team: Player[]): number => {
  return team.reduce((acc, p) => acc + (p.mu || 25), 0) / team.length;
};

// Creates gradient from green (0) to red (maxThreshold)
export const getGradientColor = (
  value: number,
  maxThreshold: number,
): string => {
  const ratio = Math.min(value / maxThreshold, 1);
  const red = Math.round(255 * ratio);
  const green = Math.round(255 * (1 - ratio));
  return `rgb(${red}, ${green}, 0)`;
};
