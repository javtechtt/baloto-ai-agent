import type { PaymentAdapter } from "@/lib/checkout/adapters/types";

const stages = ["Authorizing entry", "Securing checkout", "Issuing reference"];

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const presentationPaymentAdapter: PaymentAdapter = {
  async authorize(_order, _method, onStage) {
    for (const stage of stages) {
      onStage?.(stage);
      await wait(650);
    }

    return { ok: true, stageLog: stages };
  },
};
