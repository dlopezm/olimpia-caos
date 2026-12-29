import { track } from "../../analytics";
export async function shareRecapFile(
  file: File,
  title: string,
  content: "sticker" | "comic",
) {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title,
      });
      track("share_result", {
        content,
        method: "native",
        outcome: "completed",
      });
      return;
    } catch (e) {
      const cancelled = e instanceof Error && e.name === "AbortError";
      track("share_result", {
        content,
        method: "native",
        outcome: cancelled ? "cancelled" : "failed",
      });
      if (cancelled) return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  track("share_result", { content, method: "download", outcome: "started" });
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
