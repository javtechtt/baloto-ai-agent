"use client";

import { Button } from "@/components/ui/Button";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function HostRecommendations() {
  const quickPick = useExperienceStore((state) => state.quickPick);
  const setActiveGame = useExperienceStore((state) => state.setActiveGame);

  return (
    <section className="relative overflow-hidden rounded-lg border border-white/10 bg-[linear-gradient(140deg,rgba(127,29,29,0.38),rgba(5,5,6,0.7)_48%,rgba(18,31,54,0.28))] p-5 shadow-[0_30px_110px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl">
      <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-amber-200/12 blur-3xl" />
      <p className="text-xs font-black uppercase tracking-[0.24em] text-amber-100/64">Host recommendations</p>
      <h2 className="mt-3 text-2xl font-black text-white">Let the hostess stage the next play.</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-white/62">
        Start with a fast Baloto quick pick, explore ColorLOTO for more visual energy, or ask the hostess for rules at any moment.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Button onClick={() => quickPick("baloto")}>Baloto quick pick</Button>
        <Button variant="secondary" onClick={() => setActiveGame("colorloto")}>
          Explore ColorLOTO
        </Button>
        <Button variant="secondary" onClick={() => setActiveGame("miloto")}>
          Open MiLoto
        </Button>
      </div>
    </section>
  );
}
