import { track } from "../../analytics";
import { useParams, useNavigate } from "react-router-dom";
import { useData } from "../../stores/DataStore";
import { TRUESKILL_CONSTANTS } from "../../constants";
import { PlayerAvatar } from "../shared/PlayerAvatar";
import { calculatePlayerPairStats } from "../../utils/player-pair-stats";
import { ClickableMatchResult } from "../../utils/match-result-utils";
import { useIsDesktop } from "../../utils/use-media-query";
import {
  DataGrid,
  GridColDef,
  GridColumnGroupingModel,
} from "@mui/x-data-grid";
import "./PlayerPage.css";

/** Attribute ratings are on a 1-5 scale. */
const ATTRIBUTE_MAX = 5;

const AttributeBar = ({
  label,
  value,
  max = ATTRIBUTE_MAX,
  decimals = 2,
  tone,
  title,
}: {
  label: string;
  value: number;
  max?: number;
  decimals?: number;
  tone?: string;
  title?: string;
}) => (
  <div className="oc-attr">
    <span className="k" title={title} style={title ? { cursor: "help" } : undefined}>
      {label}
    </span>
    <span className="track">
      <span
        className="bar"
        style={{
          width: `${Math.max(0, Math.min(1, value / max)) * 100}%`,
          ...(tone ? { background: tone } : {}),
        }}
      />
    </span>
    <span className="v">{value.toFixed(decimals)}</span>
  </div>
);

