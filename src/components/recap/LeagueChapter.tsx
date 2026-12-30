import { track } from "../../analytics";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Scene } from "./Scene";
import type { Standing } from "./seasonStats";

export function LeagueChapter({
  table,
  year,
  eligibleIds,
  selectPlayer,
}: {
  table: Standing[];
  year: string;
  eligibleIds: Set<string>;
  selectPlayer: (id: string) => void;
}) {
  const [expandedTable, setExpandedTable] = useState(false);
  const cutoffPoints = table[4]?.points ?? 0;
  return (
    <Scene className="league-spread">
      <div className="rec-cap" id="lliga-individual">
        Classificació per punts
      </div>
      <h2>Campió olímpiac</h2>
      <p>En Pau, amb 78 punts: 25 victòries i 3 empats.</p>
      <ul className="league-scoring" aria-label="Punts per resultat">
        <li>
          Victòria <b>3</b>
        </li>
        <li>
          Empat <b>1</b>
        </li>
        <li>
          Derrota <b>0</b>
        </li>
      </ul>
      <div className="rec-league-scroll">
        <table
          className="rec-league"
          aria-label={"Classificació individual del " + year}
        >
          <thead>
            <tr>
              {[
                ["#", "Posició"],
                ["Jugador", "Jugador"],
                ["PJ", "Partits jugats"],
                ["V", "Victòries"],
                ["E", "Empats"],
                ["D", "Derrotes"],
                ["Pts", "Punts"],
                ["Pts/PJ", "Punts per partit"],
              ].map(([label, title]) => (
                <th key={label} scope="col" aria-label={title} title={title}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table
              .filter((p) => expandedTable || p.points >= cutoffPoints)
              .map((p) => (
                <tr key={p.id}>
                  <td>
                    {table.findIndex((row) => row.points === p.points) + 1}
                  </td>
                  <th scope="row">
                    {eligibleIds.has(p.id) ? (
                      <button onClick={() => selectPlayer(p.id)}>
                        {p.name}
                      </button>
                    ) : (
                      <Link
                        to={"/jugador/" + p.id}
                        aria-label={"Fitxa individual · " + p.name}
                      >
                        {p.name}
                      </Link>
                    )}
                  </th>
                  <td>{p.played}</td>
                  <td>{p.wins}</td>
                  <td>{p.draws}</td>
                  <td>{p.played - p.wins - p.draws}</td>
                  <td>
                    <strong>{p.points}</strong>
                  </td>
                  <td>
                    {(p.points / p.played).toLocaleString("ca", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {table.some((p) => p.points < cutoffPoints) && (
        <button
          className="rec-league-toggle"
          type="button"
          aria-expanded={expandedTable}
          onClick={() => {
            track("recap_interaction", { action: "standings_toggled" });
            setExpandedTable(!expandedTable);
          }}
        >
          {expandedTable
            ? "Mostra els primers llocs"
            : "Veure la classificació completa (" + table.length + ")"}
        </button>
      )}
    </Scene>
  );
}
