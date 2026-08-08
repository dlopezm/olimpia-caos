import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Player } from "../../data/players";
import { useData } from "../../stores/DataStore";
import {
  findMatchTrivia,
  isRateKind,
  Trivia,
  TriviaKind,
} from "../../utils/match-trivia";
import "./MatchTrivia.css";

type Props = {
  team1: Player[];
  team2: Player[];
};

/**
 * Kit colour of the badge, so a streak reads as good/bad at a glance. Only a
 * clean sweep gets the win/loss colour; a run containing draws is its own,
 * milder thing and takes the draw tone.
 */
const KIND_TONE: Record<TriviaKind, "win" | "loss" | "draw"> = {
  allWins: "win",
  unbeaten: "draw",
  allLosses: "loss",
  winless: "draw",
  mostlyUnbeaten: "draw",
  mostlyWinless: "draw",
};

const KIND_BADGE: Record<TriviaKind, string> = {
  allWins: "Ple de victòries",
  unbeaten: "Imbatuts",
  allLosses: "Ple de derrotes",
  winless: "Sense guanyar",
  mostlyUnbeaten: "Gairebé imbatuts",
  mostlyWinless: "Gairebé sense guanyar",
};

/**
 * The sentence is built around the names rather than appended to them, so it
 * comes back as the text before and after each group:
 *
 *   "Les 3 últimes vegades que un equip amb " A " s'ha enfrontat a un equip
 *    amb " B ", han guanyat."
 */
interface Phrasing {
  lead: string;
  /** Only for versus facts — sits between the two groups. */
  middle?: string;
  tail: string;
}

const phrase = (trivia: Trivia): Phrasing => {
  const { support, wins, draws, losses } = trivia;
  const times = `${support} últimes vegades`;

  // Rate facts describe a standing tendency, so they read in the present
  // tense over the whole record rather than as a run of recent matches.
  if (isRateKind(trivia.kind)) {
    const tally = `(${wins} V, ${draws} E, ${losses} D)`;
    const pct = Math.round(
      ((trivia.kind === "mostlyUnbeaten" ? wins + draws : draws + losses) /
        support) *
        100,
    );

    if (trivia.dimension === "versus") {
      return {
        lead: `Quan un equip amb `,
        middle: ` s'enfronta a un equip amb `,
        tail:
          trivia.kind === "mostlyUnbeaten"
            ? `, acaben imbatuts el ${pct}% de les vegades ${tally}.`
            : `, no guanyen el ${pct}% de les vegades ${tally}.`,
      };
    }

    return {
      lead: `Quan `,
      tail:
        trivia.kind === "mostlyUnbeaten"
          ? ` juguen al mateix equip, acaben imbatuts el ${pct}% de les vegades ${tally}.`
          : ` juguen al mateix equip, no guanyen el ${pct}% de les vegades ${tally}.`,
    };
  }

  if (trivia.dimension === "versus") {
    const lead = `Les ${times} que un equip amb `;
    const middle = ` s'ha enfrontat a un equip amb `;

    switch (trivia.kind) {
      case "allWins":
        return { lead, middle, tail: ", han guanyat." };
      case "allLosses":
        return { lead, middle, tail: ", han perdut." };
      case "unbeaten":
        return {
          lead,
          middle,
          tail: `, no han perdut mai (${wins}V, ${draws}E).`,
        };
      case "winless":
        return {
          lead,
          middle,
          tail: `, no han guanyat mai (${draws}E, ${losses}D).`,
        };
    }
  }

  const lead = `Les ${times} que `;
  switch (trivia.kind) {
    case "allWins":
      return { lead, tail: " han jugat junts, han guanyat." };
    case "allLosses":
      return { lead, tail: " han jugat junts, han perdut." };
    case "unbeaten":
      return {
        lead,
        tail: ` han jugat junts, no han perdut mai (${wins}V, ${draws}E).`,
      };
    case "winless":
      return {
        lead,
        tail: ` han jugat junts, no han guanyat mai (${draws}E, ${losses}D).`,
      };
  }
};

/** Renders "A", "A i B", "A, B i C" with each name linking to its player page. */
const NameList: React.FC<{ ids: string[]; names: string[] }> = ({
  ids,
  names,
}) => (
  <>
    {ids.map((id, index) => (
      <React.Fragment key={id}>
        <Link className="trivia-player" to={`/jugador/${id}`}>
          {names[index]}
        </Link>
        {index < ids.length - 2 ? ", " : index === ids.length - 2 ? " i " : ""}
      </React.Fragment>
    ))}
  </>
);

/** One fact, as a sentence with the player names linked in place. */
const TriviaSentence: React.FC<{ trivia: Trivia }> = ({ trivia }) => {
  const { lead, middle, tail } = phrase(trivia);

  return (
    <p className="trivia-text">
      {lead}
      <NameList ids={trivia.playerIds} names={trivia.playerNames} />
      {middle && trivia.opponentIds && (
        <>
          {middle}
          <NameList
            ids={trivia.opponentIds}
            names={trivia.opponentNames ?? []}
          />
        </>
      )}
      {tail}
    </p>
  );
};

export const MatchTrivia: React.FC<Props> = ({ team1, team2 }) => {
  const { matches } = useData();

  const trivia = useMemo(
    () => findMatchTrivia([team1, team2], matches, { limit: 4 }),
    [team1, team2, matches],
  );

  if (trivia.length === 0) return null;

  return (
    <section className="match-trivia oc-card">
      <div className="trivia-head">
        <span className="oc-label">Sabies que...</span>
      </div>

      <ul className="trivia-list">
        {trivia.map((item) => (
          <li
            key={`${item.dimension}-${item.kind}-${[
              ...item.playerIds,
              ...(item.opponentIds ?? []),
            ].join("-")}`}
            className={`trivia-item tone-${KIND_TONE[item.kind]}`}
          >
            <span className="trivia-badge">{KIND_BADGE[item.kind]}</span>
            <TriviaSentence trivia={item} />
          </li>
        ))}
      </ul>
    </section>
  );
};
