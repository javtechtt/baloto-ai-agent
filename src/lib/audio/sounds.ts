export type SoundId = "hover" | "transition" | "jackpot" | "celebration" | "checkout";

export const soundRegistry: Record<SoundId, { frequency: number; duration: number; gain: number }> = {
  hover: { frequency: 560, duration: 0.04, gain: 0.035 },
  transition: { frequency: 260, duration: 0.12, gain: 0.045 },
  jackpot: { frequency: 740, duration: 0.16, gain: 0.045 },
  celebration: { frequency: 880, duration: 0.24, gain: 0.055 },
  checkout: { frequency: 430, duration: 0.12, gain: 0.04 },
};
