"use client";

import { getStageVoiceHelp, normalizePaymentMethod, type JourneySnapshot } from "@/lib/journey/journeyMachine";
import { validateSelection } from "@/lib/games/validation";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import type { ColorId, GameId, GameSelection } from "@/types";
import type { VoiceToolArgs } from "@/lib/voice/types";

const gameIds: GameId[] = ["baloto", "miloto", "colorloto"];
const colorIds: ColorId[] = ["amarillo", "azul", "rojo", "verde", "blanco", "negro"];

function snapshot(): JourneySnapshot {
  const store = useExperienceStore.getState();
  return {
    stage: store.stage,
    checkoutStage: store.checkoutStage,
    activeGame: store.activeGame,
    hasEntries: store.entries.length > 0,
    hasPaymentMethod: Boolean(store.paymentMethod),
  };
}

function guide(message: string, focus?: string) {
  useExperienceStore.setState({
    caption: message,
    hostessState: "guiding",
    agentFocus: focus ?? useExperienceStore.getState().agentFocus,
  });
  return message;
}

export function routeVoiceIntent(name: string, args: VoiceToolArgs) {
  const store = useExperienceStore.getState();

  if (name === "voice_help") {
    return guide(getStageVoiceHelp(snapshot()));
  }

  if (name === "select_game" && args.gameId && gameIds.includes(args.gameId)) {
    store.setActiveGame(args.gameId);
    return `${args.gameId} is open. Say quick pick, choose numbers, or ask for rules.`;
  }

  if (name === "show_rules" && args.gameId && gameIds.includes(args.gameId)) {
    store.setActiveGame(args.gameId);
    return guide("Rules are on screen. I can quick pick, place your numbers, or add the entry when complete.", "rules");
  }

  if (name === "choose_manual_pick") {
    return guide("Tell me your numbers. For Baloto, say five numbers and one Superbalota. For ColorLOTO, say six color and number pairs.", "game-panel");
  }

  if (name === "quick_pick") {
    store.quickPick(args.gameId && gameIds.includes(args.gameId) ? args.gameId : undefined);
    return "A valid quick pick is ready. Say add entry, change numbers, or review entry.";
  }

  if (name === "pick_numbers" && Array.isArray(args.numbers)) {
    const activeGame = store.activeGame;
    if (activeGame === "colorloto") return "For ColorLOTO, tell me color and number pairs.";
    const selection: GameSelection =
      activeGame === "baloto"
        ? {
            gameId: "baloto",
            numbers: args.numbers,
            superbalota: typeof args.superbalota === "number" ? args.superbalota : store.selection.gameId === "baloto" ? store.selection.superbalota : null,
            revancha: store.selection.gameId === "baloto" ? store.selection.revancha : false,
          }
        : { gameId: "miloto", numbers: args.numbers };
    const validation = validateSelection(activeGame, selection);
    if (!validation.valid) return guide(validation.errors[0] ?? "Those picks need adjustment.", "game-panel");
    useExperienceStore.setState({ selection, validation, caption: "Numbers placed on the board.", hostessState: "guiding", agentFocus: "game-panel" });
    return validation.complete ? "The line is complete. Say add entry or change numbers." : validation.errors[0] ?? "Numbers placed.";
  }

  if (name === "set_color_pairs" && Array.isArray(args.pairs)) {
    const pairs = args.pairs
      .filter((pair) => colorIds.includes(pair.color as ColorId) && Number.isFinite(pair.number))
      .map((pair) => ({ color: pair.color as ColorId, number: pair.number }));
    const selection: GameSelection = { gameId: "colorloto", pairs };
    const validation = validateSelection("colorloto", selection);
    if (!validation.valid) return guide(validation.errors[0] ?? "Those pairs need adjustment.", "game-panel");
    useExperienceStore.setState({ activeGame: "colorloto", stage: "game", selection, validation, caption: "ColorLOTO pairs are placed.", hostessState: "guiding", agentFocus: "game-panel" });
    return validation.complete ? "The ColorLOTO line is complete. Say add entry or change pairs." : validation.errors[0] ?? "Pairs placed.";
  }

  if (name === "toggle_revancha" && typeof args.enabled === "boolean") {
    store.toggleRevancha(args.enabled);
    return args.enabled ? "Revancha requested. If the Baloto line is complete, it is now included." : "Revancha removed.";
  }

  if (name === "add_entry") {
    return store.addEntry() ? "Entry added. Say review entry or open checkout." : store.validation.errors[0] ?? "Complete the line first.";
  }

  if (name === "remove_entry") {
    if (typeof args.entryIndex === "number" && args.entryIndex > 0 && store.entries[args.entryIndex - 1]) {
      store.removeEntry(store.entries[args.entryIndex - 1].id);
      return guide(`Entry ${args.entryIndex} removed.`, "entry-review");
    }
    return store.removeLastEntry() ? "Last entry removed." : "There are no entries to remove.";
  }

  if (name === "review_entry") {
    if (store.entries.length === 0) return guide("Add at least one entry first.", "entry-summary");
    store.setStage("entry");
    store.setAgentFocus("entry-review");
    return "Entry review is open. Say open checkout, remove last entry, or add more.";
  }

  if (name === "open_checkout") {
    if (store.entries.length === 0) return guide("Add at least one entry first.", "entry-summary");
    store.startCheckout();
    return "Checkout is open. Say continue to choose payment.";
  }

  if (name === "select_payment_method") {
    const method = normalizePaymentMethod(args.method);
    if (!method) return guide("Choose card, Nequi, Daviplata, PSE, or wallet.", "payment-method");
    if (store.entries.length === 0) return guide("Add at least one entry before payment.", "entry-summary");
    if (store.stage !== "checkout") store.startCheckout();
    store.setCheckoutStage("method");
    store.setPaymentMethod(method);
    return `${methodLabel(method)} selected. Say confirm or continue to complete checkout, or change payment method.`;
  }

  if (name === "confirm_checkout") {
    const started = store.confirmCheckout();
    if (started) return "Confirmed. I am verifying the entry and preparing the reference.";
    return useExperienceStore.getState().caption;
  }

  if (name === "go_back") {
    store.goBack();
    return useExperienceStore.getState().caption;
  }

  if (name === "cancel_checkout") {
    store.cancelCheckout();
    return "Checkout is paused. Your entries remain ready.";
  }

  if (name === "start_over") {
    store.clearSelection();
    useExperienceStore.setState({
      stage: "lobby",
      checkoutStage: "review",
      paymentMethod: null,
      ticketReference: null,
      agentFocus: "game-grid",
      hostessState: "guiding",
      caption: "We are back in the lobby. Say a game name when you are ready.",
    });
    return "We are back in the lobby. Say a game name when you are ready.";
  }

  return getStageVoiceHelp(snapshot());
}

function methodLabel(method: NonNullable<ReturnType<typeof normalizePaymentMethod>>) {
  if (method === "saved-card") return "Card";
  if (method === "pse") return "PSE";
  if (method === "nequi") return "Nequi";
  if (method === "daviplata") return "Daviplata";
  return "Baloto wallet";
}
