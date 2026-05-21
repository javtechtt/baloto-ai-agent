"use client";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { gameConfig } from "@/lib/games/gameConfig";
import { totalEntries } from "@/lib/games/pricing";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { formatCOP } from "@/lib/utils/currency";

export function EntryReview() {
  const entries = useExperienceStore((state) => state.entries);
  const removeEntry = useExperienceStore((state) => state.removeEntry);
  const setStage = useExperienceStore((state) => state.setStage);
  const startCheckout = useExperienceStore((state) => state.startCheckout);
  const agentFocus = useExperienceStore((state) => state.agentFocus);

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-24 sm:px-6">
      <Panel className={agentFocus === "entry-review" ? "rounded-lg ring-2 ring-amber-200/35" : "rounded-lg"}>
        <p className="text-xs uppercase tracking-[0.28em] text-amber-100/60">Review</p>
        <h1 className="mt-3 text-4xl font-black text-white">Your entries</h1>
        <p className="mt-3 text-sm text-white/58">Say &quot;open checkout,&quot; &quot;remove last entry,&quot; &quot;add more,&quot; or &quot;go back.&quot;</p>
        <div className="mt-8 space-y-3">
          {entries.map((entry) => (
            <div key={entry.id} className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold text-white">{gameConfig[entry.gameId].displayName}</p>
                <p className="mt-1 text-sm text-white/58">{describeSelection(entry.selection)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-amber-100">{formatCOP(entry.displayPrice)}</span>
                <Button variant="ghost" onClick={() => removeEntry(entry.id)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <strong className="text-2xl text-white">Total {formatCOP(totalEntries(entries))}</strong>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStage("game")}>
              Add more
            </Button>
            <Button onClick={() => startCheckout()} disabled={entries.length === 0}>
              Continue
            </Button>
          </div>
        </div>
      </Panel>
    </main>
  );
}

export function describeSelection(selection: import("@/types").GameSelection) {
  if (selection.gameId === "baloto") {
    return `${selection.numbers.join(" - ")} | Superbalota ${selection.superbalota}${selection.revancha ? " | Revancha" : ""}`;
  }
  if (selection.gameId === "miloto") return selection.numbers.join(" - ");
  return selection.pairs.map((pair) => `${pair.color} ${pair.number}`).join(" | ");
}
