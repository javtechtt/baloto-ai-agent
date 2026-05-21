"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { runCheckout } from "@/lib/checkout/orchestrator";
import { audioEngine } from "@/lib/audio/audioEngine";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

const drawBalls = [4, 11, 18, 27, 34, 43];

export function VerificationStage() {
  const paymentMethod = useExperienceStore((state) => state.paymentMethod);
  const currentOrder = useExperienceStore((state) => state.currentOrder);
  const setVerificationStage = useExperienceStore((state) => state.setVerificationStage);
  const confirmTicket = useExperienceStore((state) => state.confirmTicket);
  const setCheckoutStage = useExperienceStore((state) => state.setCheckoutStage);
  const soundEnabled = useExperienceStore((state) => state.soundEnabled);
  const volume = useExperienceStore((state) => state.volume);
  const verificationStage = useExperienceStore((state) => state.verificationStage);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!paymentMethod) {
        setCheckoutStage("method");
        return;
      }

      try {
        const result = await runCheckout(currentOrder(), paymentMethod, (stage) => {
          if (!cancelled) {
            setVerificationStage(stage);
            void audioEngine.play("checkout", soundEnabled, volume);
          }
        });
        if (!cancelled) {
          confirmTicket(result.reference);
          void audioEngine.play("celebration", soundEnabled, volume);
        }
      } catch {
        if (!cancelled) setCheckoutStage("failed");
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [confirmTicket, currentOrder, paymentMethod, setCheckoutStage, setVerificationStage, soundEnabled, volume]);

  return (
    <div className="relative min-h-[470px] overflow-hidden py-10 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[min(640px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.24),rgba(37,99,235,0.2)_38%,transparent_72%)] blur-2xl" />
      <p className="relative text-xs uppercase tracking-[0.28em] text-yellow-100/70">Verification draw</p>
      <h1 className="relative mt-3 text-4xl font-black text-white">{verificationStage || "Preparing entry chamber"}</h1>
      <div className="relative mx-auto mt-8 aspect-square w-[min(360px,82vw)]">
        <motion.div
          className="absolute inset-0 rounded-full border border-yellow-100/24 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.18),rgba(37,99,235,0.22)_46%,rgba(3,21,64,0.58)_74%)] shadow-[inset_0_0_80px_rgba(255,255,255,0.08),0_0_90px_rgba(250,204,21,0.18)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />
        {drawBalls.map((ball, index) => (
          <motion.span
            key={ball}
            className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full border-4 border-white/30 bg-[radial-gradient(circle_at_35%_28%,#fff,#facc15_38%,#2563eb_86%)] text-center text-base font-black leading-[48px] text-blue-950 shadow-[0_0_28px_rgba(250,204,21,0.22)]"
            animate={{
              x: [Math.cos(index) * 92, Math.cos(index + 1.4) * 118, Math.cos(index) * 92],
              y: [Math.sin(index) * 82, Math.sin(index + 1.4) * 106, Math.sin(index) * 82],
              rotate: [0, 180, 360],
            }}
            transition={{ duration: 3.8 + index * 0.3, repeat: Infinity, ease: "easeInOut" }}
          >
            {ball}
          </motion.span>
        ))}
        <motion.div
          className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_35%,#fff7ed,#facc15_38%,#0f3b8f_82%)] shadow-[0_0_90px_rgba(250,204,21,0.34)]"
          animate={{ scale: [0.9, 1.06, 0.9], opacity: [0.72, 1, 0.72] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <p className="relative mx-auto mt-8 max-w-xl text-sm leading-6 text-blue-50/66">The entry is being verified and reference details are being prepared.</p>
    </div>
  );
}
