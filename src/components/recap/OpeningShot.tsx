import { useId } from "react";
import type { MatchResult } from "../../types/match";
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

const matchDate = new Intl.DateTimeFormat("ca", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export function CoverScoreboard({ matches }: { matches: MatchResult[] }) {
  return (
    <div className="cover-scoreboard">
      <table aria-label="Marcadors dels partits amb més gols">
        <thead>
          <tr>
            <th scope="col">Partit</th>
            <th scope="col">Clars</th>
            <th scope="col">Foscos</th>
          </tr>
        </thead>
        <tbody>
          {matches.map((match) => (
            <tr key={match._id}>
              <th scope="row">
                <time dateTime={match.date}>
                  {matchDate.format(new Date(match.date))}
                </time>
              </th>
              {[match.localScore, match.awayScore].map((score, side) => (
                <td key={side}>
                  <span>{score}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
