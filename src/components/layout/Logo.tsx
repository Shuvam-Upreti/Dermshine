import { Cross } from "lucide-react";
import { Link } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/cn";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { brandName, tagline, logoUrl } = useSettings();

  if (logoUrl) {
    return (
      <Link to="/" className={cn("flex items-center gap-3", className)} aria-label={brandName}>
        <img src={logoUrl} alt={brandName} className="h-10 w-auto object-contain" />
        {!compact && (
          <span className="flex flex-col">
            <span className="font-display text-lg font-bold leading-tight text-slate-900 dark:text-white">{brandName}</span>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">{tagline}</span>
          </span>
        )}
      </Link>
    );
  }

  return (
    <Link to="/" className={cn("group flex items-center gap-3", className)} aria-label={brandName}>
      <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 via-teal-500 to-mint-500 shadow-glow transition-transform group-hover:scale-105">
        <Cross className="h-5 w-5 text-white" strokeWidth={3} />
        <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-mint-400 dark:border-slate-950" />
      </span>
      {!compact && (
        <span className="flex flex-col">
          <span className="font-display text-lg font-bold leading-tight text-slate-900 dark:text-white">{brandName}</span>
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">{tagline}</span>
        </span>
      )}
    </Link>
  );
}
