"use client";

import { GlowCard } from "@/components/ui/GlowCard";
import { gameConfig } from "@/lib/games/gameConfig";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { formatCOP } from "@/lib/utils/currency";
import { GAME_PRICES_COP } from "@/data/pricing";
import { audioEngine } from "@/lib/audio/audioEngine";
import type { GameId } from "@/types";

const visualByGame: Record<GameId, { accent: string; table: string; code: string }> = {
  baloto: {
    accent: "from-yellow-100 via-yellow-300 to-blue-500",
    table: "bg-[radial-gradient(circle_at_50%_22%,rgba(250,204,21,0.28),rgba(37,99,235,0.36)_48%,rgba(0,0,0,0.38)_100%)]",
    code: "B",
  },
  miloto: {
    accent: "from-emerald-100 via-yellow-200 to-blue-500",
    table: "bg-[radial-gradient(circle_at_50%_22%,rgba(16,185,129,0.24),rgba(37,99,235,0.34)_48%,rgba(0,0,0,0.38)_100%)]",
    code: "M",
  },
  colorloto: {
    accent: "from-red-100 via-yellow-200 to-blue-500",
    table: "bg-[radial-gradient(circle_at_50%_22%,rgba(250,204,21,0.22),rgba(37,99,235,0.34)_48%,rgba(0,0,0,0.38)_100%)]",
    code: "C",
  },
};

export function GameCard({ gameId }: { gameId: GameId }) {
  const game = gameConfig[gameId];
  const visual = visualByGame[gameId];
  const activeGame = useExperienceStore((state) => state.activeGame);
  const setActiveGame = useExperienceStore((state) => state.setActiveGame);
  const soundEnabled = useExperienceStore((state) => state.soundEnabled);
  const volume = useExperienceStore((state) => state.volume);

  return (
    <GlowCard
      active={activeGame === gameId}
      onMouseEnter={() => void audioEngine.play("hover", soundEnabled, volume)}
      onClick={() => {
        void audioEngine.play("transition", soundEnabled, volume);
        setActiveGame(gameId);
      }}
    >
      <div className={`relative mb-5 h-28 overflow-hidden rounded-lg border border-white/10 ${visual.table}`}>
        <div className="absolute inset-x-8 top-5 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
        <div className="absolute left-1/2 top-8 h-20 w-40 -translate-x-1/2 rounded-[50%] border border-white/15 bg-black/20 shadow-[inset_0_0_24px_rgba(255,255,255,0.08)]" />
        <div className={`absolute bottom-4 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full bg-gradient-to-br ${visual.accent} text-center text-2xl font-black leading-[48px] text-slate-950 shadow-[0_0_34px_rgba(251,191,36,0.24)]`}>
          {visual.code}
        </div>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-amber-100/60">Select game</p>
          <h3 className="mt-3 text-2xl font-black text-white">{game.displayName}</h3>
        </div>
        <span className="rounded-full border border-amber-100/20 px-3 py-1 text-xs font-semibold text-amber-100">
          {formatCOP(GAME_PRICES_COP[gameId])}
        </span>
      </div>
      <p className="mt-5 max-w-sm text-sm leading-6 text-white/62">{game.tagline}</p>
      <div className={`mt-6 h-1 rounded-full bg-gradient-to-r ${visual.accent} opacity-80 shadow-[0_0_24px_rgba(251,191,36,0.18)]`} />
    </GlowCard>
  );
}
