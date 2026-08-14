import { MatchPlayer, MatchResult } from "../types/match";

interface MatchHistoryTriviaBase {
  playerIds: string[];
  playerNames: string[];
}

export interface WinningStreakTrivia extends MatchHistoryTriviaBase {
  kind: "winningStreak";
  /** Consecutive wins including the match being described. */
  streak: number;
}

export interface WinningStreakEndedTrivia extends MatchHistoryTriviaBase {
  kind: "winningStreakEnded";
  /** Consecutive wins immediately preceding the loss being described. */
  streak: number;
}

export interface VersusBreakthroughTrivia extends MatchHistoryTriviaBase {
  kind: "versusBreakthrough";
  opponentIds: string[];
  opponentNames: string[];
  /** Consecutive previous meetings without a win, before this match. */
  failedAttempts: number;
  /** True when this is the group's first win in the recorded history. */
  firstWin: boolean;
}

export type MatchHistoryTrivia =
  | WinningStreakTrivia
  | WinningStreakEndedTrivia
  | VersusBreakthroughTrivia;

export interface MatchHistoryTriviaOptions {
  /** Maximum number of facts shown below one match. */
  limit?: number;
  /** Drop guests from the groups named in a fact. */
  excludeGuests?: boolean;
  /** Minimum consecutive wins needed for a group of this size. */
  minSupport?: (groupSize: number) => number;
  /** Minimum previous head-to-head attempts without a win. */
  minFailedAttempts?: number;
}

type Outcome = "W" | "D" | "L";

interface HistoricalTransaction {
  matchId: string;
  localMask: number;
  awayMask: number;
  localOutcome: Outcome;
}

interface Occurrence {
  matchId: string;
  outcome: Outcome;
}

interface Group {
  mask: number;
  players: MatchPlayer[];
}

interface CandidateMeta {
  evidenceMatchIds: string[];
  score: number;
}

type Candidate = MatchHistoryTrivia & CandidateMeta;

// Match the significance floor used by the matchmaker trivia: a pair needs a
// longer history to be interesting, while seeing a larger group repeat at all
// is already unusual.
const DEFAULT_MIN_SUPPORT = (groupSize: number) => (groupSize <= 2 ? 5 : 3);

const flipOutcome = (outcome: Outcome): Outcome =>
  outcome === "D" ? "D" : outcome === "W" ? "L" : "W";

const outcomeForLocalTeam = (match: MatchResult): Outcome =>
  match.result === "draw" ? "D" : match.result === "white" ? "W" : "L";

const timestamp = (value: string) => new Date(value).getTime();

/**
 * Played date is authoritative. Sanity creation time gives two matches on the
 * same played date a stable entry order; UUID is only the final fallback for
 * old/test data without `_createdAt`.
 */
const compareChronologically = (a: MatchResult, b: MatchResult) => {
  const byPlayedDate = timestamp(a.date) - timestamp(b.date);
  if (byPlayedDate) return byPlayedDate;

  if (a._createdAt && b._createdAt) {
    const byCreation = timestamp(a._createdAt) - timestamp(b._createdAt);
    if (byCreation) return byCreation;
  }

  return a._id.localeCompare(b._id);
};

const groupSubsets = (
  players: MatchPlayer[],
  indexOf: Map<string, number>,
): Group[] => {
  const result: Group[] = [];
  const chosen: MatchPlayer[] = [];

  const visit = (start: number, mask: number) => {
    if (chosen.length > 0) result.push({ mask, players: [...chosen] });
    for (let index = start; index < players.length; index++) {
      const player = players[index];
      const rosterIndex = indexOf.get(player._id);
      if (rosterIndex === undefined) continue;
      chosen.push(player);
      visit(index + 1, mask | (1 << rosterIndex));
      chosen.pop();
    }
  };

  visit(0, 0);
  return result;
};

const trailing = (
  occurrences: Occurrence[],
  predicate: (outcome: Outcome) => boolean,
) => {
  let count = 0;
  for (let index = occurrences.length - 1; index >= 0; index--) {
    if (!predicate(occurrences[index].outcome)) break;
    count++;
  }
  return count;
};

const identity = (group: Group) => ({
  playerIds: group.players.map((player) => player._id),
  playerNames: group.players.map((player) => player.name),
});

