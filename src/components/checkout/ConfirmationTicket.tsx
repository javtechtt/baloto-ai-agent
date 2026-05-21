"use client";

import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import { formatCOP } from "@/lib/utils/currency";

export function ConfirmationTicket() {
  const reference = useExperienceStore((state) => state.ticketReference);
  const currentOrder = useExperienceStore((state) => state.currentOrder);
  const setStage = useExperienceStore((state) => state.setStage);
  const order = currentOrder();

  return (
    <div className="relative mx-auto max-w-xl overflow-hidden py-6">
      <div className="pointer-events-none absolute -inset-16 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(250,204,21,0.24),rgba(37,99,235,0.18)_42%,transparent_72%)] blur-2xl" />
      {Array.from({ length: 12 }, (_, index) => (
        <motion.span
          key={index}
          className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.8)]"
          animate={{
            x: [0, Math.cos(index) * 240],
            y: [0, Math.sin(index) * 190],
            opacity: [0, 1, 0],
            scale: [0.4, 1.4, 0.3],
          }}
          transition={{ duration: 2, delay: index * 0.05, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
      <p className="relative text-center text-xs uppercase tracking-[0.28em] text-yellow-100/70">Confirmed</p>
      <motion.div
        initial={{ opacity: 0, y: 24, rotateX: 10, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-6 overflow-hidden rounded-[30px] border border-dashed border-yellow-100/38 bg-[linear-gradient(145deg,rgba(255,247,178,0.16),rgba(15,59,143,0.78)_48%,rgba(3,21,64,0.9))] p-6 text-center shadow-[0_32px_110px_rgba(37,99,235,0.24),inset_0_1px_0_rgba(255,255,255,0.14)]"
      >
        <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-yellow-100/80 to-transparent" />
        <span className="pointer-events-none absolute -right-16 -top-20 h-40 w-40 rounded-full bg-yellow-200/14 blur-3xl" />
        <p className="text-sm uppercase tracking-[0.24em] text-white/55">Ticket reference</p>
        <h1 className="mt-4 text-5xl font-black text-white drop-shadow-[0_0_28px_rgba(250,204,21,0.22)]">{reference}</h1>
        <div className="my-6 border-t border-dashed border-white/20" />
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-white/45">Entries</p>
            <p className="mt-1 font-bold text-white">{order.entries.length}</p>
          </div>
          <div>
            <p className="text-white/45">Total</p>
            <p className="mt-1 font-bold text-yellow-100">{formatCOP(order.total)}</p>
          </div>
        </div>
      </motion.div>
      <Button className="mt-6 w-full" onClick={() => setStage("lobby")}>
        Return to lobby
      </Button>
    </div>
  );
}
