import rough from "roughjs";
import {
  generatePlayerAvatar,
  type AvatarPlayer,
  type AvatarExpression,
} from "../../utils/avatar-utils";
import inkStyles from "./portrait-ink.css?inline";

// A repeatable set of tapered ink strokes. The gap around the focal point
// leaves the ball (or the players' faces) clear, even on a narrow phone.
export const inkRays = Array.from({ length: 70 }, (_, i) => {
  const angle = (((i * 360) / 70 + (i % 3) * 0.8) * Math.PI) / 180;
  const tip = 104 + ((i * 43) % 106);
  const base = i % 6 === 0 ? 8 : 2 + (i % 3);
  const vertex = (radius: number, offset: number) => {
    const x = radius * Math.cos(angle) - offset * Math.sin(angle);
    const y = radius * Math.sin(angle) + offset * Math.cos(angle);
    return x.toFixed(1) + "," + y.toFixed(1);
  };
  return (
    "M" + vertex(tip, 0) + "L" + vertex(390, -base) + "L" + vertex(390, 2) + "Z"
  );
}).join("");

export const printInk = "#1b2531";
export const printPaper = "#fcf6e8";

export function portraitTone(id: string) {
  const tones = ["#f0aa90", "#eac071", "#a9cdc8"];
  const index = Array.from(id).reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
  return tones[index % tones.length];
}

export function printBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = tone;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = printInk;
  ctx.globalAlpha = 0.23;
  // Screen-tone dots follow the paper grid and stay sharp at export size.
  ctx.beginPath();
  for (let row = y; row < y + h; row += 11) {
    for (let col = x; col < x + w; col += 11) {
      ctx.moveTo(col + 1.5, row);
      ctx.arc(col, row, 1.5, 0, Math.PI * 2);
    }
  }
  ctx.fill();
  ctx.globalAlpha = 0.92;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale((1.48 * w) / 640, h / 440);
  ctx.fill(new Path2D(inkRays));
  ctx.restore();
}

export const printTitle = (size: number) =>
  "italic 900 " + size + 'px "Barlow Condensed"';

export async function loadPrintPortrait(
  player: AvatarPlayer,
  size: number,
  kit?: "light" | "dark",
  expression?: AvatarExpression,
) {
  const svg = generatePlayerAvatar(player, size, kit, expression)
    .replace("<svg ", '<svg class="print-portrait" ')
    .replace("</svg>", "<style>" + inkStyles + "</style></svg>");
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  return image;
}

export function inkPanelEdge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const pen = rough.canvas(ctx.canvas);
  const options = {
    seed: 27,
    roughness: 1.15,
    stroke: printInk,
    strokeWidth: 2.4,
  };
  pen.rectangle(x, y, width, height, options);
  pen.polygon(
    [
      [x + width - 65, y + height],
      [x + width, y + height - 19],
      [x + width, y + height],
    ],
    {
      ...options,
      stroke: "none",
      fill: printInk,
      fillStyle: "hachure",
      hachureGap: 4,
      hachureAngle: 55,
    },
  );
}
