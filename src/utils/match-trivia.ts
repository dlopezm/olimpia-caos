import { MatchResult } from "../types/match";

/** A past lineup that shared a side, restricted to the players we care about. */
interface SideTransaction {
  mask: number; // bitmask over the roster index
  outcome: "W" | "D" | "L";
  matchId: string;
  date: number; // epoch ms, for recency and ordering
}

/** A past match, restricted to the roster, keeping both sides distinct. */
interface VersusTransaction {
  /** Players from the roster that played on the match's local side. */
  localMask: number;
  awayMask: number;
  /** Outcome from the local side's perspective. */
  outcome: "W" | "D" | "L";
  matchId: string;
  date: number;
}

export type TriviaKind =
  | "allWins"
  | "allLosses"
  | "unbeaten" // no losses, at least one draw
  | "winless" // no wins, at least one draw
  | "mostlyUnbeaten" // avoids defeat in >= rateThreshold of matches
  | "mostlyWinless"; // fails to win in >= rateThreshold of matches

/** Rate kinds state a percentage over a whole record, not an unbroken run. */
export const isRateKind = (kind: TriviaKind) =>
  kind === "mostlyUnbeaten" || kind === "mostlyWinless";

export interface Trivia {
  kind: TriviaKind;
  /** "together" — one group sharing a side. "versus" — group A against group B. */
  dimension: "together" | "versus";
  playerIds: string[];
  playerNames: string[];
  /** Only set for versus trivia: the opposing group. */
  opponentIds?: string[];
  opponentNames?: string[];
  matchIds: string[]; // most recent first
  support: number; // how many matches the group appeared in
  wins: number;
  draws: number;
  losses: number;
  lastPlayed: number;
  score: number;
}

export interface TriviaOptions {
  /** Minimum matches for a group of the given size to be reportable. */
  minSupport?: (groupSize: number) => number;
  /** Smallest reportable group. */
  minGroupSize?: number;
  /** Drop guests from candidate groups. */
  excludeGuests?: boolean;
  /** How many trivia items to return. */
  limit?: number;
  /** Reference date for recency decay. Defaults to the newest match. */
  now?: number;
  /** Minimum share (0-1) for a rate fact to be reportable. */
  rateThreshold?: number;
  /** Minimum matches before a rate is worth stating at all. */
  minRateSupport?: number;
}

/**
 * Support floor, by group size. A three-match sweep by a pair is close to a
 * coin flip with a squad this size — it happens somewhere in the roster nearly
 * every week, so it reads as noise rather than trivia. Bigger groups are rare
 * enough on their own that three sightings already say something.
 */
const DEFAULT_MIN_SUPPORT = (groupSize: number) => (groupSize <= 2 ? 5 : 3);
const DEFAULT_MIN_GROUP_SIZE = 2;

const DEFAULT_RATE_THRESHOLD = 0.8;
/**
 * A percentage needs a denominator worth quoting: "el 80%" over five matches
 * is four results and reads as a streak told badly. Seven is the shortest
 * record where the share still says something the raw run doesn't.
 */
const DEFAULT_MIN_RATE_SUPPORT = 7;

const popcount = (n: number) => {
  let c = 0;
  while (n) {
    n &= n - 1;
    c++;
  }
  return c;
};

const bitsOf = (mask: number, size: number) => {
  const out: number[] = [];
  for (let i = 0; i < size; i++) if (mask & (1 << i)) out.push(i);
  return out;
};

/**
 * Classify a W/D/L tally, or null when the record says nothing.
 *
 * Perfect records win over rates — "no han perdut mai" is a stronger claim
 * than "no perden el 95% de les vegades", and both describe the same tally.
 * A rate only gets told once the run is actually broken.
 */
