import { useId, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

import { inkRays } from "./match-print";

export function ImpactLines() {
  return (
    <svg
      className="impact-lines"
      viewBox="0 0 640 440"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        transform="translate(320 220) scale(1.48 1)"
        d={inkRays}
        fill="currentColor"
      />
    </svg>
  );
}

function EyeInset() {
  const clip = useId();
  const panel = "M-3 -4H210L171 65 0 89Z";
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={panel} />
        </clipPath>
      </defs>
      <path d="M-3 -4H219L178 72 0 97Z" fill="#192534" />
      <path d="M-3 -4H215L174 69 0 93Z" fill="#fff5db" />
      <g clipPath={"url(#" + clip + ")"}>
        <path d={panel} fill="#e1ae83" />
        <path d="M-5 80Q68 72 116 49L207 17V-4H-5Z" fill="#f3cda5" />
        <path
          d="m-4 -1 90 -7L65 14l9 -3 -28 30 3 -12 -32 29 3 -13 -24 22Z"
          fill="#1b2531"
        />
        <path
          d="m25 54 36 -20q20 -10 39 -6l40 6 -17 5 -34 -3q-18 -1 -43 11Z"
          fill="#1b2531"
        />
        <path
          d="M43 59q23 -16 41 -17 28 -3 48 0 -21 19 -47 23 -21 3 -42 -6Z"
          fill="#fff8e4"
        />
        <path d="M88 42q-3 15 9 18 17 2 23 -18Z" fill="#24424c" />
        <path d="M98 41q-2 14 7 15 11 -1 12 -15Z" fill="#162533" />
        <path d="m110 44 6 -1 -3 5 -4 1Z" fill="#fff7df" />
        <path
          d="M38 61q22 -24 55 -23l48 2 -12 7 -3 -3q-40 -5 -64 9Z"
          fill="#1b2531"
        />
        <path d="M55 65q31 6 62 -8 -23 16 -53 13Z" fill="#815f51" />
        <path
          d="m145 27 32 -17 -14 12Z M156 37l38 -17 -23 13Z"
          fill="#a97a66"
        />
        <g fill="none" stroke="#4b4140" strokeWidth="1.2">
          <path d="m27 66 8 -5m-6 10 8 -5m54 5 9 -3m4 0 7 -3m28 0 12 -8m-6 9 12 -8m-5 9 10 -7" />
        </g>
        <path
          d="m81 -2 -32 26 9 -15 -19 13 10 -17 -15 8 6 -13Z"
          fill="#253541"
        />
      </g>
    </g>
  );
}

function Floodlights({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}
      stroke="#1b2531"
      strokeWidth="2"
      fill="none"
    >
      <path d="M-9 96 -3 0H3L10 96M-4 12 4 25 -5 39 6 55 -7 73 8 89" />
      <path d="m-25 -14 48 -6 3 16 -48 7z" fill="#192434" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d="m0 0 4 -.6 .8 7 -4 .6Z"
          fill="#faf2db"
          stroke="none"
          transform={"translate(" + (-19 + i * 7) + " " + (-10 - i) + ")"}
        />
      ))}
    </g>
  );
}

