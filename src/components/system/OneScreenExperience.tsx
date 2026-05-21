"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo } from "react";
import { JACKPOTS_COP } from "@/data/jackpots";
import { GAME_PRICES_COP, REVANCHA_PRICE_COP } from "@/data/pricing";
import { audioEngine } from "@/lib/audio/audioEngine";
import { runCheckout } from "@/lib/checkout/orchestrator";
import { COLOR_LOTO_COLORS, gameConfig, gameList } from "@/lib/games/gameConfig";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import type { ColorLotoSelection, GameId, GameSelection, PaymentMethod, StageId, TicketEntry } from "@/types";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const stageLabels: Record<StageId, string> = {
  lobby: "Arrival",
  game: "Build",
  entry: "Review",
  checkout: "Checkout",
};

const paymentLabels: Record<PaymentMethod, string> = {
  "saved-card": "Card",
  pse: "PSE",
  nequi: "Nequi",
  daviplata: "Daviplata",
  wallet: "Wallet",
};

export function OneScreenExperience() {
  const stage = useExperienceStore((state) => state.stage);
  const activeGame = useExperienceStore((state) => state.activeGame);
  const selection = useExperienceStore((state) => state.selection);
  const validation = useExperienceStore((state) => state.validation);
  const entries = useExperienceStore((state) => state.entries);
  const checkoutStage = useExperienceStore((state) => state.checkoutStage);
  const paymentMethod = useExperienceStore((state) => state.paymentMethod);
  const verificationStage = useExperienceStore((state) => state.verificationStage);
  const ticketReference = useExperienceStore((state) => state.ticketReference);
  const voiceState = useExperienceStore((state) => state.voiceState);
  const agentFocus = useExperienceStore((state) => state.agentFocus);
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);

  useCheckoutVerification(checkoutStage);

  const activeJackpot = JACKPOTS_COP.find((item) => item.gameId === activeGame) ?? JACKPOTS_COP[0];
  const total = entries.reduce((sum, entry) => sum + entry.displayPrice, 0);
  const selectedValues = describeSelection(selection);

  return (
    <main className="fixed inset-0 z-10 h-[100svh] w-screen overflow-hidden text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_38%_28%,rgba(255,255,255,0.055),transparent_26%),linear-gradient(90deg,rgba(2,8,23,0.28),transparent_30%,transparent_66%,rgba(2,8,23,0.42))]" />
      <HudFrame stage={stage} activeGame={activeGame} voiceState={voiceState} entries={entries.length} />

      <section className="absolute inset-x-4 bottom-16 top-16 z-10 sm:inset-x-6 sm:bottom-[4.5rem] xl:right-[560px]">
        <AttractionOrbit activeGame={activeGame} focus={agentFocus} />
        <AnimatePresence mode="wait">
          <motion.div
            key={`${stage}-${checkoutStage}-${activeGame}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985, filter: "blur(12px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.012, filter: "blur(10px)" }}
            transition={{ duration: reducedMotion ? 0.12 : 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-full"
          >
            {stage === "checkout" ? (
              <CheckoutHud
                checkoutStage={checkoutStage}
                entries={entries}
                total={total}
                paymentMethod={paymentMethod}
                verificationStage={verificationStage}
                ticketReference={ticketReference}
              />
            ) : (
              <PlayHud
                activeGame={activeGame}
                jackpotAmount={activeJackpot.amount}
                jackpotCadence={activeJackpot.cadence}
                selectedValues={selectedValues}
                selection={selection}
                entryCount={entries.length}
                total={total}
                validationRemaining={validation.remaining}
                stage={stage}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      <VoiceCommandDock stage={stage} checkoutStage={checkoutStage} voiceState={voiceState} />
      <div className="pointer-events-none fixed bottom-4 left-5 z-30 text-[9px] font-black uppercase tracking-[0.24em] text-blue-50/45 sm:left-7">
        18+ Play responsibly
      </div>
    </main>
  );
}

function useCheckoutVerification(checkoutStage: string) {
  useEffect(() => {
    if (checkoutStage !== "verifying") return;
    let cancelled = false;

    async function verify() {
      const store = useExperienceStore.getState();
      if (!store.paymentMethod) {
        store.setCheckoutStage("method");
        return;
      }

      try {
        const result = await runCheckout(store.currentOrder(), store.paymentMethod, (stage) => {
          if (cancelled) return;
          const latest = useExperienceStore.getState();
          latest.setVerificationStage(stage);
          void audioEngine.play("checkout", latest.soundEnabled, latest.volume);
        });
        if (!cancelled) {
          const latest = useExperienceStore.getState();
          latest.confirmTicket(result.reference);
          void audioEngine.play("celebration", latest.soundEnabled, latest.volume);
        }
      } catch {
        if (!cancelled) useExperienceStore.getState().setCheckoutStage("failed");
      }
    }

    void verify();
    return () => {
      cancelled = true;
    };
  }, [checkoutStage]);
}

function HudFrame({
  stage,
  activeGame,
  voiceState,
  entries,
}: {
  stage: StageId;
  activeGame: GameId;
  voiceState: string;
  entries: number;
}) {
  return (
    <header className="pointer-events-none absolute inset-x-4 top-3 z-30 sm:inset-x-6">
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full border border-yellow-100/30 bg-yellow-200/16 text-sm font-black text-yellow-100 shadow-[0_0_32px_rgba(250,204,21,0.18)] backdrop-blur-md">
            B
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-[0.28em] text-blue-100/58">Baloto AI Host</div>
            <div className="truncate text-sm font-black uppercase tracking-[0.16em] text-white/90">{gameConfig[activeGame].displayName}</div>
          </div>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <HudChip label="Stage" value={stageLabels[stage]} />
          <HudChip label="Entries" value={String(entries)} />
          <HudChip label="Voice" value={voiceState === "live" ? "Live" : voiceState} live={voiceState === "live"} />
        </div>
      </div>
      <div className="mt-3 h-px w-full bg-gradient-to-r from-yellow-100/0 via-yellow-100/34 to-blue-100/0" />
      <div className="absolute left-0 top-14 h-12 w-px bg-gradient-to-b from-yellow-100/28 to-transparent" />
      <div className="absolute right-0 top-14 h-12 w-px bg-gradient-to-b from-blue-100/28 to-transparent" />
    </header>
  );
}

function HudChip({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-right shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md">
      <span className="mr-2 text-[9px] font-black uppercase tracking-[0.2em] text-blue-100/45">{label}</span>
      <span className={`text-[11px] font-black uppercase tracking-[0.14em] ${live ? "text-emerald-200" : "text-white/82"}`}>{value}</span>
    </div>
  );
}

function AttractionOrbit({ activeGame, focus }: { activeGame: GameId; focus: string | null }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      <motion.div
        className="absolute left-[52%] top-1/2 h-[min(62vh,640px)] w-[min(62vh,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/8"
        animate={{ rotate: 360 }}
        transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute left-[52%] top-1/2 h-[min(42vh,420px)] w-[min(42vh,420px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-yellow-100/14"
        animate={{ rotate: -360 }}
        transition={{ duration: 29, repeat: Infinity, ease: "linear" }}
      />
      {gameList.map((game, index) => {
        const active = game.id === activeGame;
        const angle = (index / gameList.length) * Math.PI * 2 - 0.35;
        return (
          <motion.div
            key={game.id}
            className={`absolute left-[52%] top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-center shadow-[0_0_48px_rgba(250,204,21,0.14)] ${
              active
                ? "border-yellow-100/60 bg-[radial-gradient(circle_at_35%_28%,#fff7d6,#facc15_35%,#0f3b8f_86%)] text-blue-950"
                : "border-white/16 bg-blue-950/18 text-blue-50/72 backdrop-blur-sm"
            }`}
            animate={{
              x: Math.cos(angle) * (active ? 250 : 218),
              y: Math.sin(angle) * (active ? 165 : 142),
              scale: active || focus === "game-panel" ? [1, 1.07, 1] : [0.82, 0.9, 0.82],
              opacity: active ? 0.98 : 0.44,
            }}
            transition={{ duration: active ? 2.4 : 6.5 + index, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="px-2 text-[10px] font-black uppercase leading-tight tracking-[0.1em]">{game.displayName}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

function PlayHud({
  activeGame,
  jackpotAmount,
  jackpotCadence,
  selectedValues,
  selection,
  entryCount,
  total,
  validationRemaining,
  stage,
}: {
  activeGame: GameId;
  jackpotAmount: number;
  jackpotCadence: string;
  selectedValues: string[];
  selection: GameSelection;
  entryCount: number;
  total: number;
  validationRemaining: number;
  stage: StageId;
}) {
  const status = stage === "entry" ? "Review" : validationRemaining === 0 ? "Ready" : "Awaiting voice";

  return (
    <div className="relative h-full">
      <div className="absolute left-0 top-[9%] z-10 w-[min(36rem,60vw)]">
        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-100/64">{jackpotCadence}</div>
        <h1 className="mt-2 text-[clamp(1.85rem,4vw,3.65rem)] font-black uppercase leading-[0.9] tracking-[0.02em] text-white/92">
          {gameConfig[activeGame].displayName}
        </h1>
        <motion.div
          className="mt-3 inline-flex items-baseline gap-2 border-l border-yellow-100/32 bg-gradient-to-r from-yellow-100/10 to-transparent px-4 py-2 backdrop-blur-sm"
          animate={{ opacity: [0.82, 1, 0.82], x: [0, 6, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-[10px] font-black uppercase tracking-[0.22em] text-blue-100/58">Jackpot</span>
          <span className="text-[clamp(1.4rem,2.7vw,2.5rem)] font-black leading-none text-yellow-100">{money.format(jackpotAmount)}</span>
        </motion.div>
      </div>

      <div className="absolute bottom-[16%] left-0 z-10 flex flex-wrap gap-2">
        <HudMetric label="State" value={status} active={validationRemaining === 0 || stage === "entry"} />
        <HudMetric label="Entries" value={String(entryCount)} active={entryCount > 0} />
        <HudMetric label="Total" value={money.format(total)} active={total > 0} />
        {selection.gameId === "baloto" && <HudMetric label="Revancha" value={selection.revancha ? `+${money.format(REVANCHA_PRICE_COP)}` : "Off"} active={selection.revancha} />}
      </div>

      <NumberChamber selection={selection} values={selectedValues} price={GAME_PRICES_COP[activeGame]} />
    </div>
  );
}

function NumberChamber({ selection, values, price }: { selection: GameSelection; values: string[]; price: number }) {
  const displayValues = values.length > 0 ? values : ["VOICE", "READY", "AI", "HOST"];
  return (
    <div className="absolute left-[52%] top-1/2 z-10 aspect-square w-[min(47vh,470px,76vw)] -translate-x-1/2 -translate-y-1/2">
      <motion.div
        className="absolute inset-0 rounded-full border border-yellow-100/20 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.12),rgba(37,99,235,0.16)_42%,transparent_72%)] shadow-[0_0_80px_rgba(250,204,21,0.13),inset_0_0_62px_rgba(255,255,255,0.045)]"
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      />
      <div className="absolute inset-[18%] rounded-full border border-white/10 bg-blue-950/10 backdrop-blur-[1px]" />
      {displayValues.map((value, index) => {
        const angle = (index / displayValues.length) * Math.PI * 2 - Math.PI / 2;
        const empty = values.length === 0;
        return (
          <motion.div
            key={`${value}-${index}`}
            className={`absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[11px] font-black shadow-[0_12px_34px_rgba(0,0,0,0.24)] ${
              empty
                ? "border-blue-100/16 bg-white/8 text-blue-50/54 backdrop-blur"
                : "border-white/45 bg-[radial-gradient(circle_at_35%_28%,#fff,#fde047_38%,#2563eb_88%)] text-blue-950"
            }`}
            animate={{
              x: Math.cos(angle) * 132,
              y: Math.sin(angle) * 118,
              scale: empty ? [0.86, 0.94, 0.86] : [1, 1.07, 1],
            }}
            transition={{ duration: 3.8 + index * 0.15, repeat: Infinity, ease: "easeInOut" }}
          >
            {value}
          </motion.div>
        );
      })}
      <div className="absolute left-1/2 top-1/2 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-yellow-100/30 bg-yellow-200/18 text-center text-yellow-50 shadow-[0_0_72px_rgba(250,204,21,0.22)] backdrop-blur-md">
        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-50/62">Line</span>
        <span className="-mt-7 text-sm font-black">{money.format(price)}</span>
      </div>
      {selection.gameId === "colorloto" && <ColorLegend selection={selection} />}
    </div>
  );
}

function ColorLegend({ selection }: { selection: ColorLotoSelection }) {
  return (
    <div className="absolute inset-x-0 -bottom-2 flex justify-center gap-1.5">
      {COLOR_LOTO_COLORS.map((color) => (
        <span
          key={color}
          className={`h-2.5 w-2.5 rounded-full border border-white/30 ${selection.pairs.some((pair) => pair.color === color) ? "opacity-100" : "opacity-35"}`}
          style={{ background: colorToCss(color) }}
        />
      ))}
    </div>
  );
}

function CheckoutHud({
  checkoutStage,
  entries,
  total,
  paymentMethod,
  verificationStage,
  ticketReference,
}: {
  checkoutStage: string;
  entries: TicketEntry[];
  total: number;
  paymentMethod: PaymentMethod | null;
  verificationStage: string;
  ticketReference: string | null;
}) {
  const title =
    checkoutStage === "confirmed"
      ? "Confirmed"
      : checkoutStage === "verifying"
        ? "Verifying"
        : checkoutStage === "method"
          ? "Payment"
          : "Review";
  const status = checkoutStage === "verifying" ? verificationStage || "Processing" : ticketReference ?? (paymentMethod ? paymentLabels[paymentMethod] : "Listening");

  return (
    <div className="relative h-full">
      <div className="absolute left-0 top-[11%] z-10">
        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-100/64">Checkout</div>
        <h1 className="mt-2 text-[clamp(1.9rem,4.2vw,3.8rem)] font-black uppercase leading-[0.9] tracking-[0.02em] text-white/92">{title}</h1>
        <div className="mt-4 inline-flex border-l border-yellow-100/32 bg-gradient-to-r from-white/10 to-transparent px-4 py-2 backdrop-blur-sm">
          <span className="text-lg font-black text-yellow-100">{status}</span>
        </div>
      </div>

      <div className="absolute bottom-[16%] left-0 z-10 flex flex-wrap gap-2">
        <HudMetric label="Entries" value={String(entries.length)} active />
        <HudMetric label="Total" value={money.format(total)} active={total > 0} />
        <HudMetric label="Method" value={paymentMethod ? paymentLabels[paymentMethod] : "Voice"} active={Boolean(paymentMethod)} />
      </div>

      <PaymentChamber checkoutStage={checkoutStage} total={total} paymentMethod={paymentMethod} ticketReference={ticketReference} />
    </div>
  );
}

function PaymentChamber({
  checkoutStage,
  total,
  paymentMethod,
  ticketReference,
}: {
  checkoutStage: string;
  total: number;
  paymentMethod: PaymentMethod | null;
  ticketReference: string | null;
}) {
  return (
    <div className="absolute left-[52%] top-1/2 z-10 aspect-square w-[min(47vh,470px,76vw)] -translate-x-1/2 -translate-y-1/2">
      <motion.div
        className="absolute inset-0 rounded-full border border-yellow-100/24 bg-[radial-gradient(circle_at_50%_34%,rgba(255,255,255,0.15),rgba(250,204,21,0.14)_35%,rgba(37,99,235,0.24)_66%,transparent_78%)] shadow-[0_0_86px_rgba(250,204,21,0.16),inset_0_0_66px_rgba(255,255,255,0.05)]"
        animate={{ rotate: checkoutStage === "verifying" ? 360 : 0, scale: checkoutStage === "confirmed" ? [1, 1.055, 1] : [0.98, 1.01, 0.98] }}
        transition={{ rotate: { duration: 5.8, repeat: Infinity, ease: "linear" }, scale: { duration: 1.8, repeat: Infinity, ease: "easeInOut" } }}
      />
      <div className="absolute inset-[18%] grid place-items-center rounded-full border border-white/10 bg-blue-950/18 text-center backdrop-blur-md">
        <div>
          <div className="text-[9px] font-black uppercase tracking-[0.22em] text-blue-100/58">{checkoutStage === "confirmed" ? "Reference" : "Voice method"}</div>
          <div className="mt-2 text-xl font-black text-yellow-100">{ticketReference ?? paymentLabels[paymentMethod ?? "wallet"]}</div>
          <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-50/54">{money.format(total)}</div>
        </div>
      </div>
      {["Card", "PSE", "Nequi", "Davi"].map((label, index) => {
        const active = paymentMethod ? label.toLowerCase().startsWith(paymentLabels[paymentMethod].slice(0, 4).toLowerCase()) : false;
        const angle = (index / 4) * Math.PI * 2 - 0.4;
        return (
          <motion.div
            key={label}
            className={`absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[10px] font-black uppercase ${
              active ? "border-yellow-100/70 bg-yellow-300 text-blue-950" : "border-white/16 bg-white/8 text-blue-50/56 backdrop-blur"
            }`}
            animate={{ x: Math.cos(angle) * 132, y: Math.sin(angle) * 114, scale: active ? [1, 1.1, 1] : 0.9 }}
            transition={{ duration: 2.2, repeat: active ? Infinity : 0, ease: "easeInOut" }}
          >
            {label}
          </motion.div>
        );
      })}
    </div>
  );
}

function HudMetric({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <div className={`border-l px-3 py-1.5 backdrop-blur-sm ${active ? "border-yellow-100/42 bg-yellow-100/10" : "border-blue-100/16 bg-white/[0.035]"}`}>
      <div className="text-[8px] font-black uppercase tracking-[0.22em] text-blue-50/45">{label}</div>
      <div className="mt-0.5 text-xs font-black uppercase tracking-[0.08em] text-white/86">{value}</div>
    </div>
  );
}

function VoiceCommandDock({ stage, checkoutStage, voiceState }: { stage: StageId; checkoutStage: string; voiceState: string }) {
  const phrases = useMemo(() => {
    if (stage === "checkout" && checkoutStage === "method") return ["Use card", "Use PSE", "Use Nequi", "Use Daviplata", "Confirm"];
    if (stage === "checkout") return ["Continue", "Confirm", "Go back", "Start over"];
    if (stage === "entry") return ["Open checkout", "Remove last entry", "Add more"];
    if (stage === "game") return ["Quick pick", "Choose numbers", "Add entry", "Review entry"];
    return ["Show Baloto", "Show MiLoto", "Show ColorLOTO", "Quick pick"];
  }, [stage, checkoutStage]);

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 w-[min(780px,calc(100vw-2rem))] -translate-x-1/2 xl:left-[calc((100vw-560px)/2)]">
      <div className="flex items-center gap-2 overflow-hidden rounded-full border border-white/10 bg-white/[0.055] px-3 py-2 text-[11px] text-blue-50/70 shadow-[0_18px_48px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-xl">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${voiceState === "live" ? "bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.8)]" : "bg-yellow-200"}`} />
        <span className="shrink-0 text-[9px] font-black uppercase tracking-[0.22em] text-yellow-100/72">Voice</span>
        <div className="min-w-0 overflow-hidden">
          <motion.div className="flex gap-2 whitespace-nowrap" animate={{ x: ["0%", "-18%", "0%"] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}>
            {phrases.concat(phrases).map((phrase, index) => (
              <span key={`${phrase}-${index}`} className="rounded-full bg-blue-950/18 px-3 py-1 font-bold">
                {phrase}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function describeSelection(selection: GameSelection) {
  if (selection.gameId === "colorloto") return selection.pairs.map((pair) => `${pair.color.slice(0, 1).toUpperCase()}${pair.number}`);
  const numbers = selection.numbers.map(String);
  if (selection.gameId === "baloto" && selection.superbalota) numbers.push(`S${selection.superbalota}`);
  return numbers;
}

function colorToCss(color: string) {
  if (color === "amarillo") return "#facc15";
  if (color === "azul") return "#2563eb";
  if (color === "rojo") return "#ef4444";
  if (color === "verde") return "#22c55e";
  if (color === "negro") return "#020617";
  return "#f8fafc";
}
