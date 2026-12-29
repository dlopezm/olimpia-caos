import { track } from "../../analytics";
import {
  FaShareNodes,
  FaClipboardCheck,
  FaRegClipboard,
} from "react-icons/fa6";
import "./MatchPlanner.css";
import { useState } from "react";

interface ShareButtonProps {
  text: string;
}

export const ShareButton = (props: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);
  const canShare = !!navigator.share;
  return (
    <div className="share-wrapper">
      <button
        type="button"
        onClick={async () => {
          const method = canShare ? "native" : "clipboard";
          try {
            if (canShare) {
              await navigator.share({
                title: "Partit!",
                text: props.text,
                url: window.location.href,
              });
            } else {
              await navigator.clipboard.writeText(
                props.text + "\n" + window.location.href,
              );
              setCopied(true);
            }
            track("share_result", {
              content: "lineup",
              method,
              outcome: "completed",
            });
          } catch (error) {
            track("share_result", {
              content: "lineup",
              method,
              outcome:
                error instanceof Error && error.name === "AbortError"
                  ? "cancelled"
                  : "failed",
            });
          }
        }}
        className="oc-btn"
      >
        {canShare ? (
          <>
            <FaShareNodes /> Comparteix
          </>
        ) : copied ? (
          <>
            <FaClipboardCheck /> Copiat!
          </>
        ) : (
          <>
            <FaRegClipboard /> Copia
          </>
        )}
      </button>
    </div>
  );
};
