import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, Megaphone, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Announcement } from "@/types";
import { isExpired } from "@/lib/date";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";

const SEEN_KEY = "pharma-popup-seen";

/** Shows the highest-priority "popup" announcement once per session. */
export function AnnouncementPopup() {
  const { data: announcements } = useCollection<Announcement>(FIREBASE_COLLECTIONS.announcements);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const eligible = announcements
      .filter((a) => a.active !== false && a.showAsPopup && !isExpired(a.expiryDate))
      .sort((a, b) => b.priority - a.priority || (b.date ?? 0) - (a.date ?? 0));
    if (eligible.length === 0) return;

    const recent = eligible[0];
    const id = recent.id;
    if (sessionStorage.getItem(SEEN_KEY) === id) return;

    const t = window.setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem(SEEN_KEY, id);
    }, 4000);
    return () => window.clearTimeout(t);
  }, [announcements]);

  const current = announcements.find((a) => a.active !== false && a.showAsPopup);

  return (
    <AnimatePresence>
      {open && current && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-lift dark:bg-slate-900"
          >
            {current.banner?.url && (
              <div className="relative">
                <ResponsiveImage src={current.banner.url} alt={current.title} ratio="aspect-[16/8]" />
                <button
                  onClick={() => setOpen(false)}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow transition hover:bg-white"
                  aria-label="Close popup"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-700 dark:bg-primary-500/10 dark:text-primary-300">
                <Megaphone className="h-3.5 w-3.5" /> Announcement
              </span>
              <h3 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">{current.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{current.shortDescription}</p>
              {(current.buttonText || current.buttonLink) && (
                <Link
                  to={current.buttonLink || `/announcements/${current.slug}`}
                  onClick={() => setOpen(false)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
                >
                  {current.buttonText || "Learn more"} <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
