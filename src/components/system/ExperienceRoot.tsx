"use client";

import { useEffect } from "react";
import { HostessStage } from "@/components/hostess/HostessStage";
import { AmbientBackground } from "@/components/lobby/AmbientBackground";
import { ParticleField } from "@/components/lobby/ParticleField";
import { OneScreenExperience } from "@/components/system/OneScreenExperience";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function ExperienceRoot() {
  const setHostessState = useExperienceStore((state) => state.setHostessState);

  useEffect(() => {
    const timer = window.setTimeout(() => setHostessState("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [setHostessState]);

  return (
    <>
      <AmbientBackground />
      <ParticleField />
      <OneScreenExperience />
      <HostessStage />
    </>
  );
}
