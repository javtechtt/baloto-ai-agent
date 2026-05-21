export const DEFAULT_AVATAR_MODEL_PATH = "/avatar/hostess.glb";

export function getAvatarModelPath() {
  const configuredPath = process.env.NEXT_PUBLIC_AVATAR_MODEL_PATH?.trim();
  return configuredPath || DEFAULT_AVATAR_MODEL_PATH;
}
