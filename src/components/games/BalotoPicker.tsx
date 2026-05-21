"use client";

import { NumberGrid } from "@/components/games/NumberGrid";
import { RevanchaToggle } from "@/components/games/RevanchaToggle";
import { SuperBalotaPicker } from "@/components/games/SuperBalotaPicker";
import type { BalotoSelection } from "@/types";

export function BalotoPicker({ selection }: { selection: BalotoSelection }) {
  return (
    <div className="space-y-6">
      <NumberGrid max={43} selected={selection.numbers} />
      <SuperBalotaPicker selected={selection.superbalota} />
      <RevanchaToggle enabled={selection.revancha} />
    </div>
  );
}
