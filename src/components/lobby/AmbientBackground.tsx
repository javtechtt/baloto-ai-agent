"use client";

import { motion } from "framer-motion";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function AmbientBackground() {
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(circle_at_54%_-12%,#1d4ed8_0%,#0f3b8f_24%,#081b4f_52%,#030916_100%)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_17%_18%,rgba(250,204,21,0.32),transparent_26%),radial-gradient(circle_at_83%_24%,rgba(96,165,250,0.25),transparent_30%),linear-gradient(110deg,rgba(250,204,21,0.16),transparent_30%,rgba(255,255,255,0.05)_52%,transparent_74%)]" />
      <div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(255,247,178,0.18),transparent)]" />
      <div className="absolute left-0 top-0 h-full w-[16vw] bg-[linear-gradient(90deg,rgba(250,204,21,0.16),rgba(37,99,235,0.18),transparent)]" />
      <div className="absolute right-0 top-0 h-full w-[16vw] bg-[linear-gradient(270deg,rgba(250,204,21,0.16),rgba(37,99,235,0.18),transparent)]" />

      <motion.div
        className="absolute left-1/2 top-[-18%] h-[70vh] w-[68vw] -translate-x-1/2 rounded-[50%] bg-yellow-100/18 blur-3xl"
        animate={reducedMotion ? undefined : { opacity: [0.28, 0.58, 0.28], scaleX: [0.92, 1.2, 0.92], y: [0, 18, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: [0.42, 0, 0.18, 1] }}
      />
      <motion.div
        className="absolute left-[-10%] top-[-16%] h-[96vh] w-[34vw] rotate-[16deg] bg-gradient-to-b from-yellow-100/24 via-blue-200/8 to-transparent blur-2xl"
        animate={reducedMotion ? undefined : { opacity: [0.1, 0.26, 0.1], x: [-24, 16, -24] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-9%] top-[-14%] h-[94vh] w-[34vw] -rotate-[15deg] bg-gradient-to-b from-blue-100/20 via-yellow-100/10 to-transparent blur-2xl"
        animate={reducedMotion ? undefined : { opacity: [0.1, 0.26, 0.1], x: [22, -14, 22] }}
        transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute inset-x-[-10%] bottom-[18%] h-36 bg-gradient-to-r from-transparent via-yellow-100/14 to-transparent blur-2xl"
        animate={reducedMotion ? undefined : { opacity: [0.14, 0.34, 0.14], x: ["-3%", "3%", "-3%"] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="absolute inset-x-[-20%] bottom-[-31%] h-[60vh] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.22),rgba(37,99,235,0.26)_24%,rgba(8,27,79,0.82)_50%,rgba(0,0,0,0.96)_78%)]" />
      <div className="absolute inset-x-[-8%] bottom-0 h-[46vh] bg-[repeating-linear-gradient(100deg,rgba(255,247,178,0.09)_0px,rgba(255,247,178,0.09)_1px,transparent_1px,transparent_92px),linear-gradient(180deg,rgba(250,204,21,0.04),rgba(37,99,235,0.2),rgba(0,0,0,0.42))] opacity-[0.34] [transform:perspective(620px)_rotateX(64deg)] [transform-origin:bottom]" />
      <div className="absolute inset-x-[8%] bottom-[19%] h-px bg-gradient-to-r from-transparent via-yellow-100/50 to-transparent" />
      <div className="absolute inset-x-[18%] bottom-[26%] h-px bg-gradient-to-r from-transparent via-blue-100/35 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_16%,rgba(255,255,255,0.05),transparent_20%)] opacity-90" />
      <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black via-blue-950/68 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,transparent_0%,transparent_56%,rgba(0,0,0,0.36)_100%)]" />
    </div>
  );
}
