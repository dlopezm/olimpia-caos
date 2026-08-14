import React from "react";
import { Link } from "react-router-dom";

import { MatchHistoryTrivia as MatchHistoryTriviaItem } from "../../utils/match-history-trivia";
import "../match-planner/MatchTrivia.css";
import "./HistoricalMatchTrivia.css";

interface Props {
  trivia: MatchHistoryTriviaItem[];
}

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

const TriviaSentence: React.FC<{ trivia: MatchHistoryTriviaItem }> = ({
  trivia,
}) => {
  if (trivia.kind === "winningStreak") {
    return (
      <p className="trivia-text">
        <NameList ids={trivia.playerIds} names={trivia.playerNames} /> guanyen
        junts per {trivia.streak}a vegada consecutiva.
      </p>
    );
  }

  if (trivia.kind === "winningStreakEnded") {
    return (
      <p className="trivia-text">
        <NameList ids={trivia.playerIds} names={trivia.playerNames} /> perden
        junts per primera vegada en {trivia.streak + 1} partits, després de{" "}
        {trivia.streak} victòries consecutives.
      </p>
    );
  }

  const plural = trivia.playerIds.length > 1;
  return (
    <p className="trivia-text">
      {trivia.firstWin && "És la primera vegada que "}
      <NameList ids={trivia.playerIds} names={trivia.playerNames} />{" "}
      {trivia.firstWin
        ? plural
          ? "guanyen"
          : "guanya"
        : plural
          ? "tornen a guanyar"
          : "torna a guanyar"}{" "}
      contra <NameList ids={trivia.opponentIds} names={trivia.opponentNames} />{" "}
      després de {trivia.failedAttempts}{" "}
      {trivia.firstWin ? "intents" : "partits sense fer-ho"}.
    </p>
  );
};

const badge = (trivia: MatchHistoryTriviaItem) => {
  if (trivia.kind === "winningStreak") return `Ratxa de ${trivia.streak}`;
  if (trivia.kind === "winningStreakEnded") return "Fi de la ratxa";
  return trivia.firstWin ? "Primera victòria" : "Sequera trencada";
};

const triviaKey = (trivia: MatchHistoryTriviaItem) =>
  [
    trivia.kind,
    ...trivia.playerIds,
    ...(trivia.kind === "versusBreakthrough" ? trivia.opponentIds : []),
  ].join("-");

export const HistoricalMatchTrivia: React.FC<Props> = ({ trivia }) => {
  if (trivia.length === 0) return null;

  return (
    <section className="match-trivia history-match-trivia oc-card">
      <div className="trivia-head">
        <span className="oc-label">Sabies que...</span>
      </div>

      <ul className="trivia-list">
        {trivia.map((item) => (
          <li
            key={triviaKey(item)}
            className={`trivia-item ${
              item.kind === "winningStreakEnded" ? "tone-loss" : "tone-win"
            }`}
          >
            <span className="trivia-badge">{badge(item)}</span>
            <TriviaSentence trivia={item} />
          </li>
        ))}
      </ul>
    </section>
  );
};
