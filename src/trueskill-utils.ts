import { TrueSkill, Rating } from "ts-trueskill";
import { Player } from "./data/players";
import { TRUESKILL_CONSTANTS } from "./constants";
import { MatchResult, MatchPlayer } from "./types/match";

export interface PlayerTrueSkill {
  playerId: string;
  playerName: string;
  mu: number; // TrueSkill rating (μ)
  sigma: number; // TrueSkill uncertainty (σ)
  conservativeRating: number; // μ - 3σ (conservative estimate)
}

// Convert 1-5 rating to TrueSkill μ value
export const ratingToMu = (rating: number): number => {
  // Map 1-5 to TrueSkill range 10-40
  // This gives room for improvement/decline while staying in reasonable bounds
  return (
    TRUESKILL_CONSTANTS.MIN_MU +
    (rating - TRUESKILL_CONSTANTS.MIN_RATING) *
      TRUESKILL_CONSTANTS.MU_PER_RATING
  ); // 1→10, 2→17.5, 3→25, 4→32.5, 5→40
};

const MS_PER_YEAR = 365 * 24 * 60 * 60 * 1000;

// Weight a match's rating update by its margin of victory.
// A 3-goal win is the reference; bigger wins teach more, close games less.
export const getMarginWeight = (goalDifference: number): number => {
  if (goalDifference <= 0) return TRUESKILL_CONSTANTS.MARGIN_DRAW_WEIGHT;
  const weight =
    1 +
    (goalDifference - TRUESKILL_CONSTANTS.MARGIN_REFERENCE_GOALS) *
      TRUESKILL_CONSTANTS.MARGIN_PER_GOAL;
  return Math.min(
    TRUESKILL_CONSTANTS.MARGIN_MAX_WEIGHT,
    Math.max(TRUESKILL_CONSTANTS.MARGIN_MIN_WEIGHT, weight),
  );
};

// Weight a match's rating update by its age: 0.92^years, so a match loses
// 8% of its influence per year. Recent form counts for more.
export const getRecencyWeight = (
  matchDate: string,
  reference: number,
): number => {
  const ageYears = (reference - new Date(matchDate).getTime()) / MS_PER_YEAR;
  if (!Number.isFinite(ageYears) || ageYears <= 0) return 1;
  return Math.pow(TRUESKILL_CONSTANTS.RECENCY_YEARLY_RETENTION, ageYears);
};

// Recency is measured from the most recent match rather than from today, so a
// break in play does not decay everyone's history, and ratings stay stable
// between matches. Always derived from the full match list, so viewing a single
// past match does not change how earlier matches are weighted.
export const getRecencyReference = (matches: MatchResult[]): number => {
  let latest = 0;
  matches.forEach((match) => {
    const time = new Date(match.date).getTime();
    if (Number.isFinite(time) && time > latest) latest = time;
  });
  return latest;
};

// A 1-0 / 0-1 score is a placeholder meaning "we only know who won", not a
// real one-goal win: these are five-a-side matches averaging ~17 goals.
const isSignOnlyScore = (localScore: number, awayScore: number): boolean =>
  (localScore === 1 && awayScore === 0) ||
  (localScore === 0 && awayScore === 1);

// Goal difference to weight a match by. Matches with no score, and matches
// recorded as 1-0 / 0-1, are treated as an average win rather than a narrow one.
export const getEffectiveGoalDifference = (match: MatchResult): number => {
  const { localScore, awayScore } = match;
  if (localScore === undefined || awayScore === undefined) {
    return TRUESKILL_CONSTANTS.MARGIN_UNKNOWN_GOALS;
  }
  if (isSignOnlyScore(localScore, awayScore)) {
    return TRUESKILL_CONSTANTS.MARGIN_UNKNOWN_GOALS;
  }
  return Math.abs(localScore - awayScore);
};

// Combined update weight for a match.
const getMatchWeight = (match: MatchResult, reference: number): number =>
  getMarginWeight(getEffectiveGoalDifference(match)) *
  getRecencyWeight(match.date, reference);

