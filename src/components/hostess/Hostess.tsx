"use client";

import { AvatarHost3D } from "@/components/avatar/AvatarHost3D";
import type { HostessVisualState } from "@/types";

export function Hostess({ state }: { state: HostessVisualState }) {
  return <AvatarHost3D state={state} />;
}
