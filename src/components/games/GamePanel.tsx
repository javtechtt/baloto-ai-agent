"use client";

import { BalotoPicker } from "@/components/games/BalotoPicker";
import { ColorLotoPicker } from "@/components/games/ColorLotoPicker";
import { MiLotoPicker } from "@/components/games/MiLotoPicker";
import { QuickPickButton } from "@/components/games/QuickPickButton";
import { RulesPanel } from "@/components/games/RulesPanel";
import { EntrySummary } from "@/components/entry/EntrySummary";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { gameConfig } from "@/lib/games/gameConfig";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function GamePanel() {
  const activeGame = useExperienceStore((state) => state.activeGame);
  const selection = useExperienceStore((state) => state.selection);
  const setStage = useExperienceStore((state) => state.setStage);
  const clearSelection = useExperienceStore((state) => state.clearSelection);
  const agentFocus = useExperienceStore((state) => state.agentFocus);
  const game = gameConfig[activeGame];

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-7xl gap-6 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-8">
      <Panel className={agentFocus === "game-panel" || agentFocus === "rules" ? "rounded-lg ring-2 ring-amber-200/35" : "rounded-lg"}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(circle_at_50%_0%,rgba(253,224,71,0.12),transparent_62%)]" />
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-amber-100/70">Live attraction</p>
            <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">{game.displayName}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/62">{game.tagline}</p>
            <p className="mt-2 max-w-2xl text-xs uppercase tracking-[0.18em] text-amber-100/55">Voice ready: quick pick, choose numbers, add entry, review entry</p>
          </div>
          <div className="flex gap-2">
            <QuickPickButton />
            <Button variant="secondary" onClick={() => clearSelection()}>
              Clear
            </Button>
            <Button variant="ghost" onClick={() => setStage("lobby")}>
              Lobby
            </Button>
          </div>
        </div>
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-black/24 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-white/45">Scene</p>
            <p className="mt-1 font-black text-white">Bet building</p>
          </div>
          <div className="rounded-lg border border-amber-100/15 bg-amber-100/7 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-amber-100/60">Host action</p>
            <p className="mt-1 font-black text-white">Guided picks</p>
          </div>
          <div className="rounded-lg border border-amber-100/15 bg-amber-100/7 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-amber-100/60">Next move</p>
            <p className="mt-1 font-black text-white">Add entry</p>
          </div>
        </div>
        <div className="space-y-6">
          <RulesPanel gameId={activeGame} />
          {selection.gameId === "baloto" && <BalotoPicker selection={selection} />}
          {selection.gameId === "miloto" && <MiLotoPicker selection={selection} />}
          {selection.gameId === "colorloto" && <ColorLotoPicker selection={selection} />}
        </div>
      </Panel>
      <EntrySummary />
    </main>
  );
}
