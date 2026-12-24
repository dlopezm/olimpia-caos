import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

function Kit({ dark }: { dark: boolean }) {
  const clip = useId();
  const outline =
    "M82 26 96 20Q114 29 134 20l15 6 23 6 37 26 -18 36 -25 -12 -3 101q-47 8 -96 0L64 82 40 95 18 59l37 -27Z";
  const seam = dark ? "#e8d8ae" : "#1d2b37";
  return (
    <svg
      viewBox="0 0 230 200"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clip}>
          <path d={outline} />
        </clipPath>
      </defs>
      <path d={outline} transform="translate(3 5)" fill="#1b2531" />
      <path
        d={outline}
        fill={dark ? "#283947" : "#fff8e4"}
        stroke="#1b2531"
        strokeWidth="3.3"
        strokeLinejoin="round"
      />
      <g clipPath={"url(#" + clip + ")"}>
        <path
          d="m-4 58 61 -33 24 -4 -66 57ZM143 17l69 45 12 -5 -60 -40Z"
          fill={dark ? "#658785" : "#d59a68"}
        />
        <path
          d="m69 60 -7 33 4 95 17 2 -10 -72 4 7Z M163 64l6 23 -6 99 -18 5 9 -34 -3 -12Z"
          fill={dark ? "#16252f" : "#b9c9bf"}
        />
        <path
          d="M92 20q4 19 23 25 21 -10 23 -25l-8 -2q-3 10 -15 16 -12 -5 -14 -15Z"
          fill={seam}
        />
        <g fill="none" stroke={seam} strokeWidth="1.5" opacity=".8">
          <path d="m18 80 20 12 21 -12m116 -5 19 9 14 -25M68 178q49 7 94 0M82 28 68 39 61 63m90 -35 14 12 7 23" />
          <path d="m82 151 -5 20m71 -2 6 -26m-3 -18 5 -11M49 55l-9 10m147 -9 6 11" />
        </g>
      </g>
    </svg>
  );
}

export function ShirtRecord({
  clars,
  draws,
  foscos,
}: {
  clars: number;
  draws: number;
  foscos: number;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="rec-strip jersey-strip">
      {[
        { value: clars, label: "victòries dels clars" },
        { value: draws, label: "empats" },
        { value: foscos, label: "victòries dels foscos" },
      ].map(({ value, label }, i) => (
        <b key={label}>
          {i === 1 ? (
            <span className="tie-count">{value}</span>
          ) : (
            <motion.span
              className="kit-print"
              initial={reduced ? false : { rotate: i === 0 ? -4 : 4 }}
              whileInView={{ rotate: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ type: "spring", stiffness: 150, damping: 13 }}
            >
              <Kit dark={i === 2} />
              <span>{value}</span>
            </motion.span>
          )}
          <small>{label}</small>
        </b>
      ))}
    </div>
  );
}
