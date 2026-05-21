"use client";

import { routeVoiceIntent } from "@/lib/voice/intentRouter";
import type { VoiceToolArgs } from "@/lib/voice/types";

export function handleVoiceTool(name: string, args: VoiceToolArgs) {
  return routeVoiceIntent(name, args);
}