// Ranks for ts.rate(): [0, 0] draw, [0, 1] local wins, [1, 0] away wins.
const getRanks = (result: MatchResult["result"]): number[] => {
  if (result === "draw") return [0, 0];
  return result === "white" ? [0, 1] : [1, 0];
};

// Apply one match to the given ratings, blending each player's update by the
// match weight: μ' = μ + w * (μ_new - μ). Guests keep their ratings unchanged.
// Mutates the PlayerTrueSkill objects in `localTeam` / `awayTeam`.
const applyMatch = (
  match: MatchResult,
  localTeam: PlayerTrueSkill[],
  awayTeam: PlayerTrueSkill[],
  now: number,
) => {
  const localRatings = localTeam.map((p) => ts.createRating(p.mu, p.sigma));
  const awayRatings = awayTeam.map((p) => ts.createRating(p.mu, p.sigma));

  const newRatings = ts.rate(
    [localRatings, awayRatings],
    getRanks(match.result),
  );
  const weight = getMatchWeight(match, now);

  const update = (
    team: PlayerTrueSkill[],
    updated: Rating[],
    players: MatchPlayer[],
  ) => {
    team.forEach((player, index) => {
      if (players[index]?.isGuest) return; // Guests keep their original ratings
      const next = updated[index];
      player.mu += weight * (next.mu - player.mu);
      player.sigma += weight * (next.sigma - player.sigma);
      player.conservativeRating = player.mu - 3 * player.sigma;
    });
  };

  update(localTeam, newRatings[0], match.localTeam);
  update(awayTeam, newRatings[1], match.awayTeam);
};

// Sort matches oldest first so they can be processed chronologically.
const sortByDateAscending = (matches: MatchResult[]): MatchResult[] =>
  [...matches].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

// Seed a player's rating from their 1-5 average, into an arbitrary ratings map.
// Used by the "up to match" / "including match" calculations, which build their
// own temporary maps rather than mutating the module-level one.
const getOrInitializePlayer = (
  ratings: Map<string, PlayerTrueSkill>,
  player: MatchPlayer,
): PlayerTrueSkill => {
  const existing = ratings.get(player._id);
  if (existing) return existing;

  const defaults = ts.createRating();
  const mu =
    player.average !== undefined ? ratingToMu(player.average) : defaults.mu;
  const baseSigma =
    player.average !== undefined
      ? TRUESKILL_CONSTANTS.DEFAULT_SIGMA
      : defaults.sigma;
  // Guest players have 2x the uncertainty
  const sigma = player.isGuest ? baseSigma * 2 : baseSigma;

  const playerSkill: PlayerTrueSkill = {
    playerId: player._id,
    playerName: player.name,
    mu,
    sigma,
    conservativeRating: mu - 3 * sigma,
  };
  ratings.set(player._id, playerSkill);
  return playerSkill;
};

// Initialize TrueSkill with default parameters
const ts = new TrueSkill(
  TRUESKILL_CONSTANTS.DEFAULT_MU, // mu: Default rating
  TRUESKILL_CONSTANTS.DEFAULT_SIGMA, // sigma: Default uncertainty
  TRUESKILL_CONSTANTS.BETA, // beta: Skill distance for 76% win probability
  TRUESKILL_CONSTANTS.TAU, // tau: Dynamic factor
  TRUESKILL_CONSTANTS.DRAW_PROBABILITY, // drawProbability: 5% chance of draw
);

// Map to store player TrueSkill ratings
const playerRatings = new Map<string, PlayerTrueSkill>();

