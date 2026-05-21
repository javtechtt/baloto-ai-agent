import { createTicketReference } from "@/lib/checkout/reference";
import type { TicketAdapter } from "@/lib/checkout/adapters/types";

export const presentationTicketAdapter: TicketAdapter = {
  async issue() {
    return { reference: createTicketReference() };
  },
};
