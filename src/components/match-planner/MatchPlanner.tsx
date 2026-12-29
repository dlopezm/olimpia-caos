import { track } from "../../analytics";
import { useState, useEffect, useMemo } from "react";
import { Player } from "../../data/players";
import {
  generateTeams,
  generateAllTeamCombinations,
  sortTeamsAndUpdateDifference,
} from "../../generate-teams";
import { TeamView } from "./TeamView";
import { TeamComparison } from "../shared/TeamComparison";
import { BalanceMeter } from "../shared/BalanceMeter";
import "./MatchPlanner.css";
import { ShareButton } from "./ShareButton";
import { calculateEnhancedAverage } from "../../trueskill-utils";
import {
  formatTeamDistributionForSharing,
  calculateTeamEnhancedAverage,
} from "../../utils/team-utils";
import { useData } from "../../stores/DataStore";
import { PastePlayersModal } from "./PastePlayersModal";
import { AllCombinationsTable } from "./AllCombinationsTable";
import { MatchTrivia } from "./MatchTrivia";

function getParamIds(param: string | null): string[] {
  return (
    param
      ?.split(",")
      .map((id) => id.trim().toLowerCase())
      .filter(Boolean) || []
  );
}

const MIN_PLAYERS_TO_GENERATE = 2;
const MIN_PLAYERS_TO_ANALYZE = 4;
const MAX_PLAYERS_TO_ANALYZE = 12;

