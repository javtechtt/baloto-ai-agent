"use client";

import { NumberGrid } from "@/components/games/NumberGrid";
import type { MiLotoSelection } from "@/types";

export function MiLotoPicker({ selection }: { selection: MiLotoSelection }) {
  return <NumberGrid max={39} selected={selection.numbers} />;
}
