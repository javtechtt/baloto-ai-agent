import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface GlowCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  active?: boolean;
}

export function GlowCard({ children, className, active, ...props }: GlowCardProps) {
  return (
    <button
      className={cn(
        "group relative min-h-[230px] overflow-hidden rounded-lg border border-white/10 bg-[linear-gradient(145deg,rgba(255,244,214,0.09),rgba(255,255,255,0.035)_48%,rgba(127,29,29,0.12))] p-5 text-left transition duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",
        "hover:-translate-y-1.5 hover:border-amber-100/45 hover:bg-white/[0.09] hover:shadow-[0_30px_110px_rgba(127,29,29,0.24),0_0_80px_rgba(251,191,36,0.1)]",
        active && "border-amber-200/60 bg-amber-200/10 shadow-[0_28px_90px_rgba(251,191,36,0.16)]",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/80 to-transparent opacity-60" />
      <span className="pointer-events-none absolute -right-16 -top-20 h-40 w-40 rounded-full bg-red-300/10 blur-2xl transition duration-500 group-hover:bg-red-300/18" />
      <span className="pointer-events-none absolute -bottom-24 left-8 h-40 w-40 rounded-full bg-amber-200/9 blur-3xl transition duration-500 group-hover:bg-amber-200/16" />
      <span className="pointer-events-none absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-100/55 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
      {children}
    </button>
  );
}
