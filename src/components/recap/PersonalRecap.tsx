import type { CSSProperties, RefObject } from "react";
import { Link } from "react-router-dom";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import { Scene } from "./Scene";
import { formatDate, type Standing } from "./seasonStats";
import { headlines2026 } from "./stories-2026";
import { RatingHistory, WinRate } from "./PlayerNumbers";
import { ShareSticker } from "./ShareSticker";
import { StoryEvidence } from "./StoryEvidence";
import { portraitTone } from "./match-print";
import { ImpactLines } from "./OpeningShot";
import { TouchlineArt } from "./TouchlineArt";

export function PersonalRecap({
  player,
  year,
  games,
  matches,
  rosterById,
  standing,
  coverRef,
}: {
  player: Player;
  year: string;
  games: MatchResult[];
  matches: MatchResult[];
  rosterById: Map<string, Player>;
  standing: Standing;
  coverRef: RefObject<HTMLElement | null>;
}) {
  const editorial = year === "2026";
  const headline = editorial ? headlines2026[player._id] : undefined;
  const partners = new Map<string, { name: string; count: number }>();
  const own: MatchResult[] = [];
  const form: ("V" | "E" | "D")[] = [];
  for (const m of games) {
    const light = m.localTeam.some((p) => p?._id === player._id);
    if (!light && !m.awayTeam.some((p) => p?._id === player._id)) continue;
    own.push(m);
    for (const p of light ? m.localTeam : m.awayTeam) {
      if (!p || p.isGuest || p._id === player._id) continue;
      partners.set(p._id, {
        name: p.name,
        count: (partners.get(p._id)?.count ?? 0) + 1,
      });
    }
    form.push(
      m.result === "draw" ? "E" : (m.result === "white") === light ? "V" : "D",
    );
  }
  const mostTogether = Math.max(
    0,
    ...Array.from(partners.values(), (p) => p.count),
  );
  const topPartners = Array.from(partners.values()).filter(
    (p) => p.count === mostTogether,
  );
  return (
    <div>
      <section
        className="rec-person"
        style={
          {
            "--portrait-tone": portraitTone(player._id),
          } as CSSProperties
        }
        tabIndex={-1}
        ref={coverRef}
        aria-label={"El teu any, " + player.name}
      >
        <div className="rec-sheet">
          <div className="personal-splash">
            {editorial && <ImpactLines />}
            <div className="cover-face">
              <PlayerAvatar player={player} size={120} />
            </div>
            <div className="rec-cap">
              {year} · {own.length} partits
            </div>
            <h2>
              El teu any,
              <br />
              {player.name}.
            </h2>
          </div>
          {headline && (
            <div className="rec-headline">
              <h3>{headline.title}</h3>
              <p>{headline.detail}</p>
            </div>
          )}
          <p>
            {standing.wins} victòries · {standing.draws} empats ·{" "}
            {standing.played - standing.wins - standing.draws} derrotes
          </p>
          {editorial && (
            <StoryEvidence player={player} own={own} players={rosterById} />
          )}
          <ShareSticker
            year={year}
            player={player}
            title={headline?.title ?? "El teu any al camp."}
            summary={own.length + " partits · " + standing.wins + " victòries"}
          />
        </div>
      </section>
      <Scene className="rec-analytics">
        {editorial && <TouchlineArt shot="strike" />}
        <WinRate form={form} illustrated={editorial} />
      </Scene>
      <Scene className="rec-skill-chapter">
        <RatingHistory player={player} own={own} matches={matches} />
      </Scene>
      <Scene className="form-spread">
        <div className="rec-cap">
          {player.name} · {year}
        </div>
        <h2>Partit a partit.</h2>
        <p>
          <strong>{standing.points} punts</strong> a la lliga individual ·{" "}
          {own.length} de {games.length} partits jugats.
        </p>
        <div className="rec-form">
          {own.map((m, i) => (
            <Link
              key={m._id}
              data-result={form[i]}
              to={"/partit/" + m._id}
              aria-label={
                formatDate(m.date) +
                " · " +
                { V: "victòria", E: "empat", D: "derrota" }[form[i]]
              }
            >
              {editorial && (
                <small>
                  {m.date.slice(8, 10)}/{m.date.slice(5, 7)}
                </small>
              )}
              {form[i]}
            </Link>
          ))}
        </div>
        <small>
          Del primer a l’últim partit · V victòria, E empat, D derrota
        </small>
        {mostTogether > 0 && (
          <>
            <h3>Amb qui has jugat més?</h3>
            <p>
              <strong>{topPartners.map((p) => p.name).join(", ")}</strong> ·{" "}
              {mostTogether} {mostTogether === 1 ? "partit" : "partits"} al
              mateix equip
              {topPartners.length > 1 ? " amb cadascun" : ""}.
            </p>
          </>
        )}
        <Link
          className="rec-match-link rec-profile-link"
          to={"/jugador/" + player._id}
        >
          Fitxa completa · {player.name} →
        </Link>
        <a href="#tria-jugador" className="rec-match-link">
          Tria un altre jugador ↑
        </a>
      </Scene>
    </div>
  );
}
