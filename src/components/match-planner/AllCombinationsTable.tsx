import { track } from "../../analytics";
import { useMemo, useState } from "react";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { FaClipboardCheck, FaRegClipboard } from "react-icons/fa6";
import { Player } from "../../data/players";
import {
  formatTeamNames,
  formatTeamDistributionForSharing,
  calculateTeamEnhancedAverage,
  calculateTeamTrueSkillAverage,
} from "../../utils/team-utils";
import { getBalanceTone } from "../../utils/stat-colors";
import { useIsDesktop } from "../../utils/use-media-query";
import { TEAM_LABEL } from "../../utils/team-labels";
import "./AllCombinationsTable.css";

interface TeamCombination {
  team1: Player[];
  team2: Player[];
  trueSkillDiff: number;
  enhancedAvgDiff: number;
  avgDiff: number;
}

interface AllCombinationsTableProps {
  combinations: TeamCombination[];
  onClose: () => void;
}

export const AllCombinationsTable = ({
  combinations,
  onClose,
}: AllCombinationsTableProps) => {
  const [selectedCombinations, setSelectedCombinations] = useState<Set<number>>(
    new Set(),
  );
  const [copied, setCopied] = useState(false);
  const isDesktop = useIsDesktop();

  // Calculates how many players switched teams between combinations
  const calculateTeamChanges = (
    combo1: TeamCombination,
    combo2: TeamCombination,
  ): number => {
    const combo1Team1Ids = new Set(combo1.team1.map((p) => p._id));
    const combo1Team2Ids = new Set(combo1.team2.map((p) => p._id));
    const combo2Team1Ids = new Set(combo2.team1.map((p) => p._id));
    const combo2Team2Ids = new Set(combo2.team2.map((p) => p._id));

    let changedPlayers = 0;

    for (const playerId of combo1Team1Ids) {
      if (combo2Team2Ids.has(playerId)) {
        changedPlayers++;
      }
    }

    for (const playerId of combo1Team2Ids) {
      if (combo2Team1Ids.has(playerId)) {
        changedPlayers++;
      }
    }

    return changedPlayers;
  };

  const handleCheckboxChange = (index: number, checked: boolean) => {
    const newSelected = new Set(selectedCombinations);
    if (checked) {
      newSelected.add(index);
    } else {
      newSelected.delete(index);
    }
    track("combination_selection_changed", {
      selected: checked,
      selected_count: newSelected.size,
    });
    setSelectedCombinations(newSelected);
  };

  const formatSelectedCombinations = (): string => {
    if (selectedCombinations.size === 0) return "";

    const selectedCombos = Array.from(selectedCombinations)
      .map((index) => combinations[index])
      .map((combination, idx) => {
        // Generate URL for this specific team combination
        const shortId = (player: Player) => player._id.slice(0, 5);
        const lightIds = combination.team1.map(shortId);
        const darkIds = combination.team2.map(shortId);

        const params = new URLSearchParams();
        if (lightIds.length > 0) params.set("light", lightIds.join(","));
        if (darkIds.length > 0) params.set("dark", darkIds.join(","));

        const combinationUrl = `${window.location.origin}/olimpia-caos?${params.toString()}`;

        return [
          `*${String.fromCharCode(65 + idx)}*`,
          formatTeamDistributionForSharing(
            combination.team1,
            combination.team2,
          ),
          combinationUrl,
          "",
        ].join("\n");
      });

    return selectedCombos.join("\n");
  };

  const handleCopySelected = async () => {
    const textToCopy = formatSelectedCombinations();
    if (textToCopy) {
      try {
        await navigator.clipboard.writeText(textToCopy);
      } catch {
        track("share_result", {
          content: "combinations",
          method: "clipboard",
          outcome: "failed",
        });
        return;
      }
      track("share_result", {
        content: "combinations",
        method: "clipboard",
        outcome: "completed",
      });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const rows = useMemo(() => {
    // Only show combinations with >2 team changes from ALL selected combinations
    const shouldShow = (
      combination: TeamCombination,
      index: number,
    ): boolean => {
      if (selectedCombinations.size === 0) return true;
      if (selectedCombinations.has(index)) return true;

      for (const selectedIndex of selectedCombinations) {
        const selectedCombo = combinations[selectedIndex];
        const teamChanges = calculateTeamChanges(combination, selectedCombo);

        if (teamChanges <= 2) {
          return false;
        }
      }
      return true;
    };

    const allTransformedRows = combinations.map((combination, index) => ({
      id: index,
      team1Names: formatTeamNames(combination.team1),
      team2Names: formatTeamNames(combination.team2),
      trueSkillDiff: Math.abs(combination.trueSkillDiff),
      enhancedAvgDiff: Math.abs(combination.enhancedAvgDiff),
      team1TrueSkill: calculateTeamTrueSkillAverage(combination.team1),
      team2TrueSkill: calculateTeamTrueSkillAverage(combination.team2),
      team1EnhancedAvg: calculateTeamEnhancedAverage(combination.team1),
      team2EnhancedAvg: calculateTeamEnhancedAverage(combination.team2),
      _combination: combination,
    }));

    return allTransformedRows.filter((_, index) =>
      shouldShow(combinations[index], index),
    );
  }, [combinations, selectedCombinations]);

  const columns: GridColDef[] = [
    {
      field: "selected",
      headerName: "",
      width: 56,
      sortable: false,
      renderCell: (params) => (
        <input
          type="checkbox"
          className="combination-checkbox"
          checked={selectedCombinations.has(params.row.id)}
          aria-label={`Selecciona la combinació ${params.row.id + 1}`}
          onChange={(e) =>
            handleCheckboxChange(params.row.id, e.target.checked)
          }
        />
      ),
    },
    {
      field: "team1Names",
      headerName: TEAM_LABEL.light,
      width: 420,
      sortable: false,
    },
    {
      field: "team2Names",
      headerName: TEAM_LABEL.dark,
      width: 420,
      sortable: false,
    },
    {
      field: "team1TrueSkill",
      headerName: `TS ${TEAM_LABEL.light}`,
      width: 120,
      type: "number",
      valueFormatter: (value) => Number(value).toFixed(2),
      cellClassName: (params) => {
        return params.row.team1TrueSkill > params.row.team2TrueSkill
          ? "advantage-cell"
          : "disadvantage-cell";
      },
    },
    {
      field: "team2TrueSkill",
      headerName: `TS ${TEAM_LABEL.dark}`,
      width: 120,
      type: "number",
      valueFormatter: (value) => Number(value).toFixed(2),
      cellClassName: (params) => {
        return params.row.team2TrueSkill > params.row.team1TrueSkill
          ? "advantage-cell"
          : "disadvantage-cell";
      },
    },
    {
      field: "trueSkillDiff",
      headerName: "Diff TS",
      width: 120,
      type: "number",
      renderCell: (params) => (
        <div className={`diff-cell ${getBalanceTone(params.value, 1.75)}`}>
          {Number(params.value).toFixed(2)}
        </div>
      ),
    },
    {
      field: "team1EnhancedAvg",
      headerName: `Mitjana ${TEAM_LABEL.light}`,
      width: 140,
      type: "number",
      valueFormatter: (value) => Number(value).toFixed(2),
      cellClassName: (params) => {
        return params.row.team1EnhancedAvg > params.row.team2EnhancedAvg
          ? "advantage-cell"
          : "disadvantage-cell";
      },
    },
    {
      field: "team2EnhancedAvg",
      headerName: `Mitjana ${TEAM_LABEL.dark}`,
      width: 140,
      type: "number",
      valueFormatter: (value) => Number(value).toFixed(2),
      cellClassName: (params) => {
        return params.row.team2EnhancedAvg > params.row.team1EnhancedAvg
          ? "advantage-cell"
          : "disadvantage-cell";
      },
    },
    {
      field: "enhancedAvgDiff",
      headerName: "Diff Mitja",
      width: 140,
      type: "number",
      renderCell: (params) => (
        <div className={`diff-cell ${getBalanceTone(params.value, 0.2)}`}>
          {Number(params.value).toFixed(2)}
        </div>
      ),
    },
  ];

  return (
    <div className="combinations-fullscreen" role="dialog" aria-modal="true">
      <header className="combinations-header">
        <div className="combinations-heading">
          <h2>Combinacions possibles</h2>
          <p className="combinations-sub">
            {rows.length} de {combinations.length}
            {selectedCombinations.size > 0 &&
              ` · ${selectedCombinations.size} seleccionades · només amb >2 canvis`}
          </p>
        </div>

        <div className="combinations-actions">
          {selectedCombinations.size > 0 && (
            <button
              type="button"
              onClick={handleCopySelected}
              className="oc-btn copy-action"
              title="Copia les combinacions seleccionades"
            >
              {copied ? (
                <>
                  <FaClipboardCheck aria-hidden="true" /> Copiat
                </>
              ) : (
                <>
                  <FaRegClipboard aria-hidden="true" /> Copia
                </>
              )}
            </button>
          )}
          <button
            type="button"
            className="oc-btn ghost icon"
            onClick={onClose}
            aria-label="Tanca"
            title="Tanca"
          >
            ✕
          </button>
        </div>
      </header>

      {isDesktop ? (
        <div className="combinations-grid-wrap">
          <DataGrid
            onSortModelChange={(model) =>
              track("table_sorted", {
                table: "combinations",
                field: model[0]?.field ?? "none",
                direction: model[0]?.sort ?? "none",
              })
            }
            rows={rows}
            columns={columns}
            initialState={{
              sorting: {
                sortModel: [{ field: "enhancedAvgDiff", sort: "asc" }],
              },
            }}
            disableColumnFilter
            disableDensitySelector
            disableRowSelectionOnClick
            autoHeight={false}
          />
        </div>
      ) : (
        <ul className="combination-list">
          {rows.map((row) => {
            const isSelected = selectedCombinations.has(row.id);
            return (
              <li
                key={row.id}
                className={`combination-card ${isSelected ? "selected" : ""}`.trim()}
              >
                <label className="combination-pick">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) =>
                      handleCheckboxChange(row.id, e.target.checked)
                    }
                  />
                  <span className="combination-diffs">
                    <span className="combination-diff">
                      <span className="oc-label">Diff mitjana</span>
                      <span className="v">
                        {row.enhancedAvgDiff.toFixed(2)}
                      </span>
                    </span>
                    <span className="combination-diff">
                      <span className="oc-label">Diff TS</span>
                      <span className="v">{row.trueSkillDiff.toFixed(2)}</span>
                    </span>
                  </span>
                </label>

                <div className="combination-teams">
                  <div className="combination-team light">
                    <span className="combination-team-head">
                      <span className="oc-swatch light" aria-hidden="true" />
                      {TEAM_LABEL.light}
                      <span className="combination-team-avg">
                        {row.team1EnhancedAvg.toFixed(2)}
                      </span>
                    </span>
                    <span className="combination-names">{row.team1Names}</span>
                  </div>

                  <div className="combination-team dark">
                    <span className="combination-team-head">
                      <span className="oc-swatch dark" aria-hidden="true" />
                      {TEAM_LABEL.dark}
                      <span className="combination-team-avg">
                        {row.team2EnhancedAvg.toFixed(2)}
                      </span>
                    </span>
                    <span className="combination-names">{row.team2Names}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
