import { gameConfig } from "@/lib/games/gameConfig";
import type { BalotoSelection, ColorLotoSelection, GameId, GameSelection, MiLotoSelection, ValidationResult } from "@/types";

function validateNumberPool(numbers: number[], count: number, min: number, max: number) {
  const errors: string[] = [];
  const unique = new Set(numbers);

  if (numbers.some((number) => number < min || number > max)) {
    errors.push(`Numbers must stay between ${min} and ${max}.`);
  }

  if (unique.size !== numbers.length) {
    errors.push("Numbers cannot repeat.");
  }

  if (numbers.length > count) {
    errors.push(`Choose only ${count} numbers.`);
  }

  if (numbers.length < count) {
    errors.push(`Choose ${count} numbers (${numbers.length} selected).`);
  }

  return { errors, remaining: Math.max(count - numbers.length, 0) };
}

function validateBaloto(selection: BalotoSelection): ValidationResult {
  const [numberRule, superRule] = gameConfig.baloto.rules;
  if (numberRule.kind !== "number-pool" || superRule.kind !== "special-ball") {
    throw new Error("Invalid Baloto rules.");
  }

  const numberResult = validateNumberPool(selection.numbers, numberRule.count, numberRule.min, numberRule.max);
  const errors = [...numberResult.errors];
  const hasSuperbalota = selection.superbalota !== null;

  if (selection.superbalota !== null && (selection.superbalota < superRule.min || selection.superbalota > superRule.max)) {
    errors.push(`Superbalota must stay between ${superRule.min} and ${superRule.max}.`);
  }

  if (!hasSuperbalota) {
    errors.push("Choose one Superbalota.");
  }

  const complete = errors.length === 0 && selection.numbers.length === numberRule.count && hasSuperbalota;

  return {
    complete,
    valid: errors.length === 0 || errors.every((error) => error.startsWith("Choose")),
    errors,
    remaining: numberResult.remaining + (hasSuperbalota ? 0 : 1),
  };
}

function validateMiLoto(selection: MiLotoSelection): ValidationResult {
  const [numberRule] = gameConfig.miloto.rules;
  if (numberRule.kind !== "number-pool") {
    throw new Error("Invalid MiLoto rules.");
  }

  const numberResult = validateNumberPool(selection.numbers, numberRule.count, numberRule.min, numberRule.max);
  const blockingErrors = numberResult.errors.filter((error) => !error.startsWith("Choose"));

  return {
    complete: numberResult.errors.length === 0 && selection.numbers.length === numberRule.count,
    valid: blockingErrors.length === 0,
    errors: numberResult.errors,
    remaining: numberResult.remaining,
  };
}

function validateColorLoto(selection: ColorLotoSelection): ValidationResult {
  const [rule] = gameConfig.colorloto.rules;
  if (rule.kind !== "color-pairs") {
    throw new Error("Invalid ColorLOTO rules.");
  }

  const errors: string[] = [];
  const keys = new Set<string>();

  for (const pair of selection.pairs) {
    if (!rule.colors.includes(pair.color)) {
      errors.push("Choose from the available ColorLOTO colors.");
    }

    if (pair.number < rule.numberMin || pair.number > rule.numberMax) {
      errors.push(`ColorLOTO numbers must stay between ${rule.numberMin} and ${rule.numberMax}.`);
    }

    const key = `${pair.color}-${pair.number}`;
    if (keys.has(key)) {
      errors.push("The same color and number pair cannot repeat.");
    }
    keys.add(key);
  }

  if (selection.pairs.length > rule.count) {
    errors.push(`Choose only ${rule.count} color pairs.`);
  }

  if (selection.pairs.length < rule.count) {
    errors.push(`Choose ${rule.count} color pairs (${selection.pairs.length} selected).`);
  }

  const blockingErrors = errors.filter((error) => !error.startsWith("Choose"));

  return {
    complete: errors.length === 0 && selection.pairs.length === rule.count,
    valid: blockingErrors.length === 0,
    errors,
    remaining: Math.max(rule.count - selection.pairs.length, 0),
  };
}

export function validateSelection(gameId: GameId, selection: GameSelection): ValidationResult {
  if (gameId !== selection.gameId) {
    return { complete: false, valid: false, errors: ["Selection does not match the active game."], remaining: 1 };
  }

  if (selection.gameId === "baloto") return validateBaloto(selection);
  if (selection.gameId === "miloto") return validateMiLoto(selection);
  return validateColorLoto(selection);
}
