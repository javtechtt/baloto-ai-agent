"use client";

import { gameList } from "@/lib/games/gameConfig";
import { GameCard } from "@/components/lobby/GameCard";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function GameGrid() {
  const setActiveGame = useExperienceStore((state) => state.setActiveGame);
  const setCaption = useExperienceStore((state) => state.setCaption);
  const setHostessState = useExperienceStore((state) => state.setHostessState);

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.24em] text-amber-100/64">Game discovery</p>
          <h2 className="mt-2 text-2xl font-black text-white">Choose the next attraction</h2>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        {gameList.map((game) => (
          <GameCard key={game.id} gameId={game.id} />
        ))}
        <button
          onClick={() => {
            setActiveGame("baloto");
            setHostessState("guiding");
            setCaption("Revancha is a Baloto add-on. Complete a Baloto line, then say add Revancha.");
          }}
          className="group relative min-h-[230px] overflow-hidden rounded-lg border border-amber-100/18 bg-[linear-gradient(145deg,rgba(127,29,29,0.34),rgba(15,23,42,0.62)_48%,rgba(253,224,71,0.12))] p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition duration-500 hover:-translate-y-1.5 hover:border-amber-100/50 hover:shadow-[0_30px_110px_rgba(251,191,36,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
        >
          <div className="relative mb-5 h-28 overflow-hidden rounded-lg border border-white/10 bg-[radial-gradient(circle_at_50%_22%,rgba(253,224,71,0.3),rgba(127,29,29,0.32)_46%,rgba(0,0,0,0.4)_100%)]">
            <div className="absolute left-1/2 top-8 h-20 w-40 -translate-x-1/2 rounded-[50%] border border-white/15 bg-black/20" />
            <div className="absolute bottom-4 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full bg-gradient-to-br from-amber-200 via-rose-200 to-blue-200 text-center text-xl font-black leading-[48px] text-slate-950 shadow-[0_0_34px_rgba(253,224,71,0.26)]">
              R
            </div>
          </div>
          <p className="text-xs uppercase tracking-[0.28em] text-amber-100/64">Add-on</p>
          <h3 className="mt-3 text-2xl font-black text-white">Revancha</h3>
          <p className="mt-5 text-sm leading-6 text-white/62">A companion play for a completed Baloto line.</p>
          <div className="mt-6 h-1 rounded-full bg-gradient-to-r from-amber-200 via-rose-200 to-blue-200 opacity-80" />
        </button>
      </div>
    </section>
  );
}