// A small, original figure in a follow-through pose. The silhouette stays
// distinct from the foreground ball when the cover is cropped on a phone.
function Striker() {
  const ink = "#202c38",
    kit = "#fff4d9",
    shade = "#abc2bd",
    skin = "#ca8b69";
  return (
    <g
      stroke={ink}
      strokeWidth="2.7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* Trailing arm and bent support leg behind the shirt. */}
      <path
        d="m93 83 -18 13 -25 -5 -12 -9 -6 1 4 5 -10 -4 -4 3 12 9 10 2 31 12 27 -12Z"
        fill={skin}
      />
      <path
        d="m69 142 21 9 -26 43q-4 5 -10 1l-22 -25 9 -11 17 12Z"
        fill={skin}
      />
      <path d="m42 157 -14 -12 -14 12 34 31 11 -14Z" fill={kit} />
      <path d="m28 146 5 5 -13 12 -5 -5Z" fill="#b84032" />
      <path
        d="m29 146 -5 -10 -10 -7 -16 -2q-5 1 -2 6l14 11 2 13q5 6 10 1Z"
        fill={ink}
      />
      <path
        d="m-2 131 15 9 6 14m-7 -15 5 -2m-3 6 6 -2"
        stroke={kit}
        strokeWidth="1.5"
        fill="none"
      />
      {/* The near thigh and boot establish the direction of the kick. */}
      <path
        d="m84 131 17 -8 29 14 29 -29 12 5 -32 40q-4 5 -11 3l-43 -9Z"
        fill={skin}
      />
      <path d="m132 148 24 -34 9 2 -24 32 -9 5" fill="#855c50" stroke="none" />
      <path d="m146 120 18 -25 13 6 -16 29Z" fill={kit} />
      <path d="m159 103 5 -8 13 6 -4 8Z" fill="#b84032" />
      <path
        d="m161 98 0 -7 8 -15q2 -5 5 -5l5 4 -1 12 9 -2q11 -2 13 3l-1 4 -18 6 -11 6Z"
        fill={ink}
      />
      <path
        d="m170 79 -4 12m12 -1 13 -2m-15 5 4 2"
        fill="none"
        stroke={kit}
        strokeWidth="1.5"
      />
      {/* Shorts, neck, face in profile, and a windswept fringe. */}
      <path
        d="m65 118 36 2 12 14 -14 17 -12 -3 -5 -5 -7 14 -22 -12Z"
        fill="#273c48"
      />
      <path
        d="m60 140 13 8m16 -17 10 6 6 -4"
        fill="none"
        stroke={shade}
        strokeWidth="2"
      />
      <path d="m99 66 8 -17 15 5 -7 17 1 9 -18 -3Z" fill={skin} />
      <path
        d="m101 41q5 -17 23 -11l7 7 -1 11 4 7 -5 1 -2 7 -7 1 -17 -11Z"
        fill="#e1a581"
      />
      <path
        d="m98 53 -8 -5 5 -2 -12 -4 9 -2 -5 -7 11 1 -4 -7 12 3 3 -8 3 6q12 -10 22 1l5 8 -8 -2 -3 8 -4 -7 -5 8 -2 -4 -5 10 -4 -5 -3 7Z"
        fill={ink}
      />
      <path d="m124 47 5 -1m-4 12 3 -1" fill="none" strokeWidth="1.6" />
      <path
        d="m99 61 11 9 7 -1 10 11 -12 23 -11 0 -7 23 -19 -2 -18 -7 12 -21 -7 -5 12 -21Z"
        fill={kit}
      />
      <path d="m99 62 10 10 8 -3 -2 6 -7 2 -13 -13Z" fill="#b84032" />
      <path
        d="m83 83 -3 15 -13 17 28 8 -24 -2 -11 -4 12 -21 -7 -5 9 -13Z"
        fill={shade}
        stroke="none"
      />
      <path
        d="m69 112 15 10m-9 -18 10 -9m4 10 -4 9m26 -38 -3 8"
        fill="none"
        strokeWidth="1.35"
      />
      {/* Forearm reaches in the opposite direction for balance. */}
      <path
        d="m119 84 11 10 12 1 16 -14 3 -8 3 -2 1 6 7 -5 3 1 -4 6 -7 6 -20 20q-4 3 -10 1l-24 -9Z"
        fill="#e2aa87"
      />
      <path d="m120 72 9 10 -8 17 -13 -4 3 -15" fill={kit} />
      <path d="m111 90 12 4 -2 5 -13 -4Z" fill="#b84032" />
      <g fill="none" strokeWidth="1.25">
        <path d="m39 107 17 5m-24 0 15 4m-21 17 11 6m104 32 12 -14m-5 15 5 -7" />
      </g>
    </g>
  );
}

export function MatchBall() {
  const id = useId();
  return (
    <g strokeLinejoin="round">
      <defs>
        <clipPath id={id + "rim"}>
          <ellipse rx="100" ry="97" />
        </clipPath>
        <pattern
          id={id + "shade"}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(18)"
        >
          <path d="M0 0v5" stroke="#1a2433" strokeWidth="1.25" />
        </pattern>
      </defs>
      <ellipse cx="3" cy="5" rx="100" ry="97" fill="#141e2c" />
      <ellipse
        rx="100"
        ry="97"
        fill="#fff9e6"
        stroke="#141e2c"
        strokeWidth="4"
      />
      <g clipPath={"url(#" + id + "rim)"} stroke="#192333">
        <path
          d="M-19 -34 20 -40 43 -8 17 29 -23 20Z M-66 -75l24 2 3 23 -21 19 -23 -11 -4 -16Z M29 -89l21 -9 27 16 -3 22 -26 -2Z M83 -21l21 8 2 35 -17 13 -19 -23Z M37 62l32 -5 13 12 -22 28 -28 3 -8 -20Z M-62 38l22 10 -1 30 -28 9 -21 -24Z"
          fill="#1d2735"
          strokeWidth="2.4"
        />
        <g fill="none" strokeWidth="2.2">
          <path d="M-19 -34 -39 -50 M20 -40 48 -62 M43 -8 70 12 M17 29 37 62 M-23 20 -40 48 M-23 20 -60 -31 M-66 -75 -56 -92 M-42 -73 -20 -86 9 -84 29 -89 M-20 -86 -20 -102 M74 -60Q83 -48 83 -21 M-83 -42 -98 -27 M-62 38 -79 16 -98 12 M-79 16 -75 -7 -60 -31 M-41 78 -21 96 M89 35 84 54 69 57" />
        </g>
        <path
          d="M-100 -18C-70 74 40 95 93 23 74 124 -79 136 -100 33Z"
          fill="#b9c9c4"
          stroke="none"
          opacity=".8"
        />
        <path
          d="M-102 -21C-62 97 54 88 100 8 94 122 -96 147 -102 24Z"
          fill={"url(#" + id + "shade)"}
          stroke="none"
        />
        <path
          d="M-72 -51Q-46 -86 -7 -86 M-73 -45l9 -12"
          fill="none"
          stroke="#fff9e6"
          strokeWidth="3"
        />
      </g>
      <path
        d="M-112 -6Q-116 -61 -65 -91 M-115 8l2 13 M72 83q25 -19 34 -49"
        fill="none"
        stroke="#192333"
        strokeWidth="2"
      />
    </g>
  );
}

