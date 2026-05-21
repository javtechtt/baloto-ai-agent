"use client";

import "@/lib/system/silenceKnownWarnings";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function Providers({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const setReducedMotion = useExperienceStore((state) => state.setReducedMotion);

  useEffect(() => {
    setReducedMotion(Boolean(reducedMotion));
  }, [reducedMotion, setReducedMotion]);

  return <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>{children}</MotionConfig>;
}
