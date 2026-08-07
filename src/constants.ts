// TrueSkill Configuration Constants
export const TRUESKILL_CONSTANTS = {
  // Default TrueSkill values
  DEFAULT_MU: 25.0,
  DEFAULT_SIGMA: 8.3,

  // TrueSkill parameters
  BETA: 5.5, // Skill distance for 76% win probability
  TAU: 0.12, // Dynamic factor
  DRAW_PROBABILITY: 0.08, // 8% chance of draw (matches observed rate: 7/84 matches)

  // Rating conversion constants
  // Seed span of 30 μ points across the 1-5 rating scale (7.5 μ per point).
  // Wider seeds separate players better before they have played; see MU_PER_RATING.
  MIN_RATING: 1,
  MAX_RATING: 5,
  MIN_MU: 10, // Minimum μ value from 1-5 rating conversion
  MAX_MU: 40, // Maximum μ value from 1-5 rating conversion
  MU_PER_RATING: 7.5, // (MAX_MU - MIN_MU) / (MAX_RATING - MIN_RATING)

  // Enhanced average calculation.
  // Rebased for the wider μ span so "rating + TS" keeps its previous scale.
  MU_BONUS_DIVISOR: 12.52, // Divisor for (μ - MU_BASELINE) calculation
  MU_BASELINE: 19.23, // Baseline μ value for bonus calculation

  // Per-match update weighting -------------------------------------------
  // A match's rating update is scaled by (margin weight x recency weight).

  // Margin of victory: a 3-goal win is the reference (weight 1.0); each extra
  // goal adds ~16.67%, so 5 goals ~1.33x, 9 goals ~2x. Draws count 0.6.
  MARGIN_REFERENCE_GOALS: 3,
  MARGIN_PER_GOAL: 0.1667,
  MARGIN_DRAW_WEIGHT: 0.6,
  MARGIN_MIN_WEIGHT: 0.35,
  MARGIN_MAX_WEIGHT: 2.5,
  // Goal difference assumed when we only know who won, not by how much:
  // either no score was recorded, or the score is the 1-0 / 0-1 placeholder
  // used to mean "we only know the sign". Set to the mean margin of the
  // matches that do have a real score, so these count as an average win.
  MARGIN_UNKNOWN_GOALS: 4,

  // Recency: a match loses 8% of its weight per year (0.92^years).
  RECENCY_YEARLY_RETENTION: 0.92,
} as const;

// CSS Class Names
export const CSS_CLASSES = {
  PLAYER_CARD_RATING: "player-card-rating",
  ENHANCED_AVERAGE: "enhanced-average",
  MU_VALUE: "mu-value",
} as const;
