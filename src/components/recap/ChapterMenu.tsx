import { track } from "../../analytics";
import { useRef } from "react";
import { motion, useScroll } from "motion/react";
export function ChapterMenu({ editorial }: { editorial: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { scrollYProgress } = useScroll();
  const chapters = [
    ["temporada", "Partits"],
    ...(editorial
      ? [
          ["victories", "Victòries"],
          ["ratxa", "La ratxa de l’any"],
          ["el-temps", "I ara, el temps"],
          ["festius", "Els partits en festiu"],
          ["duel", "De companys a rivals"],
          ["lliga-individual", "Classificació"],
        ]
      : []),
    ["tria-jugador", "El teu cromo"],
  ];
  return (
    <>
      <button
        type="button"
        className="rec-chapter-trigger"
        aria-haspopup="dialog"
        aria-label="Obre l’índex de capítols"
        onClick={() => {
          track("recap_interaction", { action: "chapter_menu_opened" });
          dialog.current?.showModal();
        }}
      >
        <motion.span
          className="rec-progress"
          style={{ scaleX: scrollYProgress }}
        />
        <span className="chapter-label">Capítols ☰</span>
      </button>
      <dialog
        className="rec-chapter-dialog"
        ref={dialog}
        aria-labelledby="rec-index-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <h2 id="rec-index-title">Capítols</h2>
          <button
            autoFocus
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Tanca l’índex"
          >
            ×
          </button>
        </div>
        <nav>
          {chapters.map(([id, label]) => (
            <a
              key={id}
              href={"#" + id}
              onClick={() => {
                track("recap_chapter_selected", { chapter: id });
                dialog.current?.close();
                const target = document.getElementById(id);
                if (target) {
                  target.tabIndex = -1;
                  target.focus({ preventScroll: true });
                }
              }}
            >
              {label} ↓
            </a>
          ))}
        </nav>
      </dialog>
    </>
  );
}