export function OpeningShot({ year }: { year: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const id = useId();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const spin = useTransform(scrollYProgress, [0, 1], [-11, -34]);
  return (
    <div className="opening-shot" ref={ref} aria-hidden="true">
      <svg
        viewBox="0 0 580 470"
        preserveAspectRatio="xMidYMin slice"
        focusable="false"
      >
        <defs>
          <pattern
            id={id + "dots"}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-16)"
          >
            <circle cx="2" cy="2" r="1" fill="#223442" />
          </pattern>
          <pattern
            id={id + "crowd"}
            width="17"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="m1 3 3 -1m6 5 4 -1m1 -6h2"
              stroke="#f8ebcc"
              strokeWidth="2.7"
            />
          </pattern>
        </defs>
        <path fill="#a8d1d1" d="M0 0h580v470H0z" />
        <path
          fill={"url(#" + id + "dots)"}
          opacity=".34"
          d="M0 0h580v86L0 189Z"
        />
        <circle cx="455" cy="100" r="63" fill="#ed5b43" />
        <g fill="#f6f0dc">
          <path d="m-15 145 99 -20 -28 -3 116 -19 -22 -3 101 -13 -134 35 14 2Z" />
          <path d="m399 145 85 -11 -14 -3 111 -18 3 11 -49 5 18 2Z" />
        </g>
        <Floodlights x={63} y={153} scale={0.88} />
        <Floodlights x={484} y={111} scale={0.68} />
        <path d="M-20 226 600 129v81L-20 291Z" fill="#233641" />
        <path d="M-20 238 600 141v44L-20 277Z" fill={"url(#" + id + "crowd)"} />
        <path
          d="M-20 229 600 132M-20 256 600 160M-20 279 600 187"
          stroke="#f4e3ba"
          strokeWidth="3"
        />
        <path d="M-20 291 600 191V490H-20Z" fill="#ecb65c" />
        <path
          d="M-20 302 600 195v12L-20 332Z M-20 388 600 223v17L-20 446Z"
          fill="#f9d48b"
        />
        <path
          d="M-32 371 420 224 593 201M111 491 420 224"
          stroke="#f9f2d9"
          strokeWidth="5"
          fill="none"
        />
        <path
          d="M460 217v-24l48 -8v23m0 -23 8 4v17l-8 2m-48 -15 7 3 49 -7"
          stroke="#26353e"
          fill="none"
          strokeWidth="2.4"
        />
        <g fill="#fff6d8">
          <path d="M-58 418Q129 360 305 174 179 355 -18 454Z" />
          <path d="M-55 458Q122 417 277 252 185 395 17 476Z" />
          <path d="M-20 363Q121 326 236 205 156 315 -20 389Z" />
        </g>
        <g fill="#172734">
          <path d="M-20 433Q133 374 248 251 108 403 -20 444Z" />
          <path d="m5 402 137 -77 -72 48Z M94 440l86 -78 -64 66Z M136 316l62 -49 -41 37Z" />
        </g>
        <g transform="translate(52 156) rotate(-8 95 110) scale(1.03)">
          <Striker />
        </g>
        <motion.g style={{ y: reduced ? 0 : drift }}>
          <g transform="translate(355 194)">
            <motion.g
              initial={reduced ? false : { x: -110, y: 58, scale: 0.31 }}
              animate={{ x: 0, y: 0, scale: 1 }}
              transition={{
                duration: 0.52,
                delay: 0.12,
                ease: [0.18, 0.75, 0.22, 1],
              }}
            >
              <g transform="rotate(-17) scale(1.43)">
                <motion.g style={{ rotate: reduced ? -11 : spin }}>
                  <MatchBall />
                </motion.g>
              </g>
            </motion.g>
          </g>
        </motion.g>
        <g fill="#1a2734">
          <path d="m586 5 -86 68 82 -56Z M548 -5l-72 68 62 -66Z M585 74l-59 31 56 -39Z M-2 61l80 36L-2 70Z M-4 43l49 29 -47 -20Z M578 440l-79 -38 85 51Z" />
        </g>
        <EyeInset />
      </svg>
      <span className="opening-year">{year}</span>
    </div>
  );
}
