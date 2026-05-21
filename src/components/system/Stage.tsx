"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function Stage({ stageKey, children }: { stageKey: string; children: ReactNode }) {
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stageKey}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.982, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -22, scale: 0.982, filter: "blur(8px)" }}
        transition={{ duration: reducedMotion ? 0.12 : 0.82, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-screen"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
