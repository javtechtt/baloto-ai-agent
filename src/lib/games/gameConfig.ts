import type { ColorId, GameDefinition, GameId } from "@/types";

export const COLOR_LOTO_COLORS: ColorId[] = [
  "amarillo",
  "azul",
  "rojo",
  "verde",
  "blanco",
  "negro",
];

export const gameConfig: Record<GameId, GameDefinition> = {
  baloto: {
    id: "baloto",
    displayName: "Baloto",
    tagline: "Five numbers plus one Superbalota, staged for the biggest marquee moment.",
    supportsRevancha: true,
    rules: [
      { kind: "number-pool", count: 5, min: 1, max: 43, allowRepeat: false },
      { kind: "special-ball", min: 1, max: 16 },
    ],
  },
  miloto: {
    id: "miloto",
    displayName: "MiLoto",
    tagline: "A tighter 5-number field with a faster, cleaner pick flow.",
    supportsRevancha: false,
    rules: [{ kind: "number-pool", count: 5, min: 1, max: 39, allowRepeat: false }],
  },
  colorloto: {
    id: "colorloto",
    displayName: "ColorLOTO",
    tagline: "Six color-and-number pairings with an expressive roulette-like feel.",
    supportsRevancha: false,
    rules: [
      {
        kind: "color-pairs",
        count: 6,
        colors: COLOR_LOTO_COLORS,
        numberMin: 1,
        numberMax: 7,
        allowRepeatColor: true,
        allowRepeatNumber: true,
        allowRepeatPair: false,
      },
    ],
  },
};

export const gameList = Object.values(gameConfig);
