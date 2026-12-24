import { marcStreakMatches } from "./stories-2026";
import { StreakComic } from "./StreakComic";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";
import { PlayerAvatar } from "../shared/PlayerAvatar";

const dateLabel = (m: MatchResult) =>
  m.date.slice(8, 10) + "/" + m.date.slice(5, 7);
function result(m: MatchResult, id: string) {
  return m.result === "draw"
    ? "E"
    : (m.result === "white") === m.localTeam.some((p) => p?._id === id)
      ? "V"
      : "D";
}
function side(m: MatchResult, id: string) {
  return (
    m.localTeam.some((p) => p?._id === id) ? m.localTeam : m.awayTeam
  ).filter(Boolean);
}
function MatchMarks({
  matches,
  id,
  showLossScore,
}: {
  matches: MatchResult[];
  id: string;
  showLossScore: boolean;
}) {
  return (
    <div className="story-marks">
      {matches.map((m) => (
        <Link
          key={m._id}
          data-result={result(m, id)}
          title={dateLabel(m) + " · " + m.localScore + "–" + m.awayScore}
          aria-label={
            dateLabel(m) + " · " + result(m, id) + " · fitxa del partit"
          }
          to={"/partit/" + m._id}
        >
          {showLossScore && result(m, id) === "D"
            ? (m.localTeam.some((p) => p?._id === id)
                ? [m.localScore, m.awayScore]
                : [m.awayScore, m.localScore]
              ).join("–")
            : result(m, id)}
        </Link>
      ))}
    </div>
  );
}
function LineupHistory({
  own,
  player,
  players,
}: {
  own: MatchResult[];
  player: Player;
  players: Map<string, Player>;
}) {
  const [step, setStep] = useState(0);
  const games = useMemo(
    () => marcStreakMatches(own, player._id),
    [own, player._id],
  );
  const selected = games[step];
  if (!selected) return null;
  const mates = (m: MatchResult) =>
    side(m, player._id).filter((p) => !p.isGuest && p._id !== player._id);
  const all = new Map(
    games.flatMap((m) => mates(m).map((p) => [p._id, p] as const)),
  );
  const playing = new Set(mates(selected).map((p) => p._id));
  return (
    <div className="story-evidence">
      <StreakComic player={player} players={players} games={games} />
      <div className="story-dates" aria-label="Tria un partit">
        {games.map((m, i) => (
          <button
            type="button"
            key={m._id}
            aria-pressed={i === step}
            onClick={() => setStep(i)}
          >
            {dateLabel(m)}
          </button>
        ))}
      </div>
      <div className="story-cast">
        {[...all.values()].map((p) => (
          <span
            key={p._id}
            className={playing.has(p._id) ? "active" : ""}
            aria-label={
              p.name + (playing.has(p._id) ? ", va jugar" : ", no va jugar")
            }
          >
            <PlayerAvatar player={players.get(p._id) ?? p} size={38} />
            {p.name}
          </span>
        ))}
      </div>
      <Link to={"/partit/" + selected._id}>
        Fitxa del {dateLabel(selected)} · {selected.localScore}–
        {selected.awayScore} →
      </Link>
    </div>
  );
}
const partner: Record<string, string> = {
  Sergio: "Pau",
  Isaac: "David M",
  Marcos: "Uri",
  "David DF": "Marc M",
  Gerard: "Roger V",
  Lin: "Marc M",
  NilV: "Nacho",
  Uri: "Pau",
};
export function StoryEvidence({
  player,
  own,
  players,
}: {
  player: Player;
  own: MatchResult[];
  players: Map<string, Player>;
}) {
  const [group, setGroup] = useState<number | null>(null);
  if (player.name === "Marc M")
    return <LineupHistory own={own} player={player} players={players} />;
  const mate = partner[player.name];
  if (mate) {
    const together = (m: MatchResult) =>
      side(m, player._id).some((p) => p.name === mate);
    const groups = [own.filter(together), own.filter((m) => !together(m))];
    return (
      <div className="story-evidence">
        <div className="story-groups">
          {groups.map((games, i) => (
            <button
              type="button"
              key={i}
              aria-expanded={group === i}
              onClick={() => setGroup(group === i ? null : i)}
            >
              <b>
                {i === 0 ? "Amb " : "Sense "}
                {mate}
              </b>
              <strong>
                {games.filter((m) => result(m, player._id) === "V").length} /{" "}
                {games.length}
              </strong>
              <small>victòries / partits</small>
              <span className="mini-marks" aria-hidden="true">
                {games.map((m) => (
                  <i key={m._id} data-result={result(m, player._id)} />
                ))}
              </span>
            </button>
          ))}
        </div>
        {group !== null && (
          <div className="story-fixtures">
            {groups[group].map((m) => (
              <Link key={m._id} to={"/partit/" + m._id}>
                {dateLabel(m)} · {m.localScore}–{m.awayScore} ·{" "}
                {result(m, player._id)}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }
  if (player.name === "Pau") {
    const scored = own.filter(
      (m) =>
        m.localScore != null &&
        m.awayScore != null &&
        !(m.localScore + m.awayScore === 1),
    );
    const total = scored.reduce(
      (sum, m) => {
        const light = m.localTeam.some((p) => p?._id === player._id);
        sum.for += (light ? m.localScore : m.awayScore) ?? 0;
        sum.against += (light ? m.awayScore : m.localScore) ?? 0;
        return sum;
      },
      { for: 0, against: 0 },
    );
    return (
      <div className="story-evidence goal-balance">
        <div>
          <b>{total.for}</b>Gols a favor
        </div>
        <div>
          <b>{total.against}</b>Gols en contra
        </div>
      </div>
    );
  }
  let games = own;
  let label = "Els teus resultats";
  if (player.name === "Albert") {
    const run = own
      .map((m) => result(m, player._id))
      .join("")
      .indexOf("VVVVVDVVVVV");
    if (run >= 0) {
      games = own.slice(run, run + 11);
      label = "Els onze partits de la ratxa";
    }
  }
  if (player.name === "Andreu") {
    games = own.filter(
      (m) =>
        m.localScore != null &&
        m.awayScore != null &&
        Math.abs(m.localScore - m.awayScore) === 1 &&
        m.localScore + m.awayScore > 1,
    );
    label = "Partits decidits per un gol";
  }
  if (player.name === "Roger V") {
    games = own.filter((m) =>
      ["2026-07-17", "2026-07-24"].includes(m.date.slice(0, 10)),
    );
    label = "Els dos 12–11";
  }
  if (player.name === "Carlos") {
    games = own.filter(
      (m) =>
        !side(m, player._id).some((p) => p.name === "Marcos") &&
        [...m.localTeam, ...m.awayTeam].some((p) => p?.name === "Marcos"),
    );
    label = "Contra en Marcos";
  }
  if (player.name === "Nacho") {
    games = own.filter(
      (m) => m.date >= "2026-10-16" && m.date.slice(0, 10) <= "2026-12-11",
    );
    label = "Vuit partits sense perdre";
  }
  if (player.name === "David Codony") {
    games = own.slice(0, 6);
    label = "Del primer partit a la cinquena victòria";
  }
  if (player.name === "Hector") {
    games = [own[0], own[own.length - 1]];
    label = "Primer i últim partit";
  }
  if (player.name === "David Roger") {
    games = own.filter((m) => result(m, player._id) === "V");
    label = "Les dues victòries";
  }
  if (player.name === "Dídac") {
    games = own.slice(-4);
    label = "Els últims quatre partits";
  }
  return (
    <div className="story-evidence">
      <b>{label}</b>
      <MatchMarks
        matches={games}
        id={player._id}
        showLossScore={player.name === "Albert"}
      />
    </div>
  );
}
