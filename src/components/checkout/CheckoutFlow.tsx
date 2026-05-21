"use client";

import { CheckoutReview } from "@/components/checkout/CheckoutReview";
import { ConfirmationTicket } from "@/components/checkout/ConfirmationTicket";
import { PaymentMethodSelect } from "@/components/checkout/PaymentMethodSelect";
import { VerificationStage } from "@/components/checkout/VerificationStage";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function CheckoutFlow() {
  const checkoutStage = useExperienceStore((state) => state.checkoutStage);
  const setCheckoutStage = useExperienceStore((state) => state.setCheckoutStage);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-24 sm:px-6 xl:pr-[420px]">
      <Panel className="w-full rounded-[30px]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(circle_at_50%_0%,rgba(250,204,21,0.2),rgba(37,99,235,0.12),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-yellow-100/70 to-transparent" />
        {checkoutStage === "review" && <CheckoutReview />}
        {checkoutStage === "method" && <PaymentMethodSelect />}
        {checkoutStage === "verifying" && <VerificationStage />}
        {checkoutStage === "confirmed" && <ConfirmationTicket />}
        {checkoutStage === "failed" && (
          <div>
            <h1 className="text-4xl font-black text-white">Checkout needs another pass</h1>
            <p className="mt-3 text-white/60">Please choose a payment method again.</p>
            <Button className="mt-6" onClick={() => setCheckoutStage("method")}>
              Choose method
            </Button>
          </div>
        )}
      </Panel>
    </main>
  );
}