const allPlayerIds = (trivia: MatchHistoryTrivia) =>
  trivia.kind === "versusBreakthrough"
    ? [...trivia.playerIds, ...trivia.opponentIds]
    : trivia.playerIds;

const withoutCandidateMeta = (candidate: Candidate): MatchHistoryTrivia => {
  switch (candidate.kind) {
    case "winningStreak":
      return {
        kind: candidate.kind,
        playerIds: candidate.playerIds,
        playerNames: candidate.playerNames,
        streak: candidate.streak,
      };
    case "winningStreakEnded":
      return {
        kind: candidate.kind,
        playerIds: candidate.playerIds,
        playerNames: candidate.playerNames,
        streak: candidate.streak,
      };
    case "versusBreakthrough":
      return {
        kind: candidate.kind,
        playerIds: candidate.playerIds,
        playerNames: candidate.playerNames,
        opponentIds: candidate.opponentIds,
        opponentNames: candidate.opponentNames,
        failedAttempts: candidate.failedAttempts,
        firstWin: candidate.firstWin,
      };
  }
};

/**
 * Mines facts for one completed match using only matches that preceded it.
 *
 * Groups are bitmasks over the target match's roster. Earlier matches are
 * reduced to those masks once, so finding streaks requires cheap bit checks
 * rather than building every possible fact for every match in the dataset.
 */
