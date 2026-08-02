import { Link } from "react-router-dom";
import { Home, Search } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { useSettings } from "@/context/SettingsContext";

export function NotFoundPage() {
  const { brandName } = useSettings();
  useSeo({ title: `Page not found | ${brandName}`, canonicalPath: "/404" });

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 pt-16 text-center">
      <div className="relative">
        <p className="font-display text-[7rem] font-extrabold leading-none text-transparent sm:text-[10rem] bg-gradient-to-br from-primary-500 via-teal-500 to-mint-400 bg-clip-text">
          404
        </p>
        <span className="absolute -top-2 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary-500 shadow-card animate-float dark:bg-slate-900">
          <Search className="h-6 w-6" />
        </span>
      </div>
      <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">This page took a sick day</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        The page you're looking for doesn't exist or has been moved. Let's get you back to somewhere healthy.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:brightness-110">
          <Home className="h-4 w-4" /> Back to home
        </Link>
        <Link to="/products" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300">
          Browse products
        </Link>
      </div>
    </div>
  );
}
