import {
  loadPrintPortrait,
  portraitTone,
  printBurst,
  inkPanelEdge,
  printInk,
  printPaper,
  printTitle,
} from "./match-print";
import { shareRecapFile } from "./share-recap-file";
import { useEffect, useState } from "react";
import type { Player } from "../../data/players";
import { generatePlayerAvatar } from "../../utils/avatar-utils";

function drawMangaSticker(
  ctx: CanvasRenderingContext2D,
  portrait: HTMLImageElement,
  player: Player,
  year: string,
  title: string,
  summary: string,
) {
  const { width, height } = ctx.canvas;
  const ink = printInk,
    paper = printPaper;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ink;
  ctx.fillRect(30, 30, 840, 1140);
  ctx.fillStyle = paper;
  ctx.fillRect(36, 36, 828, 1128);
  ctx.fillStyle = ink;
  ctx.font = printTitle(52);
  ctx.fillText("OLIMPIA CAOS", 62, 99);
  ctx.textAlign = "right";
  ctx.font = "bold 28px monospace";
  ctx.fillText(year, 835, 92);
  ctx.textAlign = "left";

  printBurst(ctx, 48, 124, 804, 493, portraitTone(player._id));
  ctx.save();
  ctx.beginPath();
  ctx.rect(48, 124, 804, 493);
  ctx.clip();
  ctx.drawImage(portrait, 167, 128, 560, 560);
  ctx.restore();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  inkPanelEdge(ctx, 48, 124, 804, 493);

  ctx.save();
  ctx.translate(50, 600);
  ctx.rotate(-0.045);
  ctx.font = printTitle(82);
  const labelWidth = Math.min(780, ctx.measureText(player.name).width + 62);
  ctx.fillStyle = ink;
  ctx.fillRect(0, -60, labelWidth, 90);
  ctx.fillStyle = paper;
  ctx.fillText(player.name, 20, 10, labelWidth - 40);
  ctx.restore();

  // Size the actual Catalan headline against both available width and height.
  let lines: string[] = [];
  let size = 77;
  for (; size >= 42; size -= 2) {
    ctx.font = printTitle(size);
    lines = [""];
    for (const word of title.split(" ")) {
      const current = lines.length - 1;
      const next = lines[current] ? lines[current] + " " + word : word;
      if (lines[current] && ctx.measureText(next).width > 735) lines.push(word);
      else lines[current] = next;
    }
    if (lines.length * size <= 304) break;
  }
  ctx.fillStyle = ink;
  const firstBaseline = 865 - ((lines.length - 1) * size) / 2 + size * 0.29;
  lines.forEach((line, i) =>
    ctx.fillText(line, 75, firstBaseline + i * size, 750),
  );
  ctx.fillRect(64, 1064, 772, 3);
  ctx.fillStyle = "#933429";
  ctx.font = "bold 27px monospace";
  ctx.fillText(summary, 74, 1125, 730);
}

async function renderSticker(
  player: Player,
  year: string,
  title: string,
  summary: string,
) {
  await document.fonts.load(
    year === "2026" ? printTitle(77) : '60px "Instrument Serif"',
  );
  let portrait: HTMLImageElement;
  if (year === "2026") {
    portrait = await loadPrintPortrait(player, 560);
  } else {
    portrait = new Image();
    portrait.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(generatePlayerAvatar(player, 400));
    await portrait.decode();
  }
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error();
  if (year === "2026") {
    drawMangaSticker(ctx, portrait, player, year, title, summary);
  } else {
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
  }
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
  return (
    <>
      <button
        type="button"
        className="sticker-share"
        disabled={!file}
        onClick={() =>
          file && shareRecapFile(file, "El meu cromo · Olimpia Caos", "sticker")
        }
      >
        Comparteix el teu cromo ↗
      </button>
      {error && <span role="status">No s’ha pogut preparar la imatge.</span>}
    </>
  );
}
