import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "primary" | "teal" | "green" | "slate" | "amber" | "red";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  dot?: boolean;
  children: ReactNode;
}

const tones: Record<Tone, string> = {
  primary: "bg-primary-50 text-primary-700 ring-primary-200/70 dark:bg-primary-500/10 dark:text-primary-300 dark:ring-primary-500/30",
  teal: "bg-teal-50 text-teal-700 ring-teal-200/70 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/30",
  green: "bg-mint-50 text-mint-800 ring-mint-200/70 dark:bg-mint-500/10 dark:text-mint-300 dark:ring-mint-500/30",
  slate: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
  amber: "bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  red: "bg-red-50 text-red-600 ring-red-200/70 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30",
};

const dotColors: Record<Tone, string> = {
  primary: "bg-primary-500",
  teal: "bg-teal-500",
  green: "bg-mint-500",
  slate: "bg-slate-400",
  amber: "bg-amber-500",
  red: "bg-red-500",
};

export function Badge({ tone = "primary", dot, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset",
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotColors[tone])} />}
      {children}
    </span>
  );
}
