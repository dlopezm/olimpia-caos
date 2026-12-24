import { useEffect, useState } from "react";
import type { Player } from "../../data/players";
import { generatePlayerAvatar } from "../../utils/avatar-utils";

async function renderSticker(
  player: Player,
  year: string,
  title: string,
  summary: string,
) {
  await document.fonts.load('60px "Instrument Serif"');
  const portrait = new Image();
  portrait.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(generatePlayerAvatar(player, 400));
  await portrait.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error();
  ctx.fillStyle = "#ede5cf";
  ctx.fillRect(0, 0, 900, 1200);
  ctx.fillStyle = "#183a30";
  ctx.fillRect(22, 22, 856, 1156);
  ctx.strokeStyle = "#dfc686";
  ctx.lineWidth = 2;
  ctx.strokeRect(45, 45, 810, 1110);
  ctx.fillStyle = "#f8efd9";
  ctx.font = "bold 28px monospace";
  ctx.fillText("OLIMPIA CAOS", 76, 110);
  ctx.textAlign = "right";
  ctx.fillText(year, 824, 110);
  ctx.textAlign = "left";
  ctx.fillStyle = "#d8bf80";
  ctx.beginPath();
  ctx.arc(450, 324, 155, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(portrait, 280, 148, 340, 340);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff7df";
  ctx.font = '90px "Instrument Serif"';
  ctx.fillText(player.name, 450, 595, 750);
  ctx.strokeStyle = "#9f9e79";
  ctx.beginPath();
  ctx.moveTo(110, 640);
  ctx.lineTo(790, 640);
  ctx.stroke();
  ctx.font = '62px "Instrument Serif"';
  const lines: string[] = [];
  let line = "";
  for (const word of title.split(" ")) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > 720) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  ctx.fillStyle = "#ebcd84";
  lines.forEach((v, i) =>
    ctx.fillText(v, 450, 855 + (i - (lines.length - 1) / 2) * 70, 735),
  );
  ctx.font = "25px sans-serif";
  ctx.fillStyle = "#fff7df";
  ctx.fillText(summary, 450, 1090, 740);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error())), "image/png"),
  );
}
export function ShareSticker({
  player,
  year,
  title,
  summary,
}: {
  player: Player;
  year: string;
  title: string;
  summary: string;
}) {
  const [file, setFile] = useState<File | null>(null),
    [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setFile(null);
    setError(false);
    renderSticker(player, year, title, summary)
      .then((blob) => {
        if (active)
          setFile(
            new File([blob], `Olimpia-Caos-${year}-${player.name}.png`, {
              type: "image/png",
            }),
          );
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [player, year, title, summary]);
  async function share() {
    if (!file) return;
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "El meu cromo · Olimpia Caos",
        });
        return;
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <>
      <button
        type="button"
        className="sticker-share"
        disabled={!file}
        onClick={share}
      >
        Comparteix el teu cromo ↗
      </button>
      {error && <span role="status">No s’ha pogut preparar la imatge.</span>}
    </>
  );
}
