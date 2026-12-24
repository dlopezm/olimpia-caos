import { useId } from "react";
import { MatchBall } from "./OpeningShot";

type Shot = "stadium" | "corner" | "strike" | "shirt";

// Wide establishing shots share a vanishing point and two print textures.
// Keep the artwork decorative so the adjacent captions carry the story.
export function TouchlineArt({ shot }: { shot: Shot }) {
  const id = useId();
  const dots = "url(#" + id + "-dots)";
  const hatch = "url(#" + id + "-hatch)";
  const ink = "#19232c";
  const paper = "#fff8e6";
  return (
    <svg
      className={"touchline-art art-" + shot}
      viewBox="0 0 720 164"
      preserveAspectRatio={
        shot === "stadium" ? "xMaxYMid slice" : "xMidYMid slice"
      }
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id={id + "-dots"}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.05" fill={ink} />
        </pattern>
        <pattern
          id={id + "-hatch"}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <path d="M0 0V6" stroke={ink} strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="720" height="164" fill={paper} />
      {(shot === "stadium" || shot === "corner") && (
        <>
          <path d="M0 0H720V64Q500 89 290 68T0 70Z" fill="#c1ccca" />
          <path d="M0 0H720V37Q560 70 336 52T0 44Z" fill={dots} opacity=".55" />
          <g fill={paper}>
            <path d="M54 38q28-10 72-11 20-12 69-11l58 6-54 1 36 4-78 3-37 7zM390 48l44-6 28-9 96-3-34 7 28 1-67 4-19 6z" />
          </g>
          <path
            d="M-10 52Q178 123 423 94T730 52V104Q467 162 226 119T-10 91Z"
            fill={ink}
          />
          <path
            d="M-10 57Q180 126 423 98T730 58M-10 77Q177 136 423 107T730 72"
            fill="none"
            stroke={paper}
            strokeWidth="2"
          />
          <path d="M0 91Q205 147 430 115T720 86V164H0Z" fill="#a5b8a8" />
          <path
            d="M0 91Q205 147 430 115T720 86V104L380 164H220L410 122Q190 144 0 98Z"
            fill={hatch}
            opacity=".54"
          />
          <g stroke={paper} strokeWidth="3" fill="none">
            <path d="M-20 142 395 118 735 146M395 118l-26 46M158 164q6-23 87-28t116 15" />
          </g>
          <g fill={ink}>
            {[68, 609].map((x, i) => (
              <g
                key={x}
                transform={
                  "translate(" +
                  x +
                  " " +
                  (i ? 2 : -5) +
                  ") rotate(" +
                  (i ? 8 : -9) +
                  ")"
                }
              >
                <path d="M4 82 9 23h3l1 59ZM-12 14h47v12h-47Z" />
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <circle key={n} cx={-8 + n * 7} cy="19" r="2" fill={paper} />
                ))}
              </g>
            ))}
          </g>
          {shot === "stadium" && (
            <g fill="none" strokeLinecap="round">
              <path
                d="M732 -17 556 18 568 171m-12-153 83 21 91-16m-91 16 15 130"
                stroke={ink}
                strokeWidth="8"
              />
              <path
                d="M732 -17 556 18 568 171m-12-153 83 21 91-16"
                stroke={paper}
                strokeWidth="3.5"
              />
              <path
                d="m576 24 11 143m11-137 14 137m8-133 14 135m26-134 15 137m9-143 16 141m7-146 17 130M559 47l83 17 90-18m-171 31 84 15 88-20m-170 35 86 13 83-22m-166 39 85 10 82-23"
                stroke={ink}
                strokeWidth="1.7"
              />
            </g>
          )}
          {shot === "corner" && (
            <g stroke={ink} strokeLinejoin="round">
              <path d="m486 153 6-143h3l-5 143Z" fill={ink} />
              <path
                d="M494 10q22 9 60 3l-12 11 14 8q-28 9-63-2Z"
                fill="#bf493b"
                strokeWidth="2.5"
              />
              <path d="m501 16 15 3m-14 3 19 2" fill="none" />
              <path
                d="M390 164 489 151 719 159"
                fill="none"
                stroke={paper}
                strokeWidth="4"
              />
            </g>
          )}
        </>
      )}
      {shot === "strike" && (
        <>
          <path d="M0 0h720v164H0Z" fill={dots} opacity=".35" />
          <g fill={ink}>
            {Array.from({ length: 18 }, (_, i) => (
              <path
                key={i}
                d={`M${-95 + (i % 4) * 19} ${i * 13 - 34} L${250 + ((i * 71) % 238)} ${48 + i * 4.4} L-30 ${i * 13 - 25}Z`}
              />
            ))}
          </g>
          <text
            x="39"
            y="95"
            transform="rotate(-8 39 95)"
            fill={paper}
            stroke={ink}
            strokeWidth="5"
            paintOrder="stroke"
            fontFamily="Barlow Condensed, sans-serif"
            fontStyle="italic"
            fontWeight="900"
            fontSize="48"
          >
            FSSSH!
          </text>
          <g className="shot-trail">
            <path
              d="M50 164Q234 119 506 57 308 116 171 164Z"
              fill={paper}
              stroke={ink}
              strokeWidth="2"
            />
            <path d="M207 164q103-57 298-97-153 47-223 97Z" fill="#bd4937" />
            <g transform="translate(516 62) rotate(-22) scale(.67)">
              <MatchBall />
            </g>
          </g>
          <path
            d="m611 21 86-25m-88 38 114-22m-107 93 98 27m-112-15 58 26"
            stroke={ink}
            fill="none"
            strokeWidth="2.2"
          />
        </>
      )}
      {shot === "shirt" && (
        <>
          <rect width="720" height="164" fill="#99aba6" />
          <rect width="720" height="164" fill={hatch} opacity=".45" />
          <path d="m0 32 720-19v9L0 43Z" fill={ink} />
          {[165, 345, 527].map((x, i) => (
            <g
              key={x}
              transform={`translate(${x} ${26 - i * 4}) rotate(${i === 1 ? -6 : 3})`}
              stroke={ink}
              strokeLinejoin="round"
            >
              <path
                d="M-5 7q-2-14 7-11 7 5-2 12v8L-38 34h76L0 16"
                fill="none"
                strokeWidth="3"
              />
              <path
                d="m-18 17-28 6-35 33 21 23 19-16-5 85 92-2-5-86 20 17 20-24-36-32-28-5q-17 16-35 1Z"
                fill={i === 1 ? paper : ink}
                strokeWidth="3.5"
              />
              <path
                d="M-18 17q16 29 36 0M-44 27l8 24-3 36M39 28l-8 20 5 54m-60 14 10 15m35-49-6 24"
                fill="none"
                stroke={i === 1 ? ink : paper}
                strokeWidth="2"
              />
              <path
                d="m-42 65 9 60-10 23h13l6-75Z"
                fill={i === 1 ? hatch : paper}
                opacity=".4"
              />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
