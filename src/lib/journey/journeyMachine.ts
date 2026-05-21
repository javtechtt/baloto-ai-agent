"use client";

import type { CheckoutStage, GameId, PaymentMethod, StageId } from "@/types";

export interface JourneySnapshot {
  stage: StageId;
  checkoutStage: CheckoutStage;
  activeGame: GameId;
  hasEntries: boolean;
  hasPaymentMethod: boolean;
}

export type JourneyStep = "welcome" | "game" | "entry-review" | "payment" | "confirmation";

export function getJourneyStep(snapshot: JourneySnapshot): JourneyStep {
  if (snapshot.stage === "checkout" && snapshot.checkoutStage === "confirmed") return "confirmation";
  if (snapshot.stage === "checkout") return "payment";
  if (snapshot.stage === "entry") return "entry-review";
  if (snapshot.stage === "game") return "game";
  return "welcome";
}

export function getStageVoiceHelp(snapshot: JourneySnapshot) {
  const step = getJourneyStep(snapshot);

  if (step === "welcome") {
    return "You can say: Show me Baloto, explain MiLoto, open ColorLOTO, quick pick Baloto, or what can I say.";
  }

  if (step === "game") {
    return "You can say: quick pick, choose numbers 3 9 18 27 41 with Superbalota 12, add Revancha, remove Revancha, add entry, review entry, or start over.";
  }

  if (step === "entry-review") {
    return "You can say: open checkout, remove last entry, add more, go back, or start over.";
  }

  if (step === "payment") {
    if (snapshot.checkoutStage === "review") {
      return "You can say: continue, choose payment, go back, or cancel checkout.";
    }

    if (snapshot.checkoutStage === "method") {
      return "You can say: use card, use Nequi, use Daviplata, use PSE, change payment method, continue, confirm, go back, or cancel checkout.";
    }

    if (snapshot.checkoutStage === "verifying") {
      return "Checkout is being verified. You can say cancel checkout or wait for confirmation.";
    }

    return "You can say: choose payment method, continue, confirm, go back, or cancel checkout.";
  }

  return "You can say: return to lobby, start over, or show me another game.";
}

export function normalizePaymentMethod(value: string | undefined): PaymentMethod | null {
  const normalized = value?.toLowerCase().replace(/\s+/g, "-");
  if (!normalized) return null;

  if (["card", "use-card", "saved-card", "tarjeta"].includes(normalized)) return "saved-card";
  if (["wallet", "baloto-wallet"].includes(normalized)) return "wallet";
  if (["pse", "bank", "bank-transfer"].includes(normalized)) return "pse";
  if (["nequi"].includes(normalized)) return "nequi";
  if (["daviplata", "davi-plata"].includes(normalized)) return "daviplata";
  return null;
}

export function focusForStep(snapshot: JourneySnapshot) {
  const step = getJourneyStep(snapshot);
  if (step === "welcome") return "game-grid";
  if (step === "game") return "game-panel";
  if (step === "entry-review") return "entry-review";
  if (step === "payment" && snapshot.checkoutStage === "method") return "payment-method";
  if (step === "payment") return "checkout";
  return "confirmation";
}