export const findMatchTriviaForMatch = (
  matches: MatchResult[],
  matchId: string,
  options: MatchHistoryTriviaOptions = {},
): MatchHistoryTrivia[] => {
  const {
    limit = 3,
    excludeGuests = true,
    minSupport = DEFAULT_MIN_SUPPORT,
    minFailedAttempts = 4,
  } = options;

  if (limit <= 0) return [];

  const ordered = [...matches].sort(compareChronologically);
  const targetIndex = ordered.findIndex((match) => match._id === matchId);
  if (targetIndex < 0) return [];

  const target = ordered[targetIndex];
  const eligible = (players: MatchPlayer[]) =>
    players.filter((player) => !(excludeGuests && player.isGuest));
  const localPlayers = eligible(target.localTeam);
  const awayPlayers = eligible(target.awayTeam);
  const roster = [...localPlayers, ...awayPlayers].filter(
    (player, index, players) =>
      players.findIndex((candidate) => candidate._id === player._id) === index,
  );

  // JavaScript bitwise masks are signed 32-bit values. Football squads are
  // much smaller, but fail safely if malformed data ever exceeds that bound.
  if (roster.length === 0 || roster.length > 30) return [];

  const indexOf = new Map(roster.map((player, index) => [player._id, index]));
  const maskOf = (players: MatchPlayer[]) =>
    players.reduce((mask, player) => {
      const index = indexOf.get(player._id);
      return index === undefined ? mask : mask | (1 << index);
    }, 0);

  const localGroups = groupSubsets(localPlayers, indexOf);
  const awayGroups = groupSubsets(awayPlayers, indexOf);
  const history: HistoricalTransaction[] = ordered
    .slice(0, targetIndex)
    .map((match) => ({
      matchId: match._id,
      localMask: maskOf(match.localTeam),
      awayMask: maskOf(match.awayTeam),
      localOutcome: outcomeForLocalTeam(match),
    }));

  const togetherHistory = (group: Group): Occurrence[] => {
    const occurrences: Occurrence[] = [];
    for (const match of history) {
      if ((match.localMask & group.mask) === group.mask) {
        occurrences.push({
          matchId: match.matchId,
          outcome: match.localOutcome,
        });
      } else if ((match.awayMask & group.mask) === group.mask) {
        occurrences.push({
          matchId: match.matchId,
          outcome: flipOutcome(match.localOutcome),
        });
      }
    }
    return occurrences;
  };

  const versusHistory = (group: Group, opponents: Group): Occurrence[] => {
    const occurrences: Occurrence[] = [];
    for (const match of history) {
      if (
        (match.localMask & group.mask) === group.mask &&
        (match.awayMask & opponents.mask) === opponents.mask
      ) {
        occurrences.push({
          matchId: match.matchId,
          outcome: match.localOutcome,
        });
      } else if (
        (match.awayMask & group.mask) === group.mask &&
        (match.localMask & opponents.mask) === opponents.mask
      ) {
        occurrences.push({
          matchId: match.matchId,
          outcome: flipOutcome(match.localOutcome),
        });
      }
    }
    return occurrences;
  };

  const targetOutcome = outcomeForLocalTeam(target);
  if (targetOutcome === "D") return [];

  const winners = targetOutcome === "W" ? localGroups : awayGroups;
  const losers = targetOutcome === "W" ? awayGroups : localGroups;
  const candidates: Candidate[] = [];

  for (const group of winners) {
    if (group.players.length < 2) continue;
    const previous = togetherHistory(group);
    const previousWins = trailing(previous, (outcome) => outcome === "W");
    const streak = previousWins + 1;
    if (streak < minSupport(group.players.length)) continue;

    candidates.push({
      kind: "winningStreak",
      ...identity(group),
      streak,
      evidenceMatchIds: [
        ...previous.slice(-previousWins).map((item) => item.matchId),
        target._id,
      ],
      score: streak + Math.pow(group.players.length, 1.35),
    });
  }

  for (const group of losers) {
    if (group.players.length < 2) continue;
    const previous = togetherHistory(group);
    const endedStreak = trailing(previous, (outcome) => outcome === "W");
    if (endedStreak < minSupport(group.players.length)) continue;

    candidates.push({
      kind: "winningStreakEnded",
      ...identity(group),
      streak: endedStreak,
      evidenceMatchIds: [
        ...previous.slice(-endedStreak).map((item) => item.matchId),
        target._id,
      ],
      score: endedStreak + Math.pow(group.players.length, 1.35) + 0.25,
    });
  }

  for (const group of winners) {
    for (const opponents of losers) {
      const previous = versusHistory(group, opponents);
      const failedAttempts = trailing(previous, (outcome) => outcome !== "W");
      if (failedAttempts < minFailedAttempts) continue;
      const opponentIdentity = identity(opponents);
      const firstWin = !previous.some((item) => item.outcome === "W");

      candidates.push({
        kind: "versusBreakthrough",
        ...identity(group),
        opponentIds: opponentIdentity.playerIds,
        opponentNames: opponentIdentity.playerNames,
        failedAttempts,
        firstWin,
        evidenceMatchIds: [
          ...previous.slice(-failedAttempts).map((item) => item.matchId),
          target._id,
        ],
        score:
          failedAttempts +
          Math.pow(group.players.length + opponents.players.length, 1.15) +
          (firstWin ? 0.5 : 0),
      });
    }
  }

  // If a whole group has exactly the same evidence as one of its subsets,
  // keep the larger and more informative version of the fact.
  const closed = new Map<string, Candidate>();
  for (const candidate of candidates) {
    const signature = `${candidate.kind}:${candidate.evidenceMatchIds.join(",")}`;
    const existing = closed.get(signature);
    const size = allPlayerIds(candidate).length;
    const existingSize = existing ? allPlayerIds(existing).length : -1;
    const winnerSize = candidate.playerIds.length;
    const existingWinnerSize = existing?.playerIds.length ?? -1;

    if (
      !existing ||
      size > existingSize ||
      (size === existingSize && winnerSize > existingWinnerSize)
    ) {
      closed.set(signature, candidate);
    }
  }

  const selected: Candidate[] = [];
  for (const candidate of [...closed.values()].sort(
    (a, b) => b.score - a.score,
  )) {
    const candidatePlayers = allPlayerIds(candidate);
    const redundant = selected.some((chosen) => {
      if (chosen.kind !== candidate.kind) return false;
      const chosenPlayers = allPlayerIds(chosen);
      const sharedPlayers = candidatePlayers.filter((id) =>
        chosenPlayers.includes(id),
      ).length;
      const sharedMatches = candidate.evidenceMatchIds.filter((id) =>
        chosen.evidenceMatchIds.includes(id),
      ).length;

      return (
        sharedPlayers /
          Math.min(candidatePlayers.length, chosenPlayers.length) >
          0.7 &&
        sharedMatches /
          Math.min(
            candidate.evidenceMatchIds.length,
            chosen.evidenceMatchIds.length,
          ) >
          0.7
      );
    });

    if (!redundant) selected.push(candidate);
    if (selected.length >= limit) break;
  }

  return selected.map(withoutCandidateMeta);
};
