export type GameId = "baloto" | "miloto" | "colorloto";

export type ColorId = "amarillo" | "azul" | "rojo" | "verde" | "blanco" | "negro";

export type StageId = "lobby" | "game" | "entry" | "checkout";

export type HostessVisualState =
  | "idle"
  | "greeting"
  | "guiding"
  | "listening"
  | "thinking"
  | "speaking"
  | "celebrating"
  | "cautioning";

export type VoiceConnectionState = "inactive" | "connecting" | "live" | "reconnecting" | "error";

export type CheckoutStage = "review" | "method" | "verifying" | "confirmed" | "failed";

export type PaymentMethod = "wallet" | "pse" | "nequi" | "daviplata" | "saved-card";

export interface NumberPoolRule {
  kind: "number-pool";
  count: number;
  min: number;
  max: number;
  allowRepeat: false;
}

export interface SpecialBallRule {
  kind: "special-ball";
  min: number;
  max: number;
}

export interface ColorPairRule {
  kind: "color-pairs";
  count: 6;
  colors: ColorId[];
  numberMin: number;
  numberMax: number;
  allowRepeatColor: true;
  allowRepeatNumber: true;
  allowRepeatPair: false;
}

export type GameRule = NumberPoolRule | SpecialBallRule | ColorPairRule;

export interface GameDefinition {
  id: GameId;
  displayName: string;
  tagline: string;
  rules: GameRule[];
  supportsRevancha: boolean;
}

export interface BalotoSelection {
  gameId: "baloto";
  numbers: number[];
  superbalota: number | null;
  revancha: boolean;
}

export interface MiLotoSelection {
  gameId: "miloto";
  numbers: number[];
}

export interface ColorPair {
  color: ColorId;
  number: number;
}

export interface ColorLotoSelection {
  gameId: "colorloto";
  pairs: ColorPair[];
}

export type GameSelection = BalotoSelection | MiLotoSelection | ColorLotoSelection;

export interface ValidationResult {
  complete: boolean;
  valid: boolean;
  errors: string[];
  remaining: number;
}

export interface TicketEntry {
  id: string;
  gameId: GameId;
  selection: GameSelection;
  displayPrice: number;
  createdAt: string;
}

export interface TicketOrder {
  id: string;
  reference: string | null;
  entries: TicketEntry[];
  total: number;
  status: "building" | "reviewing" | "processing" | "confirmed";
}