export const PlayerPage = () => {
  const { playerId } = useParams<{ playerId: string }>();
  const { getNonGuestPlayers, matches, loading, error } = useData();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();

  const players = getNonGuestPlayers();
  const player = players.find((p) => p._id === playerId);

  // Helper function to find player by name and navigate to their page
  const handlePlayerClick = (playerName: string) => {
    const targetPlayer = players.find((p) => p.name === playerName);
    if (targetPlayer) {
      navigate(`/jugador/${targetPlayer._id}`);
    }
  };

  if (loading) {
    return <div className="oc-state">Carregant dades...</div>;
  }

  if (error) {
    return <div className="oc-state error">Error: {error}</div>;
  }

  if (!player) {
    return <div className="oc-state error">Jugador no trobat</div>;
  }

  // Calculate player pair statistics
  const pairStats = calculatePlayerPairStats(playerId!, players, matches);

  // Prepare data for the table
  const tableData = pairStats.pairs.map((pair, index) => ({
    id: index,
    playerName: pair.playerName,
    percentTogether:
      pair.totalMatchesTogether > 0
        ? (
            (pair.totalMatchesTogether /
              (pair.totalMatchesTogether + pair.totalMatchesAgainst)) *
            100
          ).toFixed(1)
        : "0.0",
    winsTogether: pair.togetherStats.wins,
    percentWinsTogether: pair.togetherStats.winRate.toFixed(1),
    tiesTogether: pair.togetherStats.draws,
    percentTiesTogether: pair.togetherStats.drawRate.toFixed(1),
    lossesTogether: pair.togetherStats.losses,
    percentLossesTogether: pair.togetherStats.lossRate.toFixed(1),
    percentAgainst:
      pair.totalMatchesAgainst > 0
        ? (
            (pair.totalMatchesAgainst /
              (pair.totalMatchesTogether + pair.totalMatchesAgainst)) *
            100
          ).toFixed(1)
        : "0.0",
    winsAgainst: pair.againstStats.wins,
    percentWinsAgainst: pair.againstStats.winRate.toFixed(1),
    tiesAgainst: pair.againstStats.draws,
    percentTiesAgainst: pair.againstStats.drawRate.toFixed(1),
    lossesAgainst: pair.againstStats.losses,
    percentLossesAgainst: pair.againstStats.lossRate.toFixed(1),
  }));

  const outcomeCol = (
    field: string,
    headerName: string,
    tone: "win" | "draw" | "loss",
    isPercent: boolean,
  ): GridColDef => ({
    field,
    headerName,
    type: "number",
    width: isPercent ? 78 : 62,
    sortable: true,
    renderCell: (params) => (
      <div className={`pair-cell ${tone}${isPercent ? "" : " strong"}`}>
        {params.value}
        {isPercent ? "%" : ""}
      </div>
    ),
  });

  const columns: GridColDef[] = [
    {
      field: "playerName",
      headerName: "Jugador",
      width: 150,
      sortable: true,
      renderCell: (params) => (
        <button
          type="button"
          className="player-name-link"
          onClick={() => handlePlayerClick(params.value)}
        >
          {params.value}
        </button>
      ),
    },
    {
      field: "percentTogether",
      headerName: "%",
      type: "number",
      width: 78,
      sortable: true,
      renderCell: (params) => <div className="pair-cell">{params.value}%</div>,
    },
    outcomeCol("winsTogether", "V", "win", false),
    outcomeCol("percentWinsTogether", "%V", "win", true),
    outcomeCol("tiesTogether", "E", "draw", false),
    outcomeCol("percentTiesTogether", "%E", "draw", true),
    outcomeCol("lossesTogether", "D", "loss", false),
    outcomeCol("percentLossesTogether", "%D", "loss", true),
    {
      field: "percentAgainst",
      headerName: "%",
      type: "number",
      width: 78,
      sortable: true,
      renderCell: (params) => <div className="pair-cell">{params.value}%</div>,
    },
    outcomeCol("winsAgainst", "V", "win", false),
    outcomeCol("percentWinsAgainst", "%V", "win", true),
    outcomeCol("tiesAgainst", "E", "draw", false),
    outcomeCol("percentTiesAgainst", "%E", "draw", true),
    outcomeCol("lossesAgainst", "D", "loss", false),
    outcomeCol("percentLossesAgainst", "%D", "loss", true),
  ];

  const columnGroupingModel: GridColumnGroupingModel = [
    {
      groupId: "together",
      headerName: "Al mateix equip",
      children: [
        { field: "percentTogether" },
        { field: "winsTogether" },
        { field: "percentWinsTogether" },
        { field: "tiesTogether" },
        { field: "percentTiesTogether" },
        { field: "lossesTogether" },
        { field: "percentLossesTogether" },
      ],
    },
    {
      groupId: "against",
      headerName: "En equips contraris",
      children: [
        { field: "percentAgainst" },
        { field: "winsAgainst" },
        { field: "percentWinsAgainst" },
        { field: "tiesAgainst" },
        { field: "percentTiesAgainst" },
        { field: "lossesAgainst" },
        { field: "percentLossesAgainst" },
      ],
    },
  ];

  const mu = player.mu ?? TRUESKILL_CONSTANTS.DEFAULT_MU;
  const sigma = player.sigma ?? TRUESKILL_CONSTANTS.DEFAULT_SIGMA;
  const conservative =
    player.conservativeRating ??
    mu - 3 * TRUESKILL_CONSTANTS.DEFAULT_SIGMA;

  // Best and worst team-mates, by win rate when playing together.
  const rankedMates = [...pairStats.pairs]
    .filter((pair) => pair.totalMatchesTogether >= 3)
    .sort((a, b) => b.togetherStats.winRate - a.togetherStats.winRate);
  const topMates = rankedMates.slice(0, 5);

  return (
    <div className="page wide player-page">
      <header className="page-header">
        <button
          type="button"
          className="oc-btn ghost icon"
          onClick={() => navigate(-1)}
          aria-label="Tornar"
          title="Tornar"
        >
          ←
        </button>
        <h1>
          {player.name}
          {player.matchStats && (
            <span className="subtitle">
              {player.matchStats.totalMatches} partits
              {player.currentStreak && player.currentStreak !== "0"
                ? ` · ratxa ${player.currentStreak}`
                : ""}
            </span>
          )}
        </h1>
      </header>

      <section className="profile-hero oc-card">
        <PlayerAvatar
          player={player}
          size={100}
          className="profile-avatar"
        />
        <div className="profile-headline">
          <div className="profile-score">
            <span className="v">{(player.enhancedAverage || 0).toFixed(2)}</span>
            <span className="oc-label">Mitjana + TS</span>
          </div>
          {player.matchStats?.allResults &&
            player.matchStats.allResults.length > 0 && (
              <div className="profile-form">
                {player.matchStats.allResults.slice(-5).map((entry, index) => (
                  <ClickableMatchResult
                    key={index}
                    result={entry.result}
                    matchId={entry.MatchId}
                    navigate={navigate}
                    size="small"
                  />
                ))}
              </div>
            )}
        </div>
      </section>

      {player.matchStats && (
        <section className="kpis">
          <div className="kpi win">
            <span className="v">{player.matchStats.wins}</span>
            <span className="k">Victòries</span>
          </div>
          <div className="kpi draw">
            <span className="v">{player.matchStats.draws}</span>
            <span className="k">Empats</span>
          </div>
          <div className="kpi loss">
            <span className="v">{player.matchStats.losses}</span>
            <span className="k">Derrotes</span>
          </div>
          <div className="kpi">
            <span className="v">
              {player.matchStats.winRate.toFixed(0)}
              <small>%</small>
            </span>
            <span className="k">Victòries</span>
          </div>
        </section>
      )}

      <div className="profile-columns">
        <section className="panel oc-card">
          <h2 className="panel-title">Atributs</h2>
          <div className="oc-attrs">
            <AttributeBar label="ATK" value={player.attack} />
            <AttributeBar label="DEF" value={player.defense} />
            <AttributeBar label="FIS" value={player.physical} />
            <AttributeBar label="VIS" value={player.vision} />
            <AttributeBar label="TEC" value={player.technique} />
            <AttributeBar label="Mitjana" value={player.average} />
            <AttributeBar
              label="Mit.+TS"
              value={player.enhancedAverage || 0}
              title="Mitjana tradicional amb bonus/penalització de TrueSkill"
            />
          </div>
        </section>

        <section className="panel oc-card">
          <h2 className="panel-title">TrueSkill</h2>
          <div className="oc-attrs">
            <AttributeBar
              label="μ"
              value={mu}
              max={40}
              decimals={1}
              title="Estimació més probable de l'habilitat del jugador. Sol estar entre 15 i 40"
            />
            <AttributeBar
              label="σ"
              value={sigma}
              max={9}
              tone="var(--ink-3)"
              title="Incertesa sobre l'habilitat. Tendeix a la baixa com més partits juga. Típicament entre 1 i 9"
            />
            <AttributeBar
              label="Cons."
              value={conservative}
              max={40}
              decimals={1}
              tone="var(--turf-bright)"
              title="La mínima habilitat que el sistema està 99% segur que té aquest jugador (TS - 3σ)"
            />
          </div>
          <p className="panel-note">
            {sigma <= 3
              ? "σ baixa: el sistema ja té molta confiança en aquesta valoració."
              : "σ alta: falten partits per afinar aquesta valoració."}
          </p>
        </section>

        {topMates.length > 0 && (
          <section className="panel oc-card">
            <h2 className="panel-title">Amb qui guanya més</h2>
            <div className="oc-attrs">
              {topMates.map((pair) => (
                <AttributeBar
                  key={pair.playerName}
                  label={pair.playerName}
                  value={pair.togetherStats.winRate}
                  max={100}
                  decimals={0}
                  tone={
                    pair.togetherStats.winRate >= 50
                      ? "var(--win)"
                      : "var(--loss)"
                  }
                  title={`${pair.totalMatchesTogether} partits junts`}
                />
              ))}
            </div>
            <p className="panel-note">
              Percentatge de victòries jugant al mateix equip (mínim 3 partits).
            </p>
          </section>
        )}
      </div>

      {player.matchStats?.allResults &&
        player.matchStats.allResults.length > 0 && (
          <section className="panel oc-card">
            <h2 className="panel-title">
              Historial complet
              <span className="panel-count">
                {player.matchStats.allResults.length} partits
              </span>
            </h2>
            <div className="results-list">
              {player.matchStats.allResults.map((resultWithId, index) => (
                <ClickableMatchResult
                  key={index}
                  result={resultWithId.result}
                  matchId={resultWithId.MatchId}
                  navigate={navigate}
                  size="medium"
                />
              ))}
            </div>
          </section>
        )}

      {pairStats.pairs.length > 0 && isDesktop && (
        <section className="panel oc-card">
          <h2 className="panel-title">Estadístiques amb altres jugadors</h2>
          <div className="pair-stats-table">
            <DataGrid
              onSortModelChange={(model) =>
                track("table_sorted", {
                  table: "pairs",
                  field: model[0]?.field ?? "none",
                  direction: model[0]?.sort ?? "none",
                })
              }
              rows={tableData}
              columns={columns}
              columnGroupingModel={columnGroupingModel}
              getRowId={(row) => row.id}
              initialState={{
                sorting: {
                  sortModel: [{ field: "playerName", sort: "asc" }],
                },
              }}
              disableColumnFilter
              disableDensitySelector
              disableRowSelectionOnClick
              autoHeight={true}
            />
          </div>
        </section>
      )}

      {pairStats.pairs.length > 0 && !isDesktop && (
        <section className="panel oc-card">
          <h2 className="panel-title">Amb altres jugadors</h2>
          <ul className="pair-list">
            {pairStats.pairs.map((pair) => (
              <li key={pair.playerName} className="pair-item">
                <button
                  type="button"
                  className="pair-name"
                  onClick={() => handlePlayerClick(pair.playerName)}
                >
                  {pair.playerName}
                </button>
                <div className="pair-splits">
                  <div className="pair-split">
                    <span className="oc-label">Junts</span>
                    <span className="pair-record">
                      <span className="win">{pair.togetherStats.wins}</span>
                      <span className="draw">{pair.togetherStats.draws}</span>
                      <span className="loss">{pair.togetherStats.losses}</span>
                      <span className="pair-rate">
                        {pair.togetherStats.winRate.toFixed(0)}%
                      </span>
                    </span>
                  </div>
                  <div className="pair-split">
                    <span className="oc-label">Contra</span>
                    <span className="pair-record">
                      <span className="win">{pair.againstStats.wins}</span>
                      <span className="draw">{pair.againstStats.draws}</span>
                      <span className="loss">{pair.againstStats.losses}</span>
                      <span className="pair-rate">
                        {pair.againstStats.winRate.toFixed(0)}%
                      </span>
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="panel-note">
            Victòries · empats · derrotes, i el percentatge de victòries.
          </p>
        </section>
      )}
    </div>
  );
};
