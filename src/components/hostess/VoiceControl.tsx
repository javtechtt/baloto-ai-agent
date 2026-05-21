"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { audioEngine } from "@/lib/audio/audioEngine";
import { realtimeVoiceClient } from "@/lib/voice/realtimeClient";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function VoiceControl() {
  const clientStarted = useRef(false);
  const greeted = useRef(false);
  const voiceState = useExperienceStore((state) => state.voiceState);
  const setVoiceState = useExperienceStore((state) => state.setVoiceState);
  const setHostessState = useExperienceStore((state) => state.setHostessState);
  const setVoiceOutputLevel = useExperienceStore((state) => state.setVoiceOutputLevel);
  const setCaption = useExperienceStore((state) => state.setCaption);
  const soundEnabled = useExperienceStore((state) => state.soundEnabled);
  const volume = useExperienceStore((state) => state.volume);

  useEffect(() => {
    return () => {
      realtimeVoiceClient.disconnect();
    };
  }, []);

  async function toggleVoice() {
    if (voiceState === "connecting") return;

    if (clientStarted.current) {
      realtimeVoiceClient.disconnect();
      clientStarted.current = false;
      greeted.current = false;
      setVoiceState("inactive");
      setHostessState("idle");
      setVoiceOutputLevel(0);
      setCaption("Voice channel closed. The concierge controls remain ready.");
      return;
    }

    try {
      setVoiceState("connecting");
      setHostessState("listening");
      setCaption("Opening the voice channel...");
      await realtimeVoiceClient.connect({
        onEvent: (event) => {
          if (event.type === "connection.live") {
            clientStarted.current = true;
            if (!greeted.current) {
              greeted.current = true;
              setVoiceState("live");
              setHostessState("greeting");
              setCaption("Welcome to Baloto. I will guide the experience by voice.");
              realtimeVoiceClient.sendEvent({
                type: "response.create",
                response: {
                  instructions:
                    "Speak first with this short welcome, then wait for the customer: Welcome to Baloto. I will guide the experience by voice. You can say: show Baloto, quick pick, review my entry, or open checkout.",
                },
              });
            }
          }
        },
      });
      clientStarted.current = true;
      setVoiceState("live");
      if (!greeted.current) setCaption("I am listening. Ask for a game, rules, quick pick, review, or checkout.");
      void audioEngine.setAmbience(soundEnabled, volume);
    } catch {
      realtimeVoiceClient.disconnect();
      clientStarted.current = false;
      greeted.current = false;
      setVoiceState("error");
      setHostessState("idle");
      setVoiceOutputLevel(0);
      setCaption("Voice could not connect. The concierge controls remain ready.");
    }
  }

  if (voiceState === "live") {
    return (
      <div className="flex items-center justify-center gap-3 rounded-full border border-emerald-200/16 bg-white/[0.055] px-3 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.8)]" />
          Voice live
        </span>
      </div>
    );
  }

  if (voiceState === "connecting") {
    return (
      <div className="flex items-center justify-center gap-2 rounded-full border border-yellow-100/18 bg-white/[0.055] px-3 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-yellow-100 backdrop-blur-md">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-yellow-200" />
        Opening microphone
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button className="flex-1 rounded-full bg-yellow-200 text-blue-950 shadow-[0_0_32px_rgba(250,204,21,0.2)]" variant="secondary" onClick={() => void toggleVoice()}>
        Enable microphone
      </Button>
      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/55 backdrop-blur">
        permission
      </span>
    </div>
  );
}
