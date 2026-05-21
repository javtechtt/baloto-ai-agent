"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { JACKPOTS_COP } from "@/data/jackpots";
import { gameConfig } from "@/lib/games/gameConfig";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { formatCOP } from "@/lib/utils/currency";
import type { GameId } from "@/types";

const featured: Array<{ gameId: GameId; badge: string; title: string; line: string; palette: string }> = [
  { gameId: "baloto", badge: "Featured jackpot", title: "Baloto Grand Draw", line: "The main-stage lottery attraction with Superbalota drama.", palette: "from-yellow-100 via-yellow-300 to-blue-500" },
  { gameId: "miloto", badge: "Host pick", title: "MiLoto Fast Lounge", line: "A faster five-number route for quick voice-guided play.", palette: "from-white via-yellow-200 to-blue-500" },
  { gameId: "colorloto", badge: "Color draw", title: "ColorLOTO Color Night", line: "Build a theatrical six-pair color sequence.", palette: "from-yellow-100 via-blue-200 to-red-500" },
];

export function FeaturedAttraction() {
  const [index, setIndex] = useState(0);
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);
  const setActiveGame = useExperienceStore((state) => state.setActiveGame);
  const quickPick = useExperienceStore((state) => state.quickPick);
  const item = featured[index];
  const jackpot = JACKPOTS_COP.find((value) => value.gameId === item.gameId);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % featured.length), 5600);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <section className="relative overflow-hidden rounded-[30px] border border-yellow-100/20 bg-[linear-gradient(135deg,rgba(15,59,143,0.84),rgba(29,78,216,0.64)_42%,rgba(250,204,21,0.2))] p-5 shadow-[0_36px_130px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,247,178,0.18)] backdrop-blur-2xl lg:p-7">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(250,204,21,0.24),transparent_27%),radial-gradient(circle_at_18%_18%,rgba(96,165,250,0.25),transparent_28%),linear-gradient(180deg,rgba(255,255,255,0.08),transparent_54%)]" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(180deg,transparent,rgba(15,59,143,0.32),rgba(0,0,0,0.32))]" />
      <motion.div
        key={item.gameId}
        className={`absolute -right-16 top-8 h-72 w-72 rounded-full bg-gradient-to-br ${item.palette} opacity-20 blur-3xl`}
        animate={reducedMotion ? undefined : { scale: [0.92, 1.08, 0.92], rotate: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_330px] lg:items-center">
        <div>
          <div className="inline-flex rounded-full border border-amber-100/25 bg-amber-100/10 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-amber-100">
            {item.badge}
          </div>
          <motion.h2
            key={item.title}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mt-5 max-w-2xl text-4xl font-black leading-[0.95] text-white drop-shadow-[0_8px_30px_rgba(0,0,0,0.45)] sm:text-5xl"
          >
            {item.title}
          </motion.h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/67">{item.line}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-yellow-100/24 bg-blue-950/36 px-4 py-3 text-sm font-black text-yellow-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              {jackpot ? formatCOP(jackpot.amount) : formatCOP(0)}
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/48">{gameConfig[item.gameId].displayName}</span>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => setActiveGame(item.gameId)}>Enter attraction</Button>
            <Button variant="secondary" onClick={() => quickPick(item.gameId)}>
              Host quick pick
            </Button>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[320px]">
          <CasinoToken label={item.gameId === "baloto" ? "43" : item.gameId === "miloto" ? "39" : "6"} className="left-3 top-6" delay={0} />
          <CasinoToken label={item.gameId === "colorloto" ? "CO" : "LIVE"} className="right-2 top-12" delay={0.2} />
          <CasinoToken label="VIP" className="bottom-12 left-10" delay={0.4} />
          <div className="absolute inset-8 rounded-[32px] border border-yellow-100/20 bg-blue-950/28 shadow-[inset_0_0_44px_rgba(255,247,178,0.1),0_0_90px_rgba(250,204,21,0.15)]" />
          <div className="absolute inset-x-10 bottom-9 h-14 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.32),transparent_70%)] blur-md" />
          <div className={`absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-white/25 bg-gradient-to-br ${item.palette} text-center text-5xl font-black leading-[116px] text-slate-950 shadow-[0_0_65px_rgba(253,224,71,0.24)]`}>
            {item.gameId === "baloto" ? "B" : item.gameId === "miloto" ? "M" : "C"}
          </div>
        </div>
      </div>
    </section>
  );
}

function CasinoToken({ label, className, delay }: { label: string; className: string; delay: number }) {
  return (
    <motion.div
      className={`absolute z-10 h-16 w-16 rounded-full border-4 border-white/25 bg-[radial-gradient(circle_at_35%_30%,#fff7ed,#facc15_38%,#1d4ed8_78%)] text-center text-sm font-black leading-[56px] text-slate-950 shadow-[0_0_34px_rgba(250,204,21,0.34)] ${className}`}
      animate={{ y: [0, -12, 0], rotate: [0, 10, 0] }}
      transition={{ duration: 4, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {label}
    </motion.div>
  );
}
