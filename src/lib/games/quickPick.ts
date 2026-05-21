import { COLOR_LOTO_COLORS, gameConfig } from "@/lib/games/gameConfig";
import { randomInt, uniqueNumbers } from "@/lib/utils/random";
import type { ColorId, GameId, GameSelection } from "@/types";

export function quickPickSelection(gameId: GameId): GameSelection {
  if (gameId === "baloto") {
    const [numberRule, superRule] = gameConfig.baloto.rules;
    if (numberRule.kind !== "number-pool" || superRule.kind !== "special-ball") {
      throw new Error("Invalid Baloto rules.");
    }

    return {
      gameId,
      numbers: uniqueNumbers(numberRule.count, numberRule.min, numberRule.max),
      superbalota: randomInt(superRule.min, superRule.max),
      revancha: false,
    };
  }

  if (gameId === "miloto") {
    const [numberRule] = gameConfig.miloto.rules;
    if (numberRule.kind !== "number-pool") {
      throw new Error("Invalid MiLoto rules.");
    }

    return { gameId, numbers: uniqueNumbers(numberRule.count, numberRule.min, numberRule.max) };
  }

  const pairs = new Set<string>();
  while (pairs.size < 6) {
    const color = COLOR_LOTO_COLORS[randomInt(0, COLOR_LOTO_COLORS.length - 1)];
    pairs.add(`${color}:${randomInt(1, 7)}`);
  }

  return {
    gameId,
    pairs: Array.from(pairs).map((pair) => {
      const [color, number] = pair.split(":");
      return { color: color as ColorId, number: Number(number) };
    }),
  };
}
