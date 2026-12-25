import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export function Scene({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <section className={"rec-scene " + className}>
      <motion.div
        className="rec-sheet"
        initial={reduced ? false : { y: 24 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
      >
        {children}
      </motion.div>
    </section>
  );
}
