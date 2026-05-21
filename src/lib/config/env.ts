import "server-only";

export function getOpenAIApiKey() {
  return process.env.OPENAI_API_KEY ?? "";
}

export function getRealtimeModel() {
  return process.env.OPENAI_REALTIME_MODEL ?? "gpt-realtime-2";
}
