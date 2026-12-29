import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { shareRecapFile } from "./share-recap-file";
import {
  loadPrintPortrait,
  printBurst,
  inkPanelEdge,
  printInk,
  printPaper,
  printTitle,
} from "./match-print";
import { marcStreakExpression } from "./stories-2026";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import type { Player } from "../../data/players";
import type { MatchResult } from "../../types/match";

function makePanels(games: MatchResult[], player: Player) {
  return games.map((m, i) => {
    const light = m.localTeam.some((p) => p?._id === player._id);
    const kit = light ? ("light" as const) : ("dark" as const);
    const team = (light ? m.localTeam : m.awayTeam).filter(Boolean);
    return {
      match: m,
      kit,
      expression: marcStreakExpression(i + 1),
      team: [
        team.find((p) => p._id === player._id)!,
        ...team.filter((p) => p._id !== player._id),
      ],
      date: m.date.slice(8, 10) + "/" + m.date.slice(5, 7),
      score: m.localScore + "–" + m.awayScore,
    };
  });
}

async function renderStreakCard(
  panels: ReturnType<typeof makePanels>,
  players: Map<string, Player>,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error();
  await document.fonts.load(printTitle(68));
  const portraitRows = panels.map(({ team, kit, expression }) =>
    team.map((p, index) => {
      const mood = index === 0 ? expression : "neutral";
      return { key: [p._id, kit, mood].join("/"), p, kit, mood };
    }),
  );
  const people = new Map(portraitRows.flat().map((face) => [face.key, face]));
  const faces = new Map(
    await Promise.all(
      [...people].map(
        async ([key, { p, kit, mood }]) =>
          [
            key,
            await loadPrintPortrait(players.get(p._id) ?? p, 144, kit, mood),
          ] as const,
      ),
    ),
  );
  ctx.fillStyle = printPaper;
  ctx.fillRect(0, 0, 1080, 1200);
  ctx.fillStyle = printInk;
  ctx.fillRect(38, 30, 1000, 5);
  ctx.font = "bold 24px monospace";
  ctx.fillText("OLIMPIA CAOS  /  2026", 42, 75);
  ctx.font = printTitle(74);
  ctx.fillText("Marc M · Nou victòries seguides.", 38, 158, 1000);
  panels.forEach(({ team, date, score }, i) => {
    const x = 42 + (i % 3) * 335,
      y = 202 + Math.floor(i / 3) * 304,
      w = 323,
      h = 288;
    ctx.fillStyle = i === 8 ? "#ffdfa0" : "#fffaf0";
    ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 4;
    ctx.strokeStyle = printInk;
    inkPanelEdge(ctx, x, y, w, h);
    ctx.fillStyle = printInk;
    ctx.fillRect(x, y, w, 48);
    ctx.fillStyle = printPaper;
    ctx.font = "bold 20px monospace";
    ctx.fillText(date, x + 14, y + 32);
    ctx.font = printTitle(42);
    ctx.textAlign = "right";
    ctx.fillText(score, x + w - 14, y + 43);
    ctx.textAlign = "left";
    team.forEach((p, j) => {
      const cx = x + 54 + (j % 3) * 107,
        cy = y + 65 + Math.floor(j / 3) * 96;
      if (j === 0)
        printBurst(
          ctx,
          cx - 44,
          cy - 3,
          88,
          90,
          i === 8 ? "#efb656" : "#dce6df",
        );
      ctx.filter = i === 8 ? "none" : "grayscale(1)";
      ctx.drawImage(faces.get(portraitRows[i][j].key)!, cx - 36, cy, 72, 72);
      ctx.filter = "none";
      ctx.fillStyle = "#222a24";
      ctx.textAlign = "center";
      ctx.font = (j === 0 ? "bold " : "") + "15px sans-serif";
      ctx.fillText(p.name, cx, cy + 84, 96);
      ctx.textAlign = "left";
    });
  });
  ctx.fillStyle = "#222a24";
  ctx.fillRect(42, 1108, 988, 3);
  ctx.font = printTitle(38);
  ctx.fillText("Nou alineacions. Catorze companys de la plantilla.", 45, 1161);
  const blob = await new Promise<Blob>((ok, no) =>
    canvas.toBlob((b) => (b ? ok(b) : no(Error())), "image/png"),
  );
  return new File([blob], "Olimpia-Caos-2026-Marc-M-nou-victories.png", {
    type: "image/png",
  });
}

export function StreakComic({
  games,
  player,
  players,
}: {
  games: MatchResult[];
  player: Player;
  players: Map<string, Player>;
}) {
  const panels = useMemo(() => makePanels(games, player), [games, player]);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setFile(null);
    setError(false);
    // Finish rendering before the click so the native share sheet keeps the
    // user's activation on browsers which require it.
    renderStreakCard(panels, players)
      .then((card) => {
        if (active) setFile(card);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [panels, players]);
  return (
    <div className="streak-comic">
      <div className="streak-panels">
        {panels.map(({ match, team, date, score, kit, expression }) => (
          <Link
            key={match._id}
            to={"/partit/" + match._id}
            aria-description={
              "Fitxa del " +
              date +
              ", Clars " +
              match.localScore +
              ", Foscos " +
              match.awayScore
            }
          >
            <b>
              {date}
              <strong>{score}</strong>
            </b>
            <span aria-hidden="true">
              {team.map((p) => (
                <PlayerAvatar
                  key={p._id}
                  player={players.get(p._id) ?? p}
                  size={38}
                  teamColor={kit}
                  expression={p._id === player._id ? expression : "neutral"}
                />
              ))}
            </span>
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="sticker-share"
        disabled={!file}
        onClick={() =>
          file && shareRecapFile(file, "Nou victòries · Marc M", "comic")
        }
      >
        Comparteix les nou vinyetes ↗
      </button>
      {error && <p role="status">No s’ha pogut preparar la pàgina.</p>}
    </div>
  );
}
