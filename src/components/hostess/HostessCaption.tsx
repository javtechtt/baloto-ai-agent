"use client";

import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function HostessCaption() {
  const caption = useExperienceStore((state) => state.caption);

  return (
    <div className="px-2 py-1 text-center text-[13px] font-medium leading-5 text-blue-50/78 drop-shadow-[0_6px_18px_rgba(0,0,0,0.36)]" aria-live="polite">
      {caption}
    </div>
  );
}
