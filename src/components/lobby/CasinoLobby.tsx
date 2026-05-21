import { CasinoCategoryRail } from "@/components/lobby/CasinoCategoryRail";
import { FeaturedAttraction } from "@/components/lobby/FeaturedAttraction";
import { GameGrid } from "@/components/lobby/GameGrid";
import { HostRecommendations } from "@/components/lobby/HostRecommendations";
import { JackpotDisplay } from "@/components/lobby/JackpotDisplay";
import { LotteryArena } from "@/components/lobby/LotteryArena";
import { PromotionsCarousel } from "@/components/lobby/PromotionsCarousel";
import { WinnersShowcase } from "@/components/lobby/WinnersShowcase";

export function CasinoLobby() {
  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-4 pb-36 pt-20 sm:px-6 lg:px-8 xl:pr-[430px]">
      <div className="pointer-events-none absolute left-1/2 top-20 h-52 w-[min(900px,92vw)] -translate-x-1/2 rounded-[50%] border border-yellow-100/12 bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.22),rgba(37,99,235,0.14)_38%,transparent_72%)] blur-sm" />
      <div className="relative max-w-4xl">
        <div className="inline-flex items-center gap-3 rounded-full border border-yellow-100/25 bg-blue-950/42 px-4 py-2 shadow-[0_0_34px_rgba(250,204,21,0.12)] backdrop-blur-xl">
          <span className="h-2 w-2 rounded-full bg-yellow-300 shadow-[0_0_18px_rgba(250,204,21,0.92)]" />
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-yellow-100/80">Baloto live attraction</p>
        </div>
        <h1 className="mt-7 max-w-4xl text-5xl font-black leading-[0.9] text-white drop-shadow-[0_18px_42px_rgba(0,0,0,0.48)] sm:text-7xl lg:text-8xl">
          Enter the Baloto AI jackpot arena.
        </h1>
        <p className="mt-7 max-w-2xl text-base leading-8 text-blue-50/76 sm:text-lg">
          A realistic avatar concierge leads every step by voice: choose a game, build picks, review entries, select payment, and reach confirmation.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-[0.18em] text-white/65">
          <span className="rounded-full border border-blue-100/20 bg-blue-500/14 px-4 py-2">Voice controlled</span>
          <span className="rounded-full border border-yellow-100/24 bg-yellow-300/14 px-4 py-2">Baloto jackpot energy</span>
          <span className="rounded-full border border-white/15 bg-white/8 px-4 py-2">3D concierge</span>
        </div>
      </div>

      <div className="relative mt-10 space-y-6">
        <LotteryArena />
        <CasinoCategoryRail />
        <FeaturedAttraction />
        <WinnersShowcase />
      </div>

      <div className="relative mt-7 overflow-hidden rounded-[28px] border border-yellow-100/18 bg-[linear-gradient(100deg,rgba(15,59,143,0.78),rgba(250,204,21,0.2),rgba(15,59,143,0.58))] p-4 shadow-[0_28px_90px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,247,178,0.18)]">
        <div className="absolute -right-20 -top-24 h-56 w-56 rounded-full bg-yellow-200/16 blur-3xl" />
        <div className="relative flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-yellow-100/72">Voice concierge runway</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/74">Say &quot;Show me Baloto,&quot; &quot;Pick random numbers,&quot; &quot;Review my entry,&quot; or &quot;Open checkout.&quot;</p>
          </div>
          <p className="max-w-sm rounded-full border border-yellow-100/20 bg-blue-950/38 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-yellow-100/78">
            Ask &quot;what can I say?&quot; anytime
          </p>
        </div>
      </div>

      <div className="relative mt-8 space-y-7">
        <JackpotDisplay />
        <PromotionsCarousel />
        <GameGrid />
        <HostRecommendations />
      </div>
    </main>
  );
}
