"use client";

import { ColorPairPicker } from "@/components/games/ColorPairPicker";
import type { ColorLotoSelection } from "@/types";

export function ColorLotoPicker({ selection }: { selection: ColorLotoSelection }) {
  return <ColorPairPicker pairs={selection.pairs} />;
}