export const MatchPlanner = () => {
  const { players, loading, error } = useData();
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([]);
  const [shareMessage, setShareMessage] = useState<string>("");
  const [teams, setTeams] = useState<{
    team1: Player[];
    team2: Player[];
    difference: number;
  } | null>(null);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [showAllCombinations, setShowAllCombinations] = useState(false);
  const [allCombinations, setAllCombinations] = useState<
    Array<{
      team1: Player[];
      team2: Player[];
      trueSkillDiff: number;
      enhancedAvgDiff: number;
      avgDiff: number;
    }>
  >([]);

  const nonGuestPlayers = useMemo(
    () => players.filter((player) => !player.isGuest),
    [players],
  );

  // Update the URL when teams change
  useEffect(() => {
    if (!teams) return;

    const shortId = (player: Player) => player._id.slice(0, 5);
    const lightIds = teams.team1.map(shortId);
    const darkIds = teams.team2.map(shortId);

    const params = new URLSearchParams();
    if (lightIds.length > 0) params.set("light", lightIds.join(","));
    if (darkIds.length > 0) params.set("dark", darkIds.join(","));

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, "", newUrl);
  }, [teams]);

  // Load teams from URL when data is available
  useEffect(() => {
    if (players.length === 0) return;

    // Get params from URL
    const url = new URL(window.location.href);
    const lightIds = getParamIds(url.searchParams.get("light"));
    const darkIds = getParamIds(url.searchParams.get("dark"));

    // Match IDs using the first 5 characters
    const matchByPrefix = (prefixes: string[]) =>
      players.filter((player) =>
        prefixes.some((prefix) => player._id.startsWith(prefix)),
      );

    const lightTeam = matchByPrefix(lightIds);
    const darkTeam = matchByPrefix(darkIds);
    const allSelected = [...lightTeam, ...darkTeam];

    if (allSelected.length > 0) {
      track("lineup_loaded_from_url", { player_count: allSelected.length });
      setSelectedPlayers(allSelected);
      setTeams(
        sortTeamsAndUpdateDifference(
          lightTeam,
          darkTeam,
          calculateEnhancedAverage,
        ),
      );
    }
  }, [players]);

  useEffect(() => {
    if (!teams) return;

    const output = formatTeamDistributionForSharing(teams.team1, teams.team2);
    setShareMessage(output);
  }, [teams]);

  const handlePlayerSelect = (player: Player) => {
    const selected = !selectedPlayers.includes(player);
    track("roster_selection_changed", {
      selected,
      player_count: selectedPlayers.length + (selected ? 1 : -1),
    });
    setSelectedPlayers((prev) =>
      prev.includes(player)
        ? prev.filter((p) => p !== player)
        : [...prev, player],
    );
  };

  const onGenerateTeams = () => {
    const teams = generateTeams(selectedPlayers, calculateEnhancedAverage);
    setTeams(teams);
    track("teams_generated", {
      player_count: selectedPlayers.length,
      source: "manual",
    });
  };

  const onAnalyzeAllCombinations = () => {
    const combinations = generateAllTeamCombinations(
      selectedPlayers,
      calculateEnhancedAverage,
    );
    track("combinations_analyzed", {
      player_count: selectedPlayers.length,
      combination_count: combinations.length,
    });
    setAllCombinations(combinations);
    setShowAllCombinations(true);
  };

  const handlePlayersMatched = (matchedPlayers: Player[]) => {
    // Add matched players to selection
    if (matchedPlayers.length > 0) {
      setSelectedPlayers(matchedPlayers);

      // Auto-generate teams if we have enough players (2 or more)
      if (matchedPlayers.length >= MIN_PLAYERS_TO_GENERATE) {
        setTimeout(() => {
          const teams = generateTeams(matchedPlayers, calculateEnhancedAverage);
          setTeams(teams);
          track("teams_generated", {
            player_count: matchedPlayers.length,
            source: "paste",
          });
        }, 100); // Small delay to ensure state updates
      }
    }
  };

  const onClickPlayer = (player: Player) => {
    if (!teams) return;
    const playerIndex = teams.team1.indexOf(player);
    const playerIndex2 = teams.team2.indexOf(player);
    if (playerIndex !== -1 || playerIndex2 !== -1) {
      track("team_player_moved", {
        destination: playerIndex !== -1 ? "dark" : "light",
      });
    }
    if (playerIndex !== -1) {
      setTeams((prev) => {
        if (!prev) return null;
        const newTeam1 = [...prev.team1];
        newTeam1.splice(playerIndex, 1);
        const newTeam2 = [...prev.team2, player];
        return sortTeamsAndUpdateDifference(
          newTeam1,
          newTeam2,
          calculateEnhancedAverage,
        );
      });
    }
    if (playerIndex2 !== -1) {
      setTeams((prev) => {
        if (!prev) return null;
        const newTeam2 = [...prev.team2];
        newTeam2.splice(playerIndex2, 1);
        const newTeam1 = [...prev.team1, player];
        return sortTeamsAndUpdateDifference(
          newTeam1,
          newTeam2,
          calculateEnhancedAverage,
        );
      });
    }
  };

  if (loading) {
    return <div className="oc-state">Carregant dades...</div>;
  }

  if (error) {
    return <div className="oc-state error">Error: {error}</div>;
  }

  const selectedCount = selectedPlayers.length;
  const canGenerate = selectedCount >= MIN_PLAYERS_TO_GENERATE;
  const canAnalyze =
    selectedCount >= MIN_PLAYERS_TO_ANALYZE &&
    selectedCount <= MAX_PLAYERS_TO_ANALYZE;

  const analyzeTitle =
    selectedCount < MIN_PLAYERS_TO_ANALYZE
      ? `Mínim ${MIN_PLAYERS_TO_ANALYZE} jugadors`
      : selectedCount > MAX_PLAYERS_TO_ANALYZE
        ? `Màxim ${MAX_PLAYERS_TO_ANALYZE} jugadors (massa combinacions)`
        : "Analitza totes les combinacions possibles";

  return (
    <div className="page match-planner">
      <section className="squad oc-card">
        <div className="squad-head">
          <span className="oc-label">Convocatòria</span>
          <span className="squad-count">
            {selectedCount} / {nonGuestPlayers.length}
          </span>
        </div>

        <div className="squad-chips">
          {nonGuestPlayers.map((player) => {
            const isSelected = selectedPlayers.includes(player);
            return (
              <button
                key={player._id}
                type="button"
                className="squad-chip"
                aria-pressed={isSelected}
                onClick={() => handlePlayerSelect(player)}
              >
                <span className="tick" aria-hidden="true">
                  ✓
                </span>
                {player.name}
              </button>
            );
          })}
        </div>
      </section>

      <div className="planner-actions">
        <button
          onClick={() => {
            track("roster_paste_opened");
            setShowPasteModal(true);
          }}
          className="oc-btn ghost icon"
          title="Enganxa la llista de jugadors"
          aria-label="Enganxa la llista de jugadors"
        >
          📋
        </button>
        <button
          onClick={onGenerateTeams}
          className="oc-btn generate"
          disabled={!canGenerate}
        >
          Genera equips
        </button>
        <button
          onClick={onAnalyzeAllCombinations}
          className="oc-btn ghost icon"
          disabled={!canAnalyze}
          title={analyzeTitle}
          aria-label={analyzeTitle}
        >
          📊
        </button>
      </div>

      {teams && (
        <>
          <BalanceMeter
            difference={teams.difference}
            lightValue={calculateTeamEnhancedAverage(teams.team1)}
            darkValue={calculateTeamEnhancedAverage(teams.team2)}
          />

          <div className="teams-container">
            <TeamView
              players={teams.team1}
              teamColor="light"
              onClickPlayer={onClickPlayer}
            />
            <TeamView
              players={teams.team2}
              teamColor="dark"
              onClickPlayer={onClickPlayer}
            />
          </div>

          <p className="planner-hint">Toca un jugador per canviar-lo d'equip</p>

          <TeamComparison team1={teams.team1} team2={teams.team2} />

          <MatchTrivia team1={teams.team1} team2={teams.team2} />

          <ShareButton text={shareMessage} />
        </>
      )}

      <PastePlayersModal
        isOpen={showPasteModal}
        onClose={() => setShowPasteModal(false)}
        players={nonGuestPlayers}
        onPlayersMatched={handlePlayersMatched}
      />

      {showAllCombinations && (
        <AllCombinationsTable
          combinations={allCombinations}
          onClose={() => setShowAllCombinations(false)}
        />
      )}
    </div>
  );
};