// Initialize a player with TrueSkill values, optionally seeded with initial rating
const initializePlayer = (
  playerId: string,
  playerName: string,
  initialRating?: number,
  isGuest: boolean = false,
): PlayerTrueSkill => {
  let mu: number;
  let sigma: number;

  if (initialRating !== undefined) {
    // Use the 1-5 rating to seed TrueSkill
    mu = ratingToMu(initialRating);
    // Guest players have 2x the uncertainty
    sigma = isGuest
      ? TRUESKILL_CONSTANTS.DEFAULT_SIGMA * 2
      : TRUESKILL_CONSTANTS.DEFAULT_SIGMA;
  } else {
    // Fall back to default TrueSkill values
    const rating = ts.createRating();
    mu = rating.mu;
    // Guest players have 2x the uncertainty
    sigma = isGuest ? rating.sigma * 2 : rating.sigma;
  }

  const playerSkill: PlayerTrueSkill = {
    playerId,
    playerName,
    mu,
    sigma,
    conservativeRating: mu - 3 * sigma,
  };

  playerRatings.set(playerId, playerSkill);
  return playerSkill;
};

// Get or create player TrueSkill rating
const getPlayerRating = (
  playerId: string,
  playerName: string,
  initialRating?: number,
  isGuest: boolean = false,
): PlayerTrueSkill => {
  if (!playerRatings.has(playerId)) {
    return initializePlayer(playerId, playerName, initialRating, isGuest);
  }
  return playerRatings.get(playerId)!;
};

// Process all matches and calculate TrueSkill ratings
export const calculateTrueSkillRatings = (
  matches: MatchResult[],
): PlayerTrueSkill[] => {
  // Clear previous ratings
  playerRatings.clear();

  // Weight matches relative to the latest one, so older results count for less
  const reference = getRecencyReference(matches);

  sortByDateAscending(matches).forEach((match) => {
    const localTeam = match.localTeam.map((p) =>
      getPlayerRating(p._id, p.name, p.average, p.isGuest),
    );
    const awayTeam = match.awayTeam.map((p) =>
      getPlayerRating(p._id, p.name, p.average, p.isGuest),
    );

    applyMatch(match, localTeam, awayTeam, reference);

    // Store snapshot of all players' TrueSkill stats at this point in time
    const snapshot: {
      [playerId: string]: {
        mu: number;
        sigma: number;
        conservativeRating: number;
        playerName: string;
      };
    } = {};
    playerRatings.forEach((playerTrueSkill) => {
      snapshot[playerTrueSkill.playerId] = {
        mu: playerTrueSkill.mu,
        sigma: playerTrueSkill.sigma,
        conservativeRating: playerTrueSkill.conservativeRating,
        playerName: playerTrueSkill.playerName,
      };
    });

    // Store the snapshot on the match (mutating the original match object)
    match.playerTSSnapshot = snapshot;
  });

  // Return all player ratings sorted by μ (highest first)
  return Array.from(playerRatings.values()).sort((a, b) => b.mu - a.mu);
};

// Helper function to get player TrueSkill data from a match snapshot
export const getPlayerTrueSkillFromSnapshot = (
  match: MatchResult,
  playerId: string,
): PlayerTrueSkill | null => {
  if (!match.playerTSSnapshot || !match.playerTSSnapshot[playerId]) {
    return null;
  }

  const snapshot = match.playerTSSnapshot[playerId];
  return {
    playerId,
    playerName: snapshot.playerName,
    mu: snapshot.mu,
    sigma: snapshot.sigma,
    conservativeRating: snapshot.conservativeRating,
  };
};

// Helper function to get all players' TrueSkill data from a match snapshot
export const getAllPlayerTrueSkillFromSnapshot = (
  match: MatchResult,
): Map<string, PlayerTrueSkill> => {
  const result = new Map<string, PlayerTrueSkill>();

  if (!match.playerTSSnapshot) {
    return result;
  }

  Object.entries(match.playerTSSnapshot).forEach(([playerId, snapshot]) => {
    result.set(playerId, {
      playerId,
      playerName: snapshot.playerName,
      mu: snapshot.mu,
      sigma: snapshot.sigma,
      conservativeRating: snapshot.conservativeRating,
    });
  });

  return result;
};

