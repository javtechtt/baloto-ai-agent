"use client";

import { handleVoiceTool } from "@/lib/voice/toolHandlers";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import type { RealtimeServerEvent } from "@/lib/voice/types";

export function handleRealtimeEvent(event: RealtimeServerEvent, client: { sendEvent: (event: unknown) => void }) {
  const store = useExperienceStore.getState();

  if (event.type === "connection.live") {
    store.setVoiceState("live");
    return;
  }

  if (event.type === "connection.unstable") {
    store.setVoiceState("reconnecting");
    store.setHostessState("thinking");
    store.setCaption("Voice is reconnecting. I will keep the lounge controls ready.");
    return;
  }

  if (event.type === "connection.closed") {
    store.setVoiceState("inactive");
    store.setHostessState("idle");
    store.setVoiceOutputLevel(0);
    return;
  }

  if (event.type === "input_audio_buffer.speech_started") {
    store.setHostessState("listening");
    store.setVoiceOutputLevel(0);
    store.setCaption("");
    return;
  }

  if (event.type === "input_audio_buffer.speech_stopped") {
    store.setHostessState("thinking");
    return;
  }

  if (event.type === "response.output_audio_transcript.delta" && typeof event.delta === "string") {
    store.setHostessState("speaking");
    store.setVoiceOutputLevel(transcriptEnergy(event.delta));
    store.appendCaption(event.delta);
    return;
  }

  if (event.type === "response.output_audio_transcript.done" && typeof event.transcript === "string") {
    store.setCaption(event.transcript);
    return;
  }

  if (event.type === "response.audio.delta" || event.type === "response.output_audio.delta") {
    store.setHostessState("speaking");
    store.setVoiceOutputLevel(0.45 + Math.random() * 0.28);
    return;
  }

  if (event.type === "response.audio.done" || event.type === "response.output_audio.done") {
    store.setVoiceOutputLevel(0);
    return;
  }

  const functionName = event.name ?? (event.item?.type === "function_call" ? event.item.name : undefined);
  const functionCallId = event.call_id ?? (event.item?.type === "function_call" ? event.item.call_id : undefined);
  const functionArgs = event.arguments ?? (event.item?.type === "function_call" ? event.item.arguments : undefined);

  if (
    (event.type === "response.function_call_arguments.done" || event.type === "response.output_item.done") &&
    functionName &&
    functionCallId
  ) {
    let args = {};
    try {
      args = functionArgs ? JSON.parse(functionArgs) : {};
    } catch {
      args = {};
    }
    const output = handleVoiceTool(functionName, args);
    useExperienceStore.getState().setHostessState("guiding");
    useExperienceStore.getState().setVoiceOutputLevel(0);
    client.sendEvent({
      type: "conversation.item.create",
      item: {
        type: "function_call_output",
        call_id: functionCallId,
        output,
      },
    });
    client.sendEvent({ type: "response.create" });
    return;
  }

  if (event.type === "response.done") {
    store.setVoiceOutputLevel(0);
    store.setHostessState(store.checkoutStage === "confirmed" ? "celebrating" : store.voiceState === "live" ? "listening" : "idle");
  }
}

function transcriptEnergy(delta: string) {
  const lengthEnergy = Math.min(0.55, delta.trim().length / 42);
  const punctuationEnergy = /[!?]/.test(delta) ? 0.16 : 0;
  return 0.22 + lengthEnergy + punctuationEnergy;
}
