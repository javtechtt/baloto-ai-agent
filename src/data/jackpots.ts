import type { GameId } from "@/types";

export interface JackpotValue {
  gameId: GameId;
  label: string;
  amount: number;
  cadence: string;
}

export const JACKPOTS_COP: JackpotValue[] = [
  { gameId: "baloto", label: "Baloto", amount: 128_000_000_000, cadence: "Main draw" },
  { gameId: "miloto", label: "MiLoto", amount: 620_000_000, cadence: "Daily rhythm" },
  { gameId: "colorloto", label: "ColorLOTO", amount: 430_000_000, cadence: "Color draw" },
];
