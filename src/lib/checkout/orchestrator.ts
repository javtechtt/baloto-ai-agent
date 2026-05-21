import { presentationPaymentAdapter } from "@/lib/checkout/adapters/presentationPaymentAdapter";
import { presentationTicketAdapter } from "@/lib/checkout/adapters/presentationTicketAdapter";
import { assertPresentationSafe } from "@/lib/config/presentation";
import type { PaymentMethod, TicketOrder } from "@/types";

export async function runCheckout(
  order: TicketOrder,
  method: PaymentMethod,
  onStage?: (stage: string) => void,
) {
  assertPresentationSafe();
  const payment = await presentationPaymentAdapter.authorize(order, method, onStage);

  if (!payment.ok) {
    throw new Error("Checkout could not be completed.");
  }

  return presentationTicketAdapter.issue(order);
}
