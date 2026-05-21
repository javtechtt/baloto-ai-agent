"use client";

import { Button } from "@/components/ui/Button";
import { describeSelection } from "@/components/entry/EntryReview";
import { gameConfig } from "@/lib/games/gameConfig";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { formatCOP } from "@/lib/utils/currency";

export function CheckoutReview() {
  const entries = useExperienceStore((state) => state.entries);
  const currentOrder = useExperienceStore((state) => state.currentOrder);
  const setCheckoutStage = useExperienceStore((state) => state.setCheckoutStage);
  const setStage = useExperienceStore((state) => state.setStage);
  const agentFocus = useExperienceStore((state) => state.agentFocus);
  const order = currentOrder();

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.28em] text-amber-100/60">Checkout</p>
      <h1 className="mt-3 text-4xl font-black text-white">Entry review</h1>
      <div className={agentFocus === "checkout" ? "mt-7 space-y-3 rounded-lg ring-2 ring-amber-200/35" : "mt-7 space-y-3"}>
        {entries.map((entry) => (
          <div key={entry.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold text-white">{gameConfig[entry.gameId].displayName}</p>
                <p className="mt-1 text-sm text-white/58">{describeSelection(entry.selection)}</p>
              </div>
              <strong className="text-amber-100">{formatCOP(entry.displayPrice)}</strong>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <strong className="text-2xl text-white">Total {formatCOP(order.total)}</strong>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setStage("entry")}>
            Back
          </Button>
          <Button onClick={() => setCheckoutStage("method")} disabled={entries.length === 0}>
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
