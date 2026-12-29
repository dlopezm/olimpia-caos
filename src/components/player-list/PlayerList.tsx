import { track } from "../../analytics";
import { useMemo, useState } from "react";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import { TRUESKILL_CONSTANTS } from "../../constants";
import { MatchResultWithId } from "../../match-stats-utils";
import { useData } from "../../stores/DataStore";
import { ClickableMatchResult } from "../../utils/match-result-utils";
import { OUTCOME_LETTER } from "../../utils/team-labels";
import {
  getOutcomeClass,
  getStatHeat,
  STAT_HEAT_INK,
} from "../../utils/stat-colors";
import { useIsDesktop } from "../../utils/use-media-query";
import { Player } from "../../data/players";
import "./PlayerList.css";

/** Sort options offered by the mobile list. */
type SortKey = "enhancedAverage" | "mu" | "winRate" | "totalMatches";

const SORT_OPTIONS: Array<{ key: SortKey; label: string; long: string }> = [
  { key: "enhancedAverage", label: "Mitjana+TS", long: "Mitjana + TS" },
  { key: "mu", label: "TrueSkill", long: "TrueSkill" },
  { key: "winRate", label: "% Vict.", long: "% de victòries" },
  { key: "totalMatches", label: "Partits", long: "partits jugats" },
];

type ListedPlayer = Player & { totalMatches: number };

const renderStatCell = (value: number, decimals = 2) => (
  <div
    className="stat-cell heat"
    style={{ backgroundColor: getStatHeat(value), color: STAT_HEAT_INK }}
  >
    {value.toFixed(decimals)}
  </div>
);

const formatSortValue = (player: ListedPlayer, key: SortKey): string => {
  if (key === "mu") {
    return (player.mu ?? TRUESKILL_CONSTANTS.DEFAULT_MU).toFixed(1);
  }
  if (key === "winRate") return `${(player.winRate ?? 0).toFixed(0)}%`;
  if (key === "totalMatches") return String(player.totalMatches);
  return (player.enhancedAverage ?? 0).toFixed(2);
};

