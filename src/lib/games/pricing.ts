import { GAME_PRICES_COP, REVANCHA_PRICE_COP } from "@/data/pricing";
import type { GameSelection, TicketEntry } from "@/types";

export function priceSelection(selection: GameSelection) {
  const base = GAME_PRICES_COP[selection.gameId];
  return selection.gameId === "baloto" && selection.revancha ? base + REVANCHA_PRICE_COP : base;
}

export function totalEntries(entries: TicketEntry[]) {
  return entries.reduce((total, entry) => total + entry.displayPrice, 0);
}
