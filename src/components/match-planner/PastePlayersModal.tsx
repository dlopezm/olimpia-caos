import { track } from "../../analytics";
import { useState } from "react";
import { Player } from "../../data/players";
import {
  parsePlayerList,
  matchPlayersByName,
  logMatchingResults,
} from "../../utils/player-matching";
import "./MatchPlanner.css"; // For button styles
import "./PastePlayersModal.css";

interface PastePlayersModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Player[];
  onPlayersMatched: (matchedPlayers: Player[]) => void;
}

export const PastePlayersModal = ({
  isOpen,
  onClose,
  players,
  onPlayersMatched,
}: PastePlayersModalProps) => {
  const [pasteText, setPasteText] = useState("");

  const handlePastePlayerList = () => {
    if (!pasteText.trim()) return;

    const parsedNames = parsePlayerList(pasteText);
    const matchingResult = matchPlayersByName(parsedNames, players);
    track("roster_paste_processed", {
      entered: parsedNames.length,
      matched: matchingResult.matchedPlayers.length,
    });
    logMatchingResults(matchingResult);

    // Return matched players to parent component
    onPlayersMatched(matchingResult.matchedPlayers);

    // Close modal and reset text
    onClose();
    setPasteText("");
  };

  const handleClose = () => {
    onClose();
    // Keep the text when closing without processing
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paste-modal-title"
      onClick={handleClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") handleClose();
      }}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h4 id="paste-modal-title">Enganxa la llista de jugadors</h4>
        <p>Enganxa els jugadors, un per línia:</p>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder="1️⃣ Albert&#10;2️⃣ Andreu&#10;3️⃣ Ribas&#10;..."
          rows={10}
          className="paste-textarea"
          autoFocus
        />
        <div className="modal-buttons">
          <button
            onClick={handleClose}
            className="oc-btn ghost"
            type="button"
          >
            Cancel·la
          </button>
          <button
            onClick={handlePastePlayerList}
            className="oc-btn"
            type="button"
            disabled={!pasteText.trim()}
          >
            Accepta i genera
          </button>
        </div>
      </div>
    </div>
  );
};
