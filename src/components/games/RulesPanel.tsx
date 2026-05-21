import type { GameId } from "@/types";

export function RulesPanel({ gameId }: { gameId: GameId }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-amber-100/60">Rules</p>
      <div className="mt-3 space-y-2 text-sm leading-6 text-white/66">
        {gameId === "baloto" && (
          <>
            <p>Choose 5 numbers from 1 to 43. Numbers cannot repeat.</p>
            <p>Choose 1 Superbalota from 1 to 16. Revancha can join the same Baloto line.</p>
          </>
        )}
        {gameId === "miloto" && <p>Choose 5 numbers from 1 to 39. Numbers cannot repeat.</p>}
        {gameId === "colorloto" && (
          <p>Choose 6 color and number pairs. Colors and numbers may repeat, but the exact same pair cannot repeat.</p>
        )}
      </div>
    </div>
  );
}
