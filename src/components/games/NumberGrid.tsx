"use client";

import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { cn } from "@/lib/utils/cn";

export function NumberGrid({ max, selected }: { max: number; selected: number[] }) {
  const toggleNumber = useExperienceStore((state) => state.toggleNumber);

  return (
    <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-11">
      {Array.from({ length: max }, (_, index) => index + 1).map((number) => {
        const active = selected.includes(number);
        return (
          <button
            key={number}
            onClick={() => toggleNumber(number)}
            className={cn(
              "aspect-square rounded-full border text-sm font-black transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",
              active
                ? "border-amber-100 bg-[radial-gradient(circle_at_35%_30%,#fff7ed,#fbbf24_38%,#b91c1c_92%)] text-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.28)]"
                : "border-white/10 bg-[radial-gradient(circle_at_35%_28%,rgba(255,255,255,0.18),rgba(255,255,255,0.055)_42%,rgba(0,0,0,0.25))] text-white/72 hover:-translate-y-0.5 hover:border-amber-100/35 hover:bg-white/12 hover:shadow-[0_0_24px_rgba(253,224,71,0.12)]",
            )}
          >
            {number}
          </button>
        );
      })}
    </div>
  );
}
