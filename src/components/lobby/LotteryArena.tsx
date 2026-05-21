"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { JACKPOTS_COP } from "@/data/jackpots";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { formatCOP } from "@/lib/utils/currency";

const arenaBalls = [5, 12, 16, 24, 31, 39, 43];

export function LotteryArena() {
  const quickPick = useExperienceStore((state) => state.quickPick);
  const setActiveGame = useExperienceStore((state) => state.setActiveGame);
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);
  const grandJackpot = JACKPOTS_COP[0];

  return (
    <section className="relative min-h-[430px] overflow-hidden py-8 lg:py-12">
      <div className="absolute left-1/2 top-1/2 h-[420px] w-[min(860px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.25),rgba(37,99,235,0.24)_36%,transparent_72%)] blur-2xl" />
      <motion.div
        className="absolute left-1/2 top-10 h-56 w-[min(760px,88vw)] -translate-x-1/2 rounded-[50%] border border-yellow-100/20 bg-blue-500/10"
        animate={reducedMotion ? undefined : { rotate: [0, 2, 0, -2, 0], scale: [0.98, 1.03, 0.98] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_420px] lg:items-center">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.32em] text-yellow-100/80">Tonight on the Baloto floor</p>
          <h2 className="mt-5 max-w-3xl text-5xl font-black leading-[0.9] text-white drop-shadow-[0_18px_42px_rgba(0,0,0,0.45)] sm:text-6xl">
            Watch the numbers come alive.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-8 text-blue-50/74">
            The hostess can pick, explain, review, and move the entire journey by voice while the arena reacts around her.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => quickPick("baloto")}>Host quick pick</Button>
            <Button variant="secondary" onClick={() => setActiveGame("baloto")}>
              Enter Baloto
            </Button>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[420px]">
          <motion.div
            className="absolute inset-4 rounded-full border border-yellow-100/25 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.18),rgba(37,99,235,0.22)_42%,rgba(3,21,64,0.5)_72%)] shadow-[inset_0_0_80px_rgba(255,255,255,0.08),0_0_90px_rgba(250,204,21,0.18)]"
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-16 rounded-full border border-white/12 bg-blue-950/28 shadow-[inset_0_0_50px_rgba(250,204,21,0.12)]"
            animate={reducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          />
          {arenaBalls.map((ball, index) => (
            <motion.div
              key={ball}
              className="absolute left-1/2 top-1/2 h-16 w-16 rounded-full border-4 border-white/30 bg-[radial-gradient(circle_at_35%_28%,#ffffff,#facc15_38%,#2563eb_84%)] text-center text-lg font-black leading-[56px] text-blue-950 shadow-[0_12px_32px_rgba(0,0,0,0.28),0_0_26px_rgba(250,204,21,0.25)]"
              animate={
                reducedMotion
                  ? undefined
                  : {
                      x: [Math.cos(index) * 132, Math.cos(index + 1.6) * 150, Math.cos(index) * 132],
                      y: [Math.sin(index) * 116, Math.sin(index + 1.4) * 142, Math.sin(index) * 116],
                      rotate: [0, 180, 360],
                    }
              }
              transition={{ duration: 7 + index * 0.45, repeat: Infinity, ease: "easeInOut" }}
            >
              {ball}
            </motion.div>
          ))}
          <div className="absolute left-1/2 top-1/2 w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-[30px] border border-yellow-100/25 bg-[linear-gradient(180deg,rgba(15,59,143,0.92),rgba(3,21,64,0.9))] px-5 py-6 text-center shadow-[0_18px_70px_rgba(0,0,0,0.36),inset_0_1px_0_rgba(255,247,178,0.18)]">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-yellow-100/70">{grandJackpot.label}</p>
            <motion.p
              className="mt-3 text-3xl font-black text-yellow-100"
              animate={reducedMotion ? undefined : { scale: [1, 1.05, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
              {formatCOP(grandJackpot.amount)}
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
