import { getOpenAIApiKey, getRealtimeModel } from "@/lib/config/env";
import { HOSTESS_INSTRUCTIONS } from "@/lib/voice/instructions";
import { realtimeTools } from "@/lib/voice/tools";

export const runtime = "nodejs";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host");
  return host ? new URL(origin).host === host : false;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const apiKey = getOpenAIApiKey();
  const model = getRealtimeModel();

  if (!apiKey) {
    return Response.json({ error: "voice_unavailable" }, { status: 503 });
  }

  const upstream = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      session: {
        type: "realtime",
        model,
        instructions: HOSTESS_INSTRUCTIONS,
        output_modalities: ["audio"],
        audio: {
          input: {
            noise_reduction: { type: "near_field" },
            turn_detection: {
              type: "server_vad",
              threshold: 0.45,
              prefix_padding_ms: 350,
              silence_duration_ms: 520,
              create_response: true,
              interrupt_response: true,
            },
            transcription: { model: "gpt-4o-mini-transcribe" },
          },
          output: { voice: "marin", speed: 0.95 },
        },
        tools: realtimeTools,
        tool_choice: "auto",
      },
    }),
  });

  if (!upstream.ok) {
    return Response.json({ error: "voice_session_failed" }, { status: 502 });
  }

  const data = await upstream.json();
  const secret = data.client_secret ?? data;

  return Response.json({
    value: secret.value,
    expiresAt: secret.expires_at,
    model,
  });
}
