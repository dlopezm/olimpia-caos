import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { useMemo } from "react";
import type { MatchResult } from "../../types/match";
import type { Player } from "../../data/players";
import { ratingToMu } from "../../trueskill-utils";
import { TRUESKILL_CONSTANTS } from "../../constants";

const number = new Intl.NumberFormat("ca", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const wins = (results: string[]) => results.filter((r) => r === "V").length;
const pct = (results: string[]) =>
  Math.round((100 * wins(results)) / results.length) + "%";

export function RatingHistory({
  player,
  own,
  matches,
}: {
  player: Player;
  own: MatchResult[];
  matches: MatchResult[];
}) {
  const reduced = useReducedMotion();
  // Snapshots are written in stable date order by calculateTrueSkillRatings.
  const ratings = useMemo(() => {
    const ordered = [...matches].sort(
      (a, b) => Date.parse(a.date) - Date.parse(b.date),
    );
    const ownIds = new Set(own.map((m) => m._id));
    const appearances = ordered.filter((m) => ownIds.has(m._id));
    const first = appearances[0];
    if (!first) return [];
    const previous =
      ordered[ordered.indexOf(first) - 1]?.playerTSSnapshot?.[player._id];
    const seed = [...first.localTeam, ...first.awayTeam].find(
      (p) => p?._id === player._id,
    )?.average;
    const start =
      previous?.mu ??
      (seed == null ? TRUESKILL_CONSTANTS.DEFAULT_MU : ratingToMu(seed));
    const after = appearances.map((m) => m.playerTSSnapshot?.[player._id]?.mu);
    if (after.some((mu) => mu == null)) return [];
    return [start, ...(after as number[])];
  }, [matches, own, player._id]);
  const min = Math.min(...ratings),
    max = Math.max(...ratings);
  const points = ratings.map((r, i) => [
    4 + (292 * i) / (ratings.length - 1),
    66 - (60 * (r - min)) / (max - min || 1),
  ]);
  if (ratings.length < 2) return <p>TrueSkill pendent de dades.</p>;
  return (
    <>
      <div className="rec-cap">TrueSkill · {player.name}</div>
      <h2>Com ha canviat el teu TrueSkill?</h2>
      <p>
        El TrueSkill estima el teu nivell a partir dels resultats i de qui juga
        a cada equip. La línia comença abans del teu primer partit de l’any i
        s’actualitza després de cada aparició.
      </p>{" "}
      {ratings.length > 1 && (
        <div className="rec-rating">
          <p>
            Màxim del període <strong>{number.format(max)} μ</strong>
          </p>
          <svg
            viewBox="0 0 300 76"
            preserveAspectRatio="none"
            role="img"
            aria-label={
              "Evolució del TrueSkill de " +
              number.format(ratings[0]) +
              " a " +
              number.format(ratings[ratings.length - 1])
            }
          >
            <path
              d="M4 68H296"
              fill="none"
              stroke="currentColor"
              opacity=".25"
            />
            <motion.polyline
              initial={reduced ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: "easeInOut" }}
              points={points.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="rec-rating-values">
            <span>
              Abans del primer partit <b>{number.format(ratings[0])}</b>
            </span>
            <span>
              Després de l’últim{" "}
              <b>{number.format(ratings[ratings.length - 1])}</b>
            </span>
          </div>
        </div>
      )}
      <Link className="rec-match-link" to="/grafic-trueskill">
        Compara les valoracions dels jugadors →
      </Link>
    </>
  );
}

export function WinRate({
  form,
  illustrated,
}: {
  form: string[];
  illustrated: boolean;
}) {
  const windowSize = Math.min(5, Math.floor(form.length / 2));
  const first = form.slice(0, windowSize),
    last = form.slice(-windowSize);
  return (
    <>
      <div className="rec-cap">Percentatge de victòries</div>
      <h2>Quin percentatge de partits has guanyat?</h2>
      {windowSize ? (
        <>
          <div className="rec-comparison">
            {[first, last].map((set, i) => (
              <div key={i}>
                <small>
                  {windowSize === 1
                    ? i === 0
                      ? "Primer partit"
                      : "Últim partit"
                    : i === 0
                      ? `Primers ${windowSize} partits`
                      : `Últims ${windowSize} partits`}
                </small>
                <strong>{pct(set)}</strong>
                {illustrated && (
                  <div
                    className="result-frames"
                    aria-label="Resultats per ordre cronològic"
                  >
                    {set.map((result, j) => (
                      <b
                        key={j}
                        aria-label={
                          { V: "Victòria", E: "Empat", D: "Derrota" }[result]
                        }
                        data-result={result}
                      >
                        {result}
                      </b>
                    ))}
                  </div>
                )}
                <span>
                  {wins(set)} {wins(set) === 1 ? "victòria" : "victòries"}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="rec-single">
          {pct(form)} <small>de victòries en una única aparició.</small>
        </p>
      )}
      <p>
        <b>{pct(form)}</b> de victòries en el conjunt de la temporada (
        {wins(form)} de {form.length} partits).
      </p>
    </>
  );
}
