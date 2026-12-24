import { motion, useReducedMotion } from "motion/react";

// A net in perspective, pulled at one knot. Adjacent strands share the
// displacement so the mesh stays connected during the impact.
function netPoint(col: number, row: number, impact: number) {
  const x = col * 68 - row * 25;
  const y = row * 58 + col * 6;
  const distance = Math.hypot((col - 7) * 0.8, row - 3);
  const displacement = Math.max(0, 1 - distance / 4) ** 2 * impact;
  return (
    (x + 112 * displacement).toFixed(1) +
    "," +
    (y - 66 * displacement).toFixed(1)
  );
}
function mesh(impact: number) {
  const paths: string[] = [];
  for (let col = -1; col <= 14; col++)
    paths.push(
      "M" +
        Array.from({ length: 11 }, (_, row) =>
          netPoint(col, row - 2, impact),
        ).join("L"),
    );
  for (let row = -2; row <= 8; row++)
    paths.push(
      "M" +
        Array.from({ length: 16 }, (_, col) =>
          netPoint(col - 1, row, impact),
        ).join("L"),
    );
  return paths.join("");
}
const rest = mesh(0),
  stretched = mesh(1),
  rebound = mesh(0.38);

export function GoalNet() {
  const reduced = useReducedMotion();
  return (
    <svg
      className="goal-net"
      viewBox="0 0 760 460"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor">
        <motion.path
          strokeWidth="1.8"
          d={rest}
          initial={false}
          whileInView={
            reduced
              ? { d: stretched }
              : { d: [rest, stretched, rebound, stretched] }
          }
          transition={{
            duration: 0.78,
            times: [0, 0.38, 0.7, 1],
            ease: "easeOut",
          }}
          viewport={{ once: true, amount: 0.3 }}
        />
      </g>
    </svg>
  );
}
