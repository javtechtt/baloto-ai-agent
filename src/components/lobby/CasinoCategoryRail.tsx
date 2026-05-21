"use client";

import { motion } from "framer-motion";

const categories = ["Featured", "Jackpots", "Quick Pick", "Host Picks", "New", "Color Draws"];

export function CasinoCategoryRail() {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
      {categories.map((category, index) => (
        <motion.button
          key={category}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.04, duration: 0.45 }}
          className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white/62 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-amber-100/40 hover:bg-amber-100/10 hover:text-amber-100"
        >
          {category}
        </motion.button>
      ))}
    </div>
  );
}
