"use client";

import { create } from "zustand";
import { gameConfig } from "@/lib/games/gameConfig";
import { priceSelection, totalEntries } from "@/lib/games/pricing";
import { quickPickSelection } from "@/lib/games/quickPick";
import { validateSelection } from "@/lib/games/validation";
import { createId } from "@/lib/utils/id";
import type {
  BalotoSelection,
  CheckoutStage,
  ColorId,
  GameId,
  GameSelection,
  HostessVisualState,
  PaymentMethod,
  StageId,
  TicketEntry,
  TicketOrder,
  ValidationResult,
  VoiceConnectionState,
} from "@/types";

function initialSelection(gameId: GameId): GameSelection {
  if (gameId === "baloto") return { gameId, numbers: [], superbalota: null, revancha: false };
  if (gameId === "miloto") return { gameId, numbers: [] };
  return { gameId, pairs: [] };
}

function createOrder(entries: TicketEntry[], reference: string | null = null): TicketOrder {
  return {
    id: "order-active",
    reference,
    entries,
    total: totalEntries(entries),
    status: reference ? "confirmed" : "building",
  };
}

export interface ExperienceState {
  stage: StageId;
  activeGame: GameId;
  selection: GameSelection;
  validation: ValidationResult;
  entries: TicketEntry[];
  hostessState: HostessVisualState;
  voiceState: VoiceConnectionState;
  voiceOutputLevel: number;
  caption: string;
  agentFocus: string | null;
  checkoutStage: CheckoutStage;
  paymentMethod: PaymentMethod | null;
  verificationStage: string;
  ticketReference: string | null;
  soundEnabled: boolean;
  volume: number;
  reducedMotion: boolean;
  setStage: (stage: StageId) => void;
  setActiveGame: (gameId: GameId) => void;
  toggleNumber: (number: number) => void;
  setSuperbalota: (number: number) => void;
  toggleRevancha: (enabled: boolean) => void;
  setColorPair: (slot: number, color: ColorId, number: number) => void;
  quickPick: (gameId?: GameId) => void;
  clearSelection: () => void;
  addEntry: () => boolean;
  removeEntry: (id: string) => void;
  currentOrder: () => TicketOrder;
  startCheckout: () => void;
  setCheckoutStage: (stage: CheckoutStage) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  confirmCheckout: () => boolean;
  goBack: () => void;
  cancelCheckout: () => void;
  removeLastEntry: () => boolean;
  setAgentFocus: (focus: string | null) => void;
  setVerificationStage: (stage: string) => void;
  confirmTicket: (reference: string) => void;
  setHostessState: (state: HostessVisualState) => void;
  setVoiceState: (state: VoiceConnectionState) => void;
  setVoiceOutputLevel: (level: number) => void;
  setCaption: (caption: string) => void;
  appendCaption: (delta: string) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  setReducedMotion: (reduced: boolean) => void;
}

const defaultSelection = initialSelection("baloto");

