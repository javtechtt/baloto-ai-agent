export const presentationFlags = {
  PRESENTATION_MODE: process.env.PRESENTATION_MODE !== "false",
  REAL_PAYMENTS_ENABLED: process.env.REAL_PAYMENTS_ENABLED === "true",
  REAL_TICKET_SUBMISSION_ENABLED: process.env.REAL_TICKET_SUBMISSION_ENABLED === "true",
  BALOTO_API_CONNECTED: process.env.BALOTO_API_CONNECTED === "true",
} as const;

export function assertPresentationSafe() {
  if (
    presentationFlags.REAL_PAYMENTS_ENABLED ||
    presentationFlags.REAL_TICKET_SUBMISSION_ENABLED ||
    presentationFlags.BALOTO_API_CONNECTED
  ) {
    throw new Error("Real transaction integrations are not enabled for V1.");
  }
}
