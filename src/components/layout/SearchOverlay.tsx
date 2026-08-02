import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, ArrowRight, Package } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCollection } from "@/hooks/useFirestore";
import { useDebounce } from "@/hooks/useDebounce";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Product } from "@/types";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 200);
  const { data: products } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) {
      setResults(products.filter((p) => p.status === "active").slice(0, 5));
      return;
    }
    const matches = products.filter(
      (p) =>
        p.status === "active" &&
        [p.name, p.shortDescription, p.longDescription, p.categoryName, ...(p.tags ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(q),
    );
    setResults(matches.slice(0, 8));
  }, [debounced, products]);

  const goTo = (path: string) => {
    onClose();
    setQuery("");
    navigate(path);
  };

  const suggestions = useMemo(
    () => ["Skincare", "Medicine", "Dermatology", "Supplements"].slice(0, isMobile ? 2 : 4),
    [isMobile],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-lift dark:bg-slate-900"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <Search className="h-5 w-5 shrink-0 text-primary-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicines, skincare, supplements…"
                className="w-full bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
              />
              <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Close search">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-3">
              {!debounced.trim() && (
                <div className="flex flex-wrap gap-2 px-2 py-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => setQuery(s)}
                      className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-primary-50 hover:text-primary-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {results.length === 0 ? (
                <p className="px-3 py-10 text-center text-sm text-slate-400">No products match “{debounced}”.</p>
              ) : (
                <ul>
                  {results.map((p) => (
                    <li key={p.id}>
                      <button
                        onClick={() => goTo(`/products/${p.slug}`)}
                        className="flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <ResponsiveImage src={p.mainImage?.url} ratio="aspect-square" className="h-12 w-12 shrink-0 rounded-xl" sizes="96px" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-slate-800 dark:text-slate-100">{p.name}</span>
                          <span className="block truncate text-xs text-slate-400">{p.categoryName}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 dark:border-slate-800">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Package className="h-3.5 w-3.5" /> {products.filter((p) => p.status === "active").length} products
              </span>
              <button onClick={() => goTo("/products")} className="text-xs font-semibold text-primary-600 hover:text-primary-500">
                Browse all products →
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
