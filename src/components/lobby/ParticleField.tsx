"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { useExperienceStore } from "@/lib/store/useExperienceStore";

export function ParticleField() {
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);
  const particles = useMemo(
    () =>
      Array.from({ length: reducedMotion ? 12 : 44 }, (_, index) => ({
        id: index,
        left: `${(index * 29) % 100}%`,
        top: `${(index * 47) % 100}%`,
        delay: (index % 8) * 0.45,
        size: index % 5 === 0 ? "h-1.5 w-1.5" : "h-1 w-1",
        blur: index % 4 === 0 ? "blur-[1px]" : "",
      })),
    [reducedMotion],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className={`absolute rounded-full bg-yellow-100/60 shadow-[0_0_16px_rgba(250,204,21,0.72)] ${particle.size} ${particle.blur}`}
          style={{ left: particle.left, top: particle.top }}
          animate={reducedMotion ? undefined : { y: [-10, -42, -10], x: [-3, 7, -3], opacity: [0.12, 0.72, 0.12] }}
          transition={{ duration: 8 + (particle.id % 5), delay: particle.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <motion.div
        className="absolute bottom-10 left-1/2 h-24 w-[120vw] -translate-x-1/2 bg-gradient-to-r from-transparent via-yellow-100/12 to-transparent blur-2xl"
        animate={reducedMotion ? undefined : { opacity: [0.08, 0.26, 0.08], x: ["-4%", "4%", "-4%"] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      {!reducedMotion && (
        <>
          <FloatingMotif type="chip" label="B" className="left-[7%] top-[22%]" delay={0} />
          <FloatingMotif type="ball" label="43" className="right-[9%] top-[30%]" delay={1.2} />
          <FloatingMotif type="card" label="LIVE" className="left-[13%] bottom-[24%]" delay={0.7} />
          <FloatingMotif type="chip" label="COP" className="right-[16%] bottom-[20%]" delay={1.8} />
          <FloatingMotif type="ball" label="16" className="left-[30%] top-[14%]" delay={2.4} />
          <FloatingMotif type="chip" label="$" className="right-[31%] top-[12%]" delay={3.1} />
        </>
      )}
    </div>
  );
}

function FloatingMotif({
  type,
  label,
  className,
  delay,
}: {
  type: "chip" | "ball" | "card";
  label: string;
  className: string;
  delay: number;
}) {
  const shape =
    type === "card"
      ? "h-14 w-10 rounded-md border-white/20 bg-[linear-gradient(145deg,rgba(255,255,255,0.22),rgba(37,99,235,0.34))]"
      : type === "ball"
        ? "h-11 w-11 rounded-full border-blue-100/25 bg-[radial-gradient(circle_at_35%_30%,#fff7ed,#facc15_34%,#1d4ed8_92%)]"
        : "h-12 w-12 rounded-full border-yellow-100/30 bg-[radial-gradient(circle_at_35%_30%,#fff7ed,#facc15_36%,#1d4ed8_82%)]";

  return (
    <motion.div
      className={`absolute border text-center text-[10px] font-black leading-[44px] text-slate-950 opacity-70 shadow-[0_0_28px_rgba(253,224,71,0.16)] ${shape} ${className}`}
      animate={{ y: [0, -18, 0], rotate: type === "card" ? [-8, 7, -8] : [0, 18, 0], opacity: [0.42, 0.78, 0.42] }}
      transition={{ duration: 7, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {label}
    </motion.div>
  );
}