const classify = (
  wins: number,
  draws: number,
  losses: number,
  rateThreshold = DEFAULT_RATE_THRESHOLD,
  minRateSupport = DEFAULT_MIN_RATE_SUPPORT,
): TriviaKind | null => {
  if (losses === 0 && draws === 0) return "allWins";
  if (wins === 0 && draws === 0) return "allLosses";
  if (losses === 0) return "unbeaten";
  if (wins === 0) return "winless";

  const total = wins + draws + losses;
  if (total < minRateSupport) return null;

  // Mirror the absolute kinds: "avoided defeat" and "failed to win" are the
  // two records worth quoting a share for.
  if ((wins + draws) / total >= rateThreshold) return "mostlyUnbeaten";
  if ((draws + losses) / total >= rateThreshold) return "mostlyWinless";
  return null;
};

/**
 * Mines "the last N times these players played together / faced each other..."
 * facts for an upcoming match.
 *
 * The search is monotone: a group can never appear in more matches than any of
 * its subgroups, so we grow groups level by level (Apriori) and prune anything
 * below the support threshold. Groups are bitmasks over the roster, so support
 * counting is a single AND per transaction.
 *
 * Only *closed* groups are reported — if a superset shares the same match set,
 * the subset carries no information the superset doesn't, so the larger (and
 * more striking) group wins.
 */
