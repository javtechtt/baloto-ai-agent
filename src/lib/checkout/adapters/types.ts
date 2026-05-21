import type { PaymentMethod, TicketOrder } from "@/types";

export interface PaymentResult {
  ok: boolean;
  stageLog: string[];
}

export interface PaymentAdapter {
  authorize(order: TicketOrder, method: PaymentMethod, onStage?: (stage: string) => void): Promise<PaymentResult>;
}

export interface TicketAdapter {
  issue(order: TicketOrder): Promise<{ reference: string }>;
}
