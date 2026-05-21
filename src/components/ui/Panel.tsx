import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Panel({ className, children, ...props }: PanelProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border border-yellow-100/14 bg-[linear-gradient(145deg,rgba(15,59,143,0.56),rgba(5,14,38,0.72)_54%,rgba(250,204,21,0.08))] p-5 shadow-[inset_0_1px_0_rgba(255,247,178,0.12),0_28px_100px_rgba(0,0,0,0.42)] backdrop-blur-2xl",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-amber-100/55 to-transparent" />
      <span className="pointer-events-none absolute -right-24 -top-24 h-44 w-44 rounded-full bg-yellow-200/10 blur-3xl" />
      <div className="relative">{children}</div>
    </section>
  );
}
