import { useState } from "react";
import { Link } from "react-router-dom";
import { shareRecapFile } from "./share-recap-file";
import { generatePlayerAvatar } from "../../utils/avatar-utils";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import type { Player } from "../../data/players";
import type { MatchResult, MatchPlayer } from "../../types/match";

export function StreakComic({
  games,
  player,
  players,
}: {
  games: MatchResult[];
  player: Player;
  players: Map<string, Player>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  const panels = games.map((m) => {
    const team = (
      m.localTeam.some((p) => p?._id === player._id) ? m.localTeam : m.awayTeam
    ).filter(Boolean);
    return {
      match: m,
      team: [
        team.find((p) => p._id === player._id)!,
        ...team.filter((p) => p._id !== player._id),
      ],
      date: m.date.slice(8, 10) + "/" + m.date.slice(5, 7),
      score: m.localScore + "–" + m.awayScore,
    };
  });
  async function exportPage() {
    setBusy(true);
    setError(false);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1200;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw Error();
      await document.fonts.load('62px "Instrument Serif"');
      const people = new Map<string, MatchPlayer>(
        panels.flatMap((p) => p.team.map((m) => [m._id, m] as const)),
      );
      const faces = new Map(
        await Promise.all(
          [...people].map(async ([id, p]) => {
            const img = new Image();
            img.src =
              "data:image/svg+xml;charset=utf-8," +
              encodeURIComponent(
                generatePlayerAvatar(players.get(id) ?? p, 144),
              );
            await img.decode();
            return [id, img] as const;
          }),
        ),
      );
      ctx.fillStyle = "#f3eddd";
      ctx.fillRect(0, 0, 1080, 1200);
      ctx.fillStyle = "#222a24";
      ctx.font = "bold 24px monospace";
      ctx.fillText("OLIMPIA CAOS  /  2026", 45, 65);
      ctx.font = '64px "Instrument Serif"';
      ctx.fillText("Marc M · Nou victòries seguides.", 45, 150);
      panels.forEach(({ team, date, score }, i) => {
        const x = 42 + (i % 3) * 335,
          y = 202 + Math.floor(i / 3) * 304,
          w = 323,
          h = 288;
        ctx.fillStyle = i === 8 ? "#eed89b" : "#fffaf0";
        ctx.fillRect(x, y, w, h);
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#222a24";
        ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = "#222a24";
        ctx.font = "bold 20px monospace";
        ctx.fillText(date, x + 14, y + 32);
        ctx.font = '44px "Instrument Serif"';
        ctx.textAlign = "right";
        ctx.fillText(score, x + w - 14, y + 43);
        ctx.textAlign = "left";
        team.forEach((p, j) => {
          const cx = x + 54 + (j % 3) * 107,
            cy = y + 52 + Math.floor(j / 3) * 96;
          ctx.filter = i === 8 ? "none" : "grayscale(1)";
          ctx.drawImage(faces.get(p._id)!, cx - 36, cy, 72, 72);
          ctx.filter = "none";
          ctx.fillStyle = "#222a24";
          ctx.textAlign = "center";
          ctx.font = (j === 0 ? "bold " : "") + "15px sans-serif";
          ctx.fillText(p.name, cx, cy + 84, 96);
          ctx.textAlign = "left";
        });
      });
      ctx.fillStyle = "#222a24";
      ctx.font = "26px sans-serif";
      ctx.fillText(
        "Nou alineacions. Catorze companys de la plantilla.",
        45,
        1153,
      );
      const blob = await new Promise<Blob>((ok, no) =>
        canvas.toBlob((b) => (b ? ok(b) : no(Error())), "image/png"),
      );
      await shareRecapFile(
        new File([blob], "Olimpia-Caos-2026-Marc-M-nou-victories.png", {
          type: "image/png",
        }),
        "Nou victòries · Marc M",
      );
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="streak-comic">
      <div className="streak-panels">
        {panels.map(({ match, team, date, score }) => (
          <Link
            key={match._id}
            to={"/partit/" + match._id}
            aria-label={"Fitxa del " + date + ", " + score}
          >
            <b>
              {date}
              <strong>{score}</strong>
            </b>
            <span>
              {team.map((p) => (
                <PlayerAvatar
                  key={p._id}
                  player={players.get(p._id) ?? p}
                  size={38}
                />
              ))}
            </span>
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="sticker-share"
        disabled={busy}
        onClick={exportPage}
      >
        Comparteix les nou vinyetes ↗
      </button>
      {error && <p role="status">No s’ha pogut preparar la pàgina.</p>}
    </div>
  );
}
