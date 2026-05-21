"use client";

import { useEffect } from "react";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { audioEngine } from "@/lib/audio/audioEngine";

export function SoundController() {
  const soundEnabled = useExperienceStore((state) => state.soundEnabled);
  const setSoundEnabled = useExperienceStore((state) => state.setSoundEnabled);
  const volume = useExperienceStore((state) => state.volume);
  const setVolume = useExperienceStore((state) => state.setVolume);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (!soundEnabled) {
      void audioEngine.setAmbience(false, volume);
    }
  }, [soundEnabled, volume]);

  return (
    <div className="fixed left-3 top-3 z-40 flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/65 p-2 text-white/70 backdrop-blur">
      <button
        onClick={() => {
          setSoundEnabled(!soundEnabled);
          void audioEngine.setAmbience(!soundEnabled, volume);
        }}
        className="rounded-md px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] hover:bg-white/10"
      >
        {soundEnabled ? "Sound on" : "Sound off"}
      </button>
      <input
        aria-label="Sound volume"
        type="range"
        min="0"
        max="0.8"
        step="0.05"
        value={volume}
        onChange={(event) => setVolume(Number(event.target.value))}
        className="w-20 accent-amber-200"
      />
    </div>
  );
}