// Get current TrueSkill ratings for all players
export const getCurrentTrueSkillRatings = (): PlayerTrueSkill[] => {
  return Array.from(playerRatings.values()).sort((a, b) => b.mu - a.mu);
};

// Calculate TrueSkill ratings up to a specific match (not including the match)
export const calculateTrueSkillRatingsUpToMatch = (
  matches: MatchResult[],
  targetMatchId: string,
): Map<string, PlayerTrueSkill> => {
  // Clear ratings
  const tempRatings = new Map<string, PlayerTrueSkill>();

  const sortedMatches = sortByDateAscending(matches);

  // Find the index of the target match
  const targetIndex = sortedMatches.findIndex(
    (match) => match._id === targetMatchId,
  );
  if (targetIndex === -1) {
    throw new Error(`Match with ID ${targetMatchId} not found`);
  }

  // Weight matches relative to the latest one, so older results count for less
  const reference = getRecencyReference(matches);

  // Process only matches before the target match
  sortedMatches.slice(0, targetIndex).forEach((match) => {
    const localTeam = match.localTeam.map((p) =>
      getOrInitializePlayer(tempRatings, p),
    );
    const awayTeam = match.awayTeam.map((p) =>
      getOrInitializePlayer(tempRatings, p),
    );

    applyMatch(match, localTeam, awayTeam, reference);
  });

  return tempRatings;
};

// Calculate TrueSkill ratings including a specific match
export const calculateTrueSkillRatingsIncludingMatch = (
  matches: MatchResult[],
  targetMatchId: string,
): Map<string, PlayerTrueSkill> => {
  // Get ratings up to the match
  const ratingsBeforeMatch = calculateTrueSkillRatingsUpToMatch(
    matches,
    targetMatchId,
  );

  // Find the target match
  const targetMatch = matches.find((match) => match._id === targetMatchId);
  if (!targetMatch) {
    throw new Error(`Match with ID ${targetMatchId} not found`);
  }

  // Copy the "before" ratings so callers can still compare against them:
  // applyMatch mutates the PlayerTrueSkill objects it is handed.
  const afterRatings = new Map<string, PlayerTrueSkill>();
  ratingsBeforeMatch.forEach((rating, playerId) => {
    afterRatings.set(playerId, { ...rating });
  });

  // Apply the target match to get after ratings
  const localTeam = targetMatch.localTeam.map((p) =>
    getOrInitializePlayer(afterRatings, p),
  );
  const awayTeam = targetMatch.awayTeam.map((p) =>
    getOrInitializePlayer(afterRatings, p),
  );

  applyMatch(targetMatch, localTeam, awayTeam, getRecencyReference(matches));

  return afterRatings;
};

// Get TrueSkill rating for a specific player
export const getPlayerTrueSkill = (
  playerId: string,
): PlayerTrueSkill | undefined => {
  return playerRatings.get(playerId);
};

// Update players with their TrueSkill μ values
export const updatePlayersWithTrueSkill = (players: Player[]): Player[] => {
  return players.map((player) => {
    const playerTrueSkill = playerRatings.get(player._id);

    // If player has no matches, calculate mu based on their rating
    const mu = playerTrueSkill
      ? playerTrueSkill.mu
      : ratingToMu(player.average);

    return {
      ...player,
      mu,
      sigma: playerTrueSkill?.sigma,
      conservativeRating: playerTrueSkill?.conservativeRating,
    };
  });
};

// Calculate enhanced average with TrueSkill bonus
export const calculateEnhancedAverage = (player: Player): number => {
  const baseAverage = player.average;

  // If player has no matches (no mu value), calculate TrueSkill based on their rating
  const mu = player.mu || ratingToMu(baseAverage);

  const muBonus =
    (mu - TRUESKILL_CONSTANTS.MU_BASELINE) /
    TRUESKILL_CONSTANTS.MU_BONUS_DIVISOR;
  return (baseAverage + muBonus) * 0.9; // 0.9 is there to preserve the average close to what it was
};