export const useExperienceStore = create<ExperienceState>((set, get) => ({
  stage: "lobby",
  activeGame: "baloto",
  selection: defaultSelection,
  validation: validateSelection("baloto", defaultSelection),
  entries: [],
  hostessState: "greeting",
  voiceState: "inactive",
  voiceOutputLevel: 0,
  caption: "Welcome to the Baloto lounge. I can guide picks, rules, and checkout.",
  agentFocus: "game-grid",
  checkoutStage: "review",
  paymentMethod: null,
  verificationStage: "",
  ticketReference: null,
  soundEnabled: true,
  volume: 0.35,
  reducedMotion: false,
  setStage: (stage) => set({ stage }),
  setActiveGame: (gameId) => {
    const selection = initialSelection(gameId);
    set({
      activeGame: gameId,
      selection,
      validation: validateSelection(gameId, selection),
      stage: "game",
      hostessState: "speaking",
      agentFocus: "game-panel",
      caption: `${gameConfig[gameId].displayName} is ready. I will keep the rules clear while you choose.`,
    });
  },
  toggleNumber: (number) => {
    const { selection, activeGame } = get();
    if (selection.gameId === "colorloto") return;
    const rule = gameConfig[activeGame].rules.find((item) => item.kind === "number-pool");
    if (!rule || rule.kind !== "number-pool") return;
    const numbers = selection.numbers.includes(number)
      ? selection.numbers.filter((item) => item !== number)
      : [...selection.numbers, number].slice(0, rule.count).sort((a, b) => a - b);
    const nextSelection = { ...selection, numbers } as GameSelection;
    set({ selection: nextSelection, validation: validateSelection(activeGame, nextSelection) });
  },
  setSuperbalota: (number) => {
    const { selection } = get();
    if (selection.gameId !== "baloto") return;
    const nextSelection: BalotoSelection = { ...selection, superbalota: number };
    set({ selection: nextSelection, validation: validateSelection("baloto", nextSelection) });
  },
  toggleRevancha: (enabled) => {
    const { selection } = get();
    if (selection.gameId !== "baloto") return;
    const complete = validateSelection("baloto", { ...selection, revancha: false }).complete;
    const nextSelection: BalotoSelection = { ...selection, revancha: enabled && complete };
    set({
      selection: nextSelection,
      validation: validateSelection("baloto", nextSelection),
      hostessState: enabled && !complete ? "cautioning" : "speaking",
      agentFocus: "revancha",
      caption: enabled && !complete ? "Complete Baloto first, then Revancha can join the same line." : "Revancha is set for this Baloto line.",
    });
  },
  setColorPair: (slot, color, number) => {
    const { selection } = get();
    if (selection.gameId !== "colorloto") return;
    const pairs = [...selection.pairs];
    pairs[slot] = { color, number };
    const nextSelection: GameSelection = { ...selection, pairs: pairs.filter(Boolean).slice(0, 6) };
    set({ selection: nextSelection, validation: validateSelection("colorloto", nextSelection) });
  },
  quickPick: (gameId) => {
    const activeGame = gameId ?? get().activeGame;
    const selection = quickPickSelection(activeGame);
    set({
      activeGame,
      selection,
      validation: validateSelection(activeGame, selection),
      stage: "game",
      hostessState: "thinking",
      agentFocus: "game-panel",
      caption: "Quick pick is arranged. Review it or add it to your entry.",
    });
    window.setTimeout(() => get().setHostessState("speaking"), 500);
  },
  clearSelection: () => {
    const selection = initialSelection(get().activeGame);
    set({ selection, validation: validateSelection(get().activeGame, selection), caption: "The current line is cleared." });
  },
  addEntry: () => {
    const { selection, activeGame } = get();
    const validation = validateSelection(activeGame, selection);
    if (!validation.complete) {
      set({ validation, hostessState: "cautioning", caption: validation.errors[0] ?? "Complete the line before adding it." });
      return false;
    }

    const entry: TicketEntry = {
      id: createId("entry"),
      gameId: activeGame,
      selection,
      displayPrice: priceSelection(selection),
      createdAt: new Date().toISOString(),
    };
    const selectionReset = initialSelection(activeGame);
    set((state) => ({
      entries: [...state.entries, entry],
      selection: selectionReset,
      validation: validateSelection(activeGame, selectionReset),
      hostessState: "speaking",
      agentFocus: "entry-summary",
      caption: "Entry added. You can build another line or continue to review.",
    }));
    return true;
  },
  removeEntry: (id) => set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) })),
  removeLastEntry: () => {
    const entries = get().entries;
    if (entries.length === 0) {
      set({ hostessState: "cautioning", caption: "There are no entries to remove." });
      return false;
    }
    const nextEntries = entries.slice(0, -1);
    set({
      entries: nextEntries,
      agentFocus: "entry-review",
      hostessState: "guiding",
      caption: "The last entry has been removed.",
    });
    return true;
  },
  currentOrder: () => createOrder(get().entries, get().ticketReference),
  startCheckout: () => set({ stage: "checkout", checkoutStage: "review", agentFocus: "checkout", hostessState: "guiding", caption: "Let us review every line before confirmation." }),
  setCheckoutStage: (checkoutStage) => set({ checkoutStage, agentFocus: checkoutStage === "method" ? "payment-method" : "checkout", hostessState: "guiding" }),
  setPaymentMethod: (paymentMethod) =>
    set({
      paymentMethod,
      checkoutStage: "method",
      agentFocus: `payment-${paymentMethod}`,
      hostessState: "guiding",
      caption: "Payment method selected. Say confirm or continue when you are ready.",
    }),
  confirmCheckout: () => {
    const { stage, checkoutStage, entries, paymentMethod } = get();
    if (entries.length === 0) {
      set({ hostessState: "cautioning", caption: "Add an entry before checkout." });
      return false;
    }
    if (stage !== "checkout") {
      set({ stage: "checkout", checkoutStage: "review", agentFocus: "checkout", hostessState: "guiding", caption: "Checkout is open. Say continue to choose payment." });
      return false;
    }
    if (checkoutStage === "review") {
      set({ checkoutStage: "method", agentFocus: "payment-method", hostessState: "guiding", caption: "Choose a payment method by saying card, Nequi, Daviplata, or PSE." });
      return false;
    }
    if (!paymentMethod) {
      set({ checkoutStage: "method", agentFocus: "payment-method", hostessState: "cautioning", caption: "Choose a payment method first: card, Nequi, Daviplata, or PSE." });
      return false;
    }
    set({ checkoutStage: "verifying", agentFocus: "checkout", hostessState: "thinking", caption: "Confirming your entry now." });
    return true;
  },
  goBack: () => {
    const { stage, checkoutStage } = get();
    if (stage === "checkout" && checkoutStage === "method") {
      set({ checkoutStage: "review", agentFocus: "checkout", hostessState: "guiding", caption: "Back to entry review." });
      return;
    }
    if (stage === "checkout") {
      set({ stage: "entry", checkoutStage: "review", agentFocus: "entry-review", hostessState: "guiding", caption: "Back to your entries." });
      return;
    }
    if (stage === "entry") {
      set({ stage: "game", agentFocus: "game-panel", hostessState: "guiding", caption: "Back to the game floor." });
      return;
    }
    set({ stage: "lobby", agentFocus: "game-grid", hostessState: "guiding", caption: "Back to the lobby." });
  },
  cancelCheckout: () => set({ stage: "entry", checkoutStage: "review", paymentMethod: null, agentFocus: "entry-review", hostessState: "guiding", caption: "Checkout is paused. Your entries remain ready." }),
  setVerificationStage: (verificationStage) => set({ verificationStage, hostessState: "thinking" }),
  confirmTicket: (ticketReference) => set({ ticketReference, checkoutStage: "confirmed", agentFocus: "confirmation", hostessState: "celebrating", caption: "Your reference is ready. Keep it close for draw time." }),
  setHostessState: (hostessState) => set({ hostessState }),
  setVoiceState: (voiceState) => set({ voiceState }),
  setVoiceOutputLevel: (voiceOutputLevel) => set({ voiceOutputLevel: Math.max(0, Math.min(1, voiceOutputLevel)) }),
  setCaption: (caption) => set({ caption }),
  appendCaption: (delta) => set((state) => ({ caption: `${state.caption}${delta}`.slice(-360) })),
  setAgentFocus: (agentFocus) => set({ agentFocus }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setVolume: (volume) => set({ volume }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}));
