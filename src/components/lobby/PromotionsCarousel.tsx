"use client";

import { motion } from "framer-motion";

const promos = [
  { title: "Host Picks Tonight", detail: "Voice-guided combinations curated for a fast lounge entry.", tone: "from-amber-200/24 via-rose-400/18 to-transparent" },
  { title: "Color Draw Spotlight", detail: "A brighter way to build six ColorLOTO pairs.", tone: "from-red-300/24 via-amber-300/16 to-transparent" },
  { title: "VIP Checkout Moment", detail: "Review, select, confirm, and celebrate with the hostess.", tone: "from-blue-300/18 via-amber-300/14 to-transparent" },
];

export function PromotionsCarousel() {
  return (
    <section className="overflow-hidden">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.24em] text-amber-100/64">Casino promotions</p>
          <h2 className="mt-2 text-2xl font-black text-white">Tonight in the lounge</h2>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {promos.map((promo, index) => (
          <motion.article
            key={promo.title}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.6 }}
            className="relative min-h-36 overflow-hidden rounded-lg border border-white/10 bg-black/30 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl"
          >
            <motion.div
              className={`absolute inset-0 bg-gradient-to-br ${promo.tone}`}
              animate={{ opacity: [0.65, 1, 0.65], x: ["-4%", "4%", "-4%"] }}
              transition={{ duration: 6 + index, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white/65">
                Featured
              </span>
              <h3 className="mt-5 text-xl font-black text-white">{promo.title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/62">{promo.detail}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
