import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  children: ReactNode;
}

export function Button({ className, variant = "primary", children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-lg px-4 py-2 text-sm font-black uppercase tracking-[0.08em] transition duration-300 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-45",
        variant === "primary" && "border border-yellow-100/40 bg-[linear-gradient(135deg,#fff7b2,#facc15_42%,#2563eb)] text-slate-950 shadow-[0_0_34px_rgba(250,204,21,0.28),0_0_42px_rgba(37,99,235,0.18)] hover:brightness-110",
        variant === "secondary" && "border border-white/15 bg-[linear-gradient(135deg,rgba(255,247,178,0.14),rgba(37,99,235,0.18))] text-white hover:border-yellow-100/40 hover:bg-white/15",
        variant === "ghost" && "text-white/75 hover:bg-white/10 hover:text-white",
        variant === "danger" && "border border-amber-300/25 bg-amber-300/10 text-amber-100 hover:bg-amber-300/15",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
