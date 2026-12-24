import { useId, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import rough from "roughjs";
import { MatchBall } from "./OpeningShot";

const pen = rough.generator();
const touchlines = pen.toPaths(
  pen.path(
    "M-35 368 Q290 183 668 108 M980 345 Q863 192 708 108 M118 262 Q448 199 863 208 M542 142 563 133 760 129 785 136Z",
    { seed: 27, roughness: 1.15, strokeWidth: 3, stroke: "#fff2c9" },
  ),
);
const shadows = pen.toPaths(
  pen.polygon(
    [
      [0, 291],
      [241, 210],
      [138, 254],
      [0, 333],
    ],
    {
      seed: 18,
      stroke: "none",
      fill: "#284d50",
      fillStyle: "hachure",
      hachureAngle: 67,
      hachureGap: 6,
      fillWeight: 1.4,
    },
  ),
);

export function LongPitch() {
  const ref = useRef<HTMLDivElement>(null);
  const texture = useId();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const aperture = useTransform(
    scrollYProgress,
    [0, 0.33, 0.68, 1],
    [
      "polygon(15% 43%,85% 39%,85% 57%,15% 61%)",
      "polygon(4% 12%,96% 6%,96% 87%,4% 94%)",
      "polygon(0% 3%,100% 0%,100% 97%,0% 100%)",
      "polygon(0% 3%,100% 0%,100% 97%,0% 100%)",
    ],
  );
  const left = useTransform(
    scrollYProgress,
    [0, 0.34, 0.64, 0.88, 1],
    ["7%", "23%", "52%", "69%", "71%"],
  );
  const top = useTransform(
    scrollYProgress,
    [0, 0.34, 0.64, 0.88, 1],
    ["98%", "78%", "44%", "31%", "29%"],
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 0.34, 0.64, 0.88, 1],
    [1.45, 0.95, 0.42, 0.11, 0.07],
  );
  const rotate = useTransform(scrollYProgress, [0, 1], [-105, 140]);
  const wind = useTransform(scrollYProgress, [0, 1], ["8%", "-12%"]);
  return (
    <div ref={ref} className="long-field" aria-hidden="true">
      <motion.div className="pitch-aperture" style={{ clipPath: aperture }}>
        <svg
          className="distance-ground"
          viewBox="0 0 960 360"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern
              id={texture}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.15" fill="#192d38" />
            </pattern>
          </defs>
          <path fill="#f3d9a8" d="M0 0h960v360H0z" />
          <path
            fill={"url(#" + texture + ")"}
            opacity=".34"
            d="M0 0h960v22L0 75z"
          />
          <path
            fill="#fbefd3"
            d="m0 80 222 -21 -34 -3 139 -20 -86 22 17 2Z M441 57l145 -20 -27 7 78 -9 -106 20Z"
          />
          <path
            fill="#738d87"
            d="m0 61 80 19 96 -9 117 21 93 -10 142 16 132 -10 156 8 144 -23v48H0Z"
          />
          <path fill="#233943" d="m0 80 285 17 374 6 301 -18v29H0Z" />
          <path
            fill="#e1ceb0"
            d="m0 87 285 12 374 6L0 94ZM773 102l187 -13v3Z"
          />
          <path fill="#a2bc9f" d="M0 109q413 -6 687 -2l273 -8v261H0Z" />
          <path
            fill="#7fa395"
            d="M0 121q370 -12 687 -14Q305 116 0 144Z M0 166q420 -53 962 -46v8Q451 124 0 201Z M0 250q476 -99 962 -100v18Q472 161 0 310Z"
          />
          {[...shadows, ...touchlines].map((p, i) => (
            <path
              key={i}
              d={p.d}
              fill={p.fill}
              stroke={p.stroke}
              strokeWidth={p.strokeWidth}
            />
          ))}
          <g stroke="#223b42" fill="none" strokeWidth="2">
            <path d="M648 108V86l57 -2 8 5v17m-65 -20 6 5 59 -2m-8 -5v22m-51 -15v17" />
          </g>
          <g stroke="#fdf2d4" fill="none">
            <path strokeWidth="2.7" d="M647 108V85l58 -2v23" />
            <path
              opacity=".8"
              d="m654 91 2 16m8 -17 2 17m8 -17 2 16m8 -16 2 15m8 -16 2 16m-42 -9 56 -2m-56 7 57 -2"
            />
          </g>
          <motion.g style={{ x: wind }} fill="#243e45" opacity=".8">
            <path d="m-60 55 198 7 -95 -1Z M6 44l115 6 -44 -1Z M-90 200l293 -37 -151 24Z M-12 222l174 -33 -59 15Z M48 322l226 -87 -146 64Z M866 45l166 -26 -63 15Z M812 161l233 37 -102 -10Z M825 242l218 74 -142 -40Z" />
          </motion.g>
        </svg>
        <motion.div className="distance-ball" style={{ left, top }}>
          <motion.svg viewBox="-121 -112 240 230" style={{ scale, rotate }}>
            <MatchBall />
          </motion.svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
