"use client";

import { COLOR_LOTO_COLORS } from "@/lib/games/gameConfig";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { cn } from "@/lib/utils/cn";
import type { ColorId, ColorPair } from "@/types";

const colorClasses: Record<ColorId, string> = {
  amarillo: "bg-yellow-300",
  azul: "bg-blue-500",
  rojo: "bg-red-500",
  verde: "bg-emerald-500",
  blanco: "bg-white",
  negro: "bg-black",
};

export function ColorPairPicker({ pairs }: { pairs: ColorPair[] }) {
  const setColorPair = useExperienceStore((state) => state.setColorPair);

  return (
    <div className="grid gap-3">
      {Array.from({ length: 6 }, (_, slot) => {
        const pair = pairs[slot] ?? { color: "amarillo", number: 1 };
        return (
          <div key={slot} className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 sm:grid-cols-[1fr_220px]">
            <div className="flex flex-wrap gap-2">
              {COLOR_LOTO_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setColorPair(slot, color, pair.number)}
                  className={cn(
                    "flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-semibold uppercase tracking-[0.12em] transition",
                    pair.color === color ? "border-amber-200 bg-white/15 text-white" : "border-white/10 bg-white/[0.035] text-white/62 hover:bg-white/10",
                  )}
                >
                  <span className={cn("h-3 w-3 rounded-full border border-white/30", colorClasses[color])} />
                  {color}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  onClick={() => setColorPair(slot, pair.color, number)}
                  className={cn(
                    "aspect-square rounded-lg border text-xs font-bold",
                    pair.number === number ? "border-amber-200 bg-amber-200 text-slate-950" : "border-white/10 bg-white/[0.04] text-white/70",
                  )}
                >
                  {number}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