export const findMatchTrivia = (
  teams: { _id: string; name: string; isGuest?: boolean }[][],
  history: MatchResult[],
  options: TriviaOptions = {},
): Trivia[] => {
  const {
    minSupport = DEFAULT_MIN_SUPPORT,
    minGroupSize = DEFAULT_MIN_GROUP_SIZE,
    excludeGuests = true,
    limit = 8,
    rateThreshold = DEFAULT_RATE_THRESHOLD,
    minRateSupport = DEFAULT_MIN_RATE_SUPPORT,
  } = options;

  const classifyRecord = (wins: number, draws: number, losses: number) =>
    classify(wins, draws, losses, rateThreshold, minRateSupport);

  // --- Roster: the union of both planned teams, indexed for bitmasking.
  const roster = teams
    .flat()
    .filter((p) => !(excludeGuests && p.isGuest))
    .filter((p, i, arr) => arr.findIndex((q) => q._id === p._id) === i);

  if (roster.length < minGroupSize) return [];

  const indexOf = new Map(roster.map((p, i) => [p._id, i]));
  const size = roster.length;

  const maskOfTeam = (team: { _id: string }[]) =>
    team.reduce((mask, p) => {
      const i = indexOf.get(p._id);
      return i === undefined ? mask : mask | (1 << i);
    }, 0);

  // Candidate groups only form within a planned team — "they played together"
  // is only trivia if they'll be on the same side again, and a versus fact
  // needs the two groups on opposite sides.
  const teamMasks = teams.map(maskOfTeam);

  // --- Transactions.
  const sideTransactions: SideTransaction[] = [];
  const versusTransactions: VersusTransaction[] = [];

  for (const match of history) {
    const date = new Date(match.date).getTime();
    const localMask = maskOfTeam(match.localTeam);
    const awayMask = maskOfTeam(match.awayTeam);

    const localOutcome =
      match.result === "draw" ? "D" : match.result === "white" ? "W" : "L";

    for (const [mask, outcome] of [
      [localMask, localOutcome],
      [awayMask, localOutcome === "D" ? "D" : localOutcome === "W" ? "L" : "W"],
    ] as const) {
      if (popcount(mask) >= minGroupSize) {
        sideTransactions.push({ mask, outcome, matchId: match._id, date });
      }
    }

    // Keep any match with someone from the roster on each side; the size gates
    // live in the pair search below, where both sides are known.
    if (popcount(localMask) >= 1 && popcount(awayMask) >= 1) {
      versusTransactions.push({
        localMask,
        awayMask,
        outcome: localOutcome,
        matchId: match._id,
        date,
      });
    }
  }

  if (sideTransactions.length === 0 && versusTransactions.length === 0) {
    return [];
  }

  const allDates = [
    ...sideTransactions.map((t) => t.date),
    ...versusTransactions.map((t) => t.date),
  ];
  const now = options.now ?? Math.max(...allDates);

  const candidates: Trivia[] = [];

  const namesOf = (mask: number) => {
    const ids: string[] = [];
    const names: string[] = [];
    for (const i of bitsOf(mask, size)) {
      ids.push(roster[i]._id);
      names.push(roster[i].name);
    }
    return { ids, names };
  };

  const scoreOf = (
    kind: TriviaKind,
    groupSize: number,
    support: number,
    lastPlayed: number,
  ) => {
    // Extremity: how unlikely is this run? A clean sweep is a longer
    // coincidence than an unbeaten run of the same length, and a mere rate is
    // milder still — it is the same claim with exceptions allowed.
    const purity = isRateKind(kind)
      ? 0.4
      : kind === "allWins" || kind === "allLosses"
        ? 1
        : 0.55;
    const extremity = purity * (1 - Math.pow(0.5, support));
    // Size amplifies an already-interesting record, superlinearly, and does
    // nothing for a boring one. Callers pass the size of a single side, never
    // the sum across both sides of a versus fact — otherwise a 3-v-4 would
    // outrank a 3-player streak purely for spanning more people, without
    // being any more surprising. A lone player (only reachable as one side of
    // a versus fact) is the baseline and still has to score above zero.
    const sizeWeight = Math.pow(groupSize, 1.6);
    // Recency: a streak that ended two years ago is dead trivia. A rate is
    // not — it describes a standing tendency over the whole record, so it
    // holds regardless of when the group last played.
    const daysSince = (now - lastPlayed) / (1000 * 60 * 60 * 24);
    const recency = isRateKind(kind) ? 1 : Math.exp(-daysSince / 180);
    // Support helps, with diminishing returns.
    const supportWeight = Math.log2(1 + support);
    return extremity * sizeWeight * supportWeight * recency;
  };

  // ============================================================
  // Dimension 1: groups that share a side ("played together").
  // ============================================================
  {
    // Seed at minGroupSize with every same-team combination, then grow.
    let level: { mask: number; hits: SideTransaction[] }[] = [];
    const seen = new Set<number>();

    const seedCombos = (teamMask: number) => {
      const members = bitsOf(teamMask, size);
      const combo: number[] = [];
      const recurse = (start: number) => {
        if (combo.length === minGroupSize) {
          const mask = combo.reduce((m, i) => m | (1 << i), 0);
          if (seen.has(mask)) return;
          seen.add(mask);
          const hits = sideTransactions.filter((t) => (t.mask & mask) === mask);
          if (hits.length >= minSupport(minGroupSize))
            level.push({ mask, hits });
          return;
        }
        for (let i = start; i < members.length; i++) {
          combo.push(members[i]);
          recurse(i + 1);
          combo.pop();
        }
      };
      recurse(0);
    };

    teamMasks.forEach(seedCombos);

    const groups: { mask: number; hits: SideTransaction[] }[] = [...level];

    while (level.length > 0) {
      const next: { mask: number; hits: SideTransaction[] }[] = [];
      const seenNext = new Set<number>();
      const groupSize = popcount(level[0].mask) + 1;

      for (const group of level) {
        // Extend only with players from a planned team containing the group.
        const teamMask = teamMasks.find(
          (tm) => (group.mask & tm) === group.mask,
        );
        if (teamMask === undefined) continue;

        let extensions = teamMask & ~group.mask;
        while (extensions) {
          const bit = extensions & -extensions;
          extensions ^= bit;

          const mask = group.mask | bit;
          if (seenNext.has(mask)) continue;
          seenNext.add(mask);

          // Only re-filter the parent's hits, not every transaction.
          const hits = group.hits.filter((t) => (t.mask & mask) === mask);
          if (hits.length >= minSupport(groupSize)) next.push({ mask, hits });
        }
      }

      groups.push(...next);
      level = next;
    }

    // Keep only closed groups: drop a group when a superset has the same
    // match set (same fact, told about more players).
    const closed = new Map<string, { mask: number; hits: SideTransaction[] }>();
    for (const group of groups) {
      const signature = group.hits
        .map((t) => t.matchId)
        .sort()
        .join(",");
      const existing = closed.get(signature);
      if (!existing || popcount(group.mask) > popcount(existing.mask)) {
        closed.set(signature, group);
      }
    }

    for (const group of closed.values()) {
      const hits = [...group.hits].sort((a, b) => b.date - a.date);
      const wins = hits.filter((t) => t.outcome === "W").length;
      const draws = hits.filter((t) => t.outcome === "D").length;
      const losses = hits.filter((t) => t.outcome === "L").length;

      const kind = classifyRecord(wins, draws, losses);
      if (!kind) continue;

      const groupSize = popcount(group.mask);
      const { ids, names } = namesOf(group.mask);

      candidates.push({
        kind,
        dimension: "together",
        playerIds: ids,
        playerNames: names,
        matchIds: hits.map((t) => t.matchId),
        support: hits.length,
        wins,
        draws,
        losses,
        lastPlayed: hits[0].date,
        score: scoreOf(kind, groupSize, hits.length, hits[0].date),
      });
    }
  }

  // ============================================================
  // Dimension 2: groups that faced each other ("versus").
  //
  // A candidate is a pair of groups (A, B) drawn from opposite planned teams.
  // Support counts matches where all of A shared one side and all of B the
  // other, in either orientation. Outcome is from A's perspective.
  // ============================================================
  if (teamMasks.length === 2) {
    // Enumerate same-side subsets per planned team that are frequent enough
    // to be worth pairing. This bounds the pair search: a versus fact can
    // never have more support than either of its sides has on its own.
    const frequentSubsets = (teamMask: number) => {
      const found: { mask: number; hits: SideTransaction[] }[] = [];
      let level: { mask: number; hits: SideTransaction[] }[] = [];
      const seen = new Set<number>();

      const members = bitsOf(teamMask, size);
      // Seed at size 1 — a versus fact can pit a single player against a pair.
      for (const i of members) {
        const mask = 1 << i;
        const hits = sideTransactions.filter((t) => (t.mask & mask) === mask);
        if (hits.length >= minSupport(1)) level.push({ mask, hits });
      }
      found.push(...level);

      while (level.length > 0) {
        const next: { mask: number; hits: SideTransaction[] }[] = [];
        for (const group of level) {
          let extensions = teamMask & ~group.mask;
          while (extensions) {
            const bit = extensions & -extensions;
            extensions ^= bit;
            const mask = group.mask | bit;
            if (seen.has(mask)) continue;
            seen.add(mask);
            const hits = group.hits.filter((t) => (t.mask & mask) === mask);
            if (hits.length >= minSupport(popcount(mask))) {
              next.push({ mask, hits });
            }
          }
        }
        found.push(...next);
        level = next;
      }
      return found;
    };

    const subsetsA = frequentSubsets(teamMasks[0]);
    const subsetsB = frequentSubsets(teamMasks[1]);

    type VersusHit = {
      outcome: "W" | "D" | "L";
      matchId: string;
      date: number;
    };
    type VersusGroup = { a: number; b: number; hits: VersusHit[] };

    const versusGroups = new Map<string, VersusGroup>();

    for (const a of subsetsA) {
      for (const b of subsetsB) {
        // The combined group must clear the minimum size, and each side
        // needs at least one player.
        if (popcount(a.mask) + popcount(b.mask) < minGroupSize) continue;

        const hits: VersusHit[] = [];

        for (const t of versusTransactions) {
          // Orientation 1: A on local, B on away.
          if (
            (t.localMask & a.mask) === a.mask &&
            (t.awayMask & b.mask) === b.mask
          ) {
            hits.push({ outcome: t.outcome, matchId: t.matchId, date: t.date });
            continue;
          }
          // Orientation 2: A on away, B on local — flip the outcome so it
          // stays from A's perspective.
          if (
            (t.awayMask & a.mask) === a.mask &&
            (t.localMask & b.mask) === b.mask
          ) {
            hits.push({
              outcome: t.outcome === "D" ? "D" : t.outcome === "W" ? "L" : "W",
              matchId: t.matchId,
              date: t.date,
            });
          }
        }

        // Gate on the larger side, matching how the fact is scored — summing
        // both sides would let a 1-v-1 face a stricter bar than a 3-v-4.
        const sides = Math.max(popcount(a.mask), popcount(b.mask));
        if (hits.length < minSupport(sides)) continue;
        versusGroups.set(`${a.mask}:${b.mask}`, { a: a.mask, b: b.mask, hits });
      }
    }

    // Closure for versus: a fact is redundant if some pair with a superset on
    // either side covers the exact same matches.
    const closed = new Map<string, VersusGroup>();
    for (const group of versusGroups.values()) {
      const signature = group.hits
        .map((h) => h.matchId)
        .sort()
        .join(",");
      const existing = closed.get(signature);
      const total = popcount(group.a) + popcount(group.b);
      if (!existing || total > popcount(existing.a) + popcount(existing.b)) {
        closed.set(signature, group);
      }
    }

    for (const group of closed.values()) {
      const hits = [...group.hits].sort((a, b) => b.date - a.date);
      let wins = hits.filter((h) => h.outcome === "W").length;
      const draws = hits.filter((h) => h.outcome === "D").length;
      let losses = hits.filter((h) => h.outcome === "L").length;

      let kind = classifyRecord(wins, draws, losses);
      if (!kind) continue;

      // "A lost all 3 against B" and "B won all 3 against A" are the same
      // fact; the winning side makes the better sentence, so tell it that
      // way round by swapping the two groups.
      const flipped =
        kind === "allLosses" || kind === "winless" || kind === "mostlyWinless";
      if (flipped) {
        [wins, losses] = [losses, wins];
        kind = classifyRecord(wins, draws, losses)!;
      }

      const a = namesOf(flipped ? group.b : group.a);
      const b = namesOf(flipped ? group.a : group.b);
      // Rank on the larger side alone, so versus facts sit on the same scale
      // as "together" ones. Summing both sides would let a 3-v-4 (7) beat a
      // genuinely rarer 5-player streak.
      const groupSize = Math.max(popcount(group.a), popcount(group.b));

      candidates.push({
        kind,
        dimension: "versus",
        playerIds: a.ids,
        playerNames: a.names,
        opponentIds: b.ids,
        opponentNames: b.names,
        matchIds: hits.map((h) => h.matchId),
        support: hits.length,
        wins,
        draws,
        losses,
        lastPlayed: hits[0].date,
        score: scoreOf(kind, groupSize, hits.length, hits[0].date),
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);

  // --- Greedy selection, rejecting near-duplicates of what we already took.
  const selected: Trivia[] = [];
  for (const candidate of candidates) {
    const candidatePlayers = [
      ...candidate.playerIds,
      ...(candidate.opponentIds ?? []),
    ];

    const redundant = selected.some((chosen) => {
      const chosenPlayers = [
        ...chosen.playerIds,
        ...(chosen.opponentIds ?? []),
      ];
      const sharedPlayers = candidatePlayers.filter((id) =>
        chosenPlayers.includes(id),
      ).length;
      const sharedMatches = candidate.matchIds.filter((id) =>
        chosen.matchIds.includes(id),
      ).length;
      const playerOverlap =
        sharedPlayers / Math.min(candidatePlayers.length, chosenPlayers.length);
      const matchOverlap =
        sharedMatches /
        Math.min(candidate.matchIds.length, chosen.matchIds.length);
      return playerOverlap > 0.7 && matchOverlap > 0.7;
    });

    if (!redundant) selected.push(candidate);
    if (selected.length >= limit) break;
  }

  return selected;
};
