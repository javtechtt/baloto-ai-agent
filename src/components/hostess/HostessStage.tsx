"use client";

import { Hostess } from "@/components/hostess/Hostess";
import { HostessCaption } from "@/components/hostess/HostessCaption";
import { VoiceControl } from "@/components/hostess/VoiceControl";
import { motion } from "framer-motion";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function HostessStage() {
  const hostessState = useExperienceStore((state) => state.hostessState);
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);

  return (
    <aside className="fixed inset-y-0 right-0 z-40 flex w-[min(640px,100vw)] items-end justify-center px-1 pb-3 pt-16 sm:pb-5 xl:right-2 xl:w-[680px]">
      <div className="pointer-events-none absolute -inset-x-10 bottom-0 h-64 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.24),rgba(29,78,216,0.2)_42%,transparent_72%)] blur-2xl" />
      <motion.div
        className="absolute inset-x-5 bottom-24 -z-10 h-[74%] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(255,247,178,0.18),rgba(37,99,235,0.14)_44%,transparent_72%)] blur-2xl"
        animate={reducedMotion ? undefined : { opacity: hostessState === "speaking" || hostessState === "guiding" ? [0.28, 0.52, 0.28] : [0.16, 0.34, 0.16], scale: [0.96, 1.04, 0.96] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative w-full overflow-visible">
        <div className="pointer-events-none absolute bottom-28 left-1/2 h-[520px] w-[360px] -translate-x-1/2 rounded-t-full bg-[linear-gradient(180deg,rgba(255,247,178,0.12),transparent_72%)] blur-sm" />
        <Hostess state={hostessState} />
        <div className="relative -mt-24 mx-8 overflow-visible rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_50%_0%,rgba(250,204,21,0.14),rgba(37,99,235,0.18)_48%,rgba(3,21,64,0.28)_100%)] p-2 shadow-[0_22px_70px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md">
          <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-yellow-200/60 to-transparent" />
          <span className="pointer-events-none absolute -inset-x-6 -top-8 h-24 bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.16),transparent_70%)] blur-2xl" />
          <HostessCaption />
          <div className="mt-3">
            <VoiceControl />
          </div>
        </div>
      </div>
    </aside>
  );
}