export const PlayerList = () => {
  const { getNonGuestPlayers, loading, error } = useData();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const [sortKey, setSortKey] = useState<SortKey>("enhancedAverage");

  const rawPlayers = getNonGuestPlayers();

  // Add totalMatches field to players for sorting
  const players: ListedPlayer[] = useMemo(
    () =>
      rawPlayers.map((player) => ({
        ...player,
        totalMatches: player.matchStats?.totalMatches || 0,
      })),
    [rawPlayers],
  );

  const sortedPlayers = useMemo(() => {
    const value = (player: ListedPlayer): number => {
      if (sortKey === "mu") {
        return player.mu ?? TRUESKILL_CONSTANTS.DEFAULT_MU;
      }
      if (sortKey === "winRate") return player.winRate ?? 0;
      if (sortKey === "totalMatches") return player.totalMatches;
      return player.enhancedAverage ?? 0;
    };
    return [...players].sort((a, b) => value(b) - value(a));
  }, [players, sortKey]);

  if (loading) {
    return <div className="oc-state">Carregant dades...</div>;
  }

  if (error) {
    return <div className="oc-state error">Error: {error}</div>;
  }

  const handlePlayerClick = (playerId: string) => {
    navigate(`/jugador/${playerId}`);
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Nom",
      width: 180,
      renderCell: (params) => (
        <button
          type="button"
          className="player-name-link"
          onClick={() => handlePlayerClick(params.row._id)}
        >
          {params.value}
        </button>
      ),
    },
    {
      field: "attack",
      headerName: "ATK",
      type: "number",
      width: 90,
      renderCell: (params) => renderStatCell(params.value),
    },
    {
      field: "defense",
      headerName: "DEF",
      type: "number",
      width: 90,
      renderCell: (params) => renderStatCell(params.value),
    },
    {
      field: "physical",
      headerName: "FIS",
      type: "number",
      width: 90,
      renderCell: (params) => renderStatCell(params.value),
    },
    {
      field: "vision",
      headerName: "VIS",
      type: "number",
      width: 90,
      renderCell: (params) => renderStatCell(params.value),
    },
    {
      field: "technique",
      headerName: "TEC",
      type: "number",
      width: 90,
      renderCell: (params) => renderStatCell(params.value),
    },
    {
      field: "average",
      headerName: "Mitjana",
      type: "number",
      width: 110,
      renderCell: (params) => renderStatCell(params.value),
    },
    {
      field: "mu",
      headerName: "TrueSkill",
      type: "number",
      width: 110,
      renderCell: (params) =>
        renderStatCell(params.value || TRUESKILL_CONSTANTS.DEFAULT_MU, 1),
    },
    {
      field: "enhancedAverage",
      headerName: "Mitjana + TS",
      type: "number",
      width: 130,
      renderCell: (params) => renderStatCell(params.value, 2),
    },
    {
      field: "winRate",
      headerName: "% victòries",
      type: "number",
      width: 110,
      renderCell: (params) => (
        <div className="stat-cell">{params.value.toFixed(1)}%</div>
      ),
    },
    {
      field: "totalMatches",
      headerName: "Partits",
      type: "number",
      width: 90,
      sortable: true,
      renderCell: (params) => (
        <div className="stat-cell strong">{params.value}</div>
      ),
    },
    {
      field: "last5Results",
      headerName: "5 últims",
      width: 130,
      sortable: false,
      renderCell: (params) => {
        const stats = params.row.matchStats;
        if (!stats) {
          return <div className="stat-cell">-</div>;
        }

        const last5Results = stats.allResults?.slice(-5) || [];

        return (
          <div className="stat-cell form-cell">
            {last5Results.map(
              (resultWithId: MatchResultWithId, index: number) => (
                <ClickableMatchResult
                  key={index}
                  result={resultWithId.result}
                  matchId={resultWithId.MatchId}
                  navigate={navigate}
                  size="small"
                />
              ),
            )}
          </div>
        );
      },
    },
    {
      field: "currentStreak",
      headerName: "Ratxa",
      width: 90,
      sortComparator: (v1, v2) => {
        // Handle empty/zero values
        if (v1 === "0" || v1 === "-") return 1;
        if (v2 === "0" || v2 === "-") return -1;

        // Parse streak values (e.g., "9W", "5D", "1L")
        const parseStreak = (streak: string) => {
          const match = streak.match(/^(\d+)([WDL])$/);
          if (!match) return { count: 0, type: "L" as const };
          const count = parseInt(match[1]);
          const type = match[2] as "W" | "D" | "L";
          return { count, type };
        };

        const s1 = parseStreak(v1);
        const s2 = parseStreak(v2);

        // Sort by type first (W > D > L)
        const typeOrder: Record<"W" | "D" | "L", number> = { W: 1, D: 2, L: 3 };
        const typeDiff = typeOrder[s1.type] - typeOrder[s2.type];

        if (typeDiff !== 0) return typeDiff;

        // For wins and draws: higher count first
        // For losses: lower count first (fewer losses is better)
        if (s1.type === "L") {
          return s1.count - s2.count; // Lower losses first
        } else {
          return s2.count - s1.count; // Higher wins/draws first
        }
      },
      renderCell: (params) => {
        if (params.value === "0") {
          return <div className="stat-cell">-</div>;
        }

        const match = params.value.match(/^(\d+)([WDL])$/);
        const tone = match
          ? match[2] === "W"
            ? "win"
            : match[2] === "D"
              ? "draw"
              : "loss"
          : "muted";

        return <div className={`stat-cell streak ${tone}`}>{params.value}</div>;
      },
    },
  ];

  const activeSort =
    SORT_OPTIONS.find((option) => option.key === sortKey) ?? SORT_OPTIONS[0];

  return (
    <div className="page wide player-list-page">
      <header className="page-header">
        <h1>
          Jugadors
          <span className="subtitle">
            {players.length} · ordenat per {activeSort.long}
          </span>
        </h1>
      </header>

      {isDesktop ? (
        <div className="player-grid-wrap">
          <DataGrid
            onSortModelChange={(model) =>
              track("table_sorted", {
                table: "players",
                field: model[0]?.field ?? "none",
                direction: model[0]?.sort ?? "none",
              })
            }
            rows={players}
            columns={columns}
            getRowId={(row) => row._id}
            initialState={{
              sorting: {
                sortModel: [{ field: "enhancedAverage", sort: "desc" }],
              },
            }}
            disableColumnFilter
            disableDensitySelector
            disableRowSelectionOnClick
            autoHeight={false}
          />
        </div>
      ) : (
        <>
          <div className="oc-segmented" role="tablist" aria-label="Ordena per">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                role="tab"
                className="oc-seg"
                aria-selected={sortKey === option.key}
                onClick={() => {
                  if (option.key !== sortKey)
                    track("table_sorted", {
                      table: "players",
                      field: option.key,
                      direction: "desc",
                    });
                  setSortKey(option.key);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>

          <ol className="rank-list">
            {sortedPlayers.map((player, index) => {
              const last5 = player.matchStats?.allResults?.slice(-5) ?? [];
              return (
                <li key={player._id}>
                  <button
                    type="button"
                    className={`rank-row ${index < 3 ? "top" : ""}`.trim()}
                    onClick={() => handlePlayerClick(player._id)}
                  >
                    <span className="rank-n">{index + 1}</span>

                    <span className="rank-main">
                      <span className="rank-name">{player.name}</span>
                      <span className="rank-sub">
                        <span>
                          {(player.mu ?? TRUESKILL_CONSTANTS.DEFAULT_MU).toFixed(
                            1,
                          )}{" "}
                          TS · {player.totalMatches} partits
                        </span>
                        {last5.length > 0 && (
                          <span className="rank-form" aria-hidden="true">
                            {last5.map((entry, i) => (
                              <span
                                key={i}
                                className={`oc-pip small ${getOutcomeClass(
                                  entry.result,
                                )}`}
                              >
                                {OUTCOME_LETTER[entry.result]}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    </span>

                    <span className="rank-score">
                      {formatSortValue(player, sortKey)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
};
