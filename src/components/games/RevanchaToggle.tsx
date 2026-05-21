"use client";

import { REVANCHA_PRICE_COP } from "@/data/pricing";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { formatCOP } from "@/lib/utils/currency";

export function RevanchaToggle({ enabled }: { enabled: boolean }) {
  const toggleRevancha = useExperienceStore((state) => state.toggleRevancha);

  return (
    <button
      onClick={() => toggleRevancha(!enabled)}
      className="flex w-full items-center justify-between rounded-lg border border-amber-200/20 bg-amber-200/8 p-4 text-left transition hover:bg-amber-200/12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
    >
      <span>
        <span className="block text-sm font-bold text-white">Add Revancha</span>
        <span className="mt-1 block text-xs text-white/58">Uses the same Baloto numbers.</span>
      </span>
      <span className="text-right text-sm font-semibold text-amber-100">
        {formatCOP(REVANCHA_PRICE_COP)}
        <span className="mt-1 block text-xs">{enabled ? "On" : "Off"}</span>
      </span>
    </button>
  );
}
