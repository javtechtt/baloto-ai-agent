"use client";

import { motion } from "framer-motion";
import { JACKPOTS_COP } from "@/data/jackpots";
import { formatCOP } from "@/lib/utils/currency";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function JackpotDisplay() {
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);

  return (
    <section className="relative overflow-hidden py-3">
      <div className="absolute inset-x-0 top-1/2 h-28 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.18),rgba(37,99,235,0.14),transparent_72%)] blur-2xl" />
      <div className="relative flex gap-4 overflow-x-auto py-4 [scrollbar-width:none]">
        {JACKPOTS_COP.map((jackpot, index) => (
          <motion.article
            key={jackpot.gameId}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: index * 0.12, duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="group relative min-w-[280px] flex-1 overflow-hidden rounded-[30px] border border-yellow-100/18 bg-[linear-gradient(135deg,rgba(15,59,143,0.78),rgba(37,99,235,0.52),rgba(250,204,21,0.18))] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,247,178,0.16)]"
          >
            <motion.span
              className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-yellow-200/18 blur-2xl"
              animate={reducedMotion ? undefined : { opacity: [0.28, 0.68, 0.28], scale: [0.9, 1.15, 0.9] }}
              transition={{ duration: 4 + index, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-yellow-100/72">{jackpot.cadence}</p>
                <p className="mt-3 text-lg font-semibold text-white">{jackpot.label}</p>
              </div>
              <motion.div
                className="h-14 w-14 rounded-full border-4 border-white/25 bg-[radial-gradient(circle_at_35%_30%,#fff,#facc15_38%,#2563eb_84%)] text-center text-lg font-black leading-[46px] text-blue-950"
                animate={reducedMotion ? undefined : { y: [0, -6, 0], rotate: [0, 12, 0] }}
                transition={{ duration: 3.2 + index, repeat: Infinity, ease: "easeInOut" }}
              >
                {index + 1}
              </motion.div>
            </div>
            <p className="relative mt-4 text-3xl font-black text-yellow-100 drop-shadow-[0_0_20px_rgba(250,204,21,0.2)]">
              {formatCOP(jackpot.amount)}
            </p>
            <div className="relative mt-4 h-2 overflow-hidden rounded-full bg-white/12">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-yellow-200 via-white to-blue-200"
                animate={reducedMotion ? undefined : { x: ["-45%", "45%", "-45%"] }}
                transition={{ duration: 5 + index, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
