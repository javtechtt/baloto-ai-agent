"use client";

import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { cn } from "@/lib/utils/cn";

export function SuperBalotaPicker({ selected }: { selected: number | null }) {
  const setSuperbalota = useExperienceStore((state) => state.setSuperbalota);

  return (
    <div>
      <p className="mb-3 text-xs uppercase tracking-[0.24em] text-amber-100/70">Superbalota</p>
      <div className="grid grid-cols-8 gap-2">
        {Array.from({ length: 16 }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            onClick={() => setSuperbalota(number)}
            className={cn(
              "aspect-square rounded-full border text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200",
              selected === number ? "border-amber-200 bg-amber-200 text-slate-950" : "border-white/10 bg-white/[0.045] text-white/70 hover:bg-white/10",
            )}
          >
            {number}
          </button>
        ))}
      </div>
    </div>
  );
}
