"use client";

import { motion } from "framer-motion";

const winners = [
  "Bogota lounge hit: COP 24M",
  "Medellin quick pick: COP 8M",
  "Color draw streak: COP 12M",
  "Baloto VIP entry: COP 31M",
  "MiLoto fast line: COP 5M",
];

export function WinnersShowcase() {
  return (
    <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[linear-gradient(90deg,rgba(127,29,29,0.26),rgba(2,6,23,0.68),rgba(88,28,135,0.28))] py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
      <div className="absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-slate-950 to-transparent" />
      <div className="absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-slate-950 to-transparent" />
      <motion.div
        className="flex w-max gap-3 px-4"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        {[...winners, ...winners].map((winner, index) => (
          <div key={`${winner}-${index}`} className="flex items-center gap-3 rounded-full border border-amber-100/15 bg-black/28 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-amber-200 shadow-[0_0_14px_rgba(253,224,71,0.95)]" />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-white/68">{winner}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
