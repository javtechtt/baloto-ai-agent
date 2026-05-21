"use client";

import { Button } from "@/components/ui/Button";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { priceSelection, totalEntries } from "@/lib/games/pricing";
import { formatCOP } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

export function EntrySummary() {
  const entries = useExperienceStore((state) => state.entries);
  const selection = useExperienceStore((state) => state.selection);
  const validation = useExperienceStore((state) => state.validation);
  const addEntry = useExperienceStore((state) => state.addEntry);
  const setStage = useExperienceStore((state) => state.setStage);
  const startCheckout = useExperienceStore((state) => state.startCheckout);
  const agentFocus = useExperienceStore((state) => state.agentFocus);

  return (
    <aside className={cn("relative overflow-hidden rounded-lg border border-white/10 bg-[linear-gradient(145deg,rgba(35,16,16,0.78),rgba(127,29,29,0.2))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_24px_90px_rgba(0,0,0,0.32)] backdrop-blur-xl", agentFocus === "entry-summary" && "ring-2 ring-amber-200/45")}>
      <span className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-amber-100/10 blur-2xl" />
      <p className="text-xs uppercase tracking-[0.24em] text-amber-100/60">Entry</p>
      <div className="mt-4 space-y-3 text-sm text-white/68">
        <div className="flex justify-between gap-3">
          <span>Current line</span>
          <strong className="text-white">{formatCOP(priceSelection(selection))}</strong>
        </div>
        <div className="flex justify-between gap-3">
          <span>Lines added</span>
          <strong className="text-white">{entries.length}</strong>
        </div>
        <div className="flex justify-between gap-3">
          <span>Total</span>
          <strong className="text-amber-100">{formatCOP(totalEntries(entries))}</strong>
        </div>
        {!validation.complete && <p className="text-amber-100/85">{validation.errors[0]}</p>}
      </div>
      <div className="mt-5 grid gap-2">
        <Button onClick={() => addEntry()} disabled={!validation.complete}>
          Add entry
        </Button>
        <Button variant="secondary" onClick={() => setStage("entry")} disabled={entries.length === 0}>
          Review entries
        </Button>
        <Button variant="ghost" onClick={() => startCheckout()} disabled={entries.length === 0}>
          Open checkout
        </Button>
      </div>
    </aside>
  );
}
