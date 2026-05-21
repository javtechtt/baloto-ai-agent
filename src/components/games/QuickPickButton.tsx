"use client";

import { Button } from "@/components/ui/Button";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function QuickPickButton() {
  const quickPick = useExperienceStore((state) => state.quickPick);

  return (
    <Button onClick={() => quickPick()} type="button">
      Quick pick
    </Button>
  );
}
