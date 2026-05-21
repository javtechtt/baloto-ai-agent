"use client";

import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { cn } from "@/lib/utils/cn";
import type { PaymentMethod } from "@/types";

const methods: Array<{ id: PaymentMethod; title: string; detail: string }> = [
  { id: "saved-card", title: "Card", detail: "Tokenized payment method" },
  { id: "nequi", title: "Nequi", detail: "Mobile wallet approval" },
  { id: "daviplata", title: "Daviplata", detail: "Mobile balance approval" },
  { id: "pse", title: "PSE", detail: "Bank transfer path" },
  { id: "wallet", title: "Baloto wallet", detail: "Fast balance confirmation" },
];

export function PaymentMethodSelect() {
  const setPaymentMethod = useExperienceStore((state) => state.setPaymentMethod);
  const setCheckoutStage = useExperienceStore((state) => state.setCheckoutStage);
  const confirmCheckout = useExperienceStore((state) => state.confirmCheckout);
  const paymentMethod = useExperienceStore((state) => state.paymentMethod);
  const agentFocus = useExperienceStore((state) => state.agentFocus);

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.28em] text-amber-100/60">Payment</p>
      <h1 className="mt-3 text-4xl font-black text-white">Select method</h1>
      <p className="mt-3 text-sm leading-6 text-white/58">Say &quot;use card,&quot; &quot;use Nequi,&quot; &quot;use Daviplata,&quot; or &quot;use PSE,&quot; then say &quot;confirm.&quot;</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {methods.map((method) => (
          <button
            key={method.id}
            onClick={() => setPaymentMethod(method.id)}
            className={cn(
              "relative overflow-hidden rounded-lg border bg-[linear-gradient(145deg,rgba(255,244,214,0.08),rgba(0,0,0,0.22))] p-5 text-left transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",
              paymentMethod === method.id ? "border-amber-200 bg-amber-200/12 shadow-[0_0_44px_rgba(251,191,36,0.2)]" : "border-white/10 hover:-translate-y-1 hover:border-amber-100/42 hover:bg-white/[0.09]",
              agentFocus === `payment-${method.id}` && "ring-2 ring-amber-200/60",
            )}
          >
            <span className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-amber-200/10 blur-2xl" />
            <span className="text-lg font-black text-white">{method.title}</span>
            <span className="mt-2 block text-sm text-white/58">{method.detail}</span>
            {paymentMethod === method.id && <span className="mt-3 block text-xs font-bold uppercase tracking-[0.18em] text-amber-100">Selected by hostess</span>}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button onClick={() => setCheckoutStage("review")} className="rounded-lg px-4 py-3 text-sm font-semibold text-white/65 hover:bg-white/10 hover:text-white">
          Back to review
        </button>
        <button
          onClick={() => confirmCheckout()}
          disabled={!paymentMethod}
          className="rounded-lg bg-amber-300 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Confirm
        </button>
      </div>
    </div>
  );
}
