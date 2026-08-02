import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Menu, X, Search, Moon, Sun, ChevronDown, LayoutDashboard, Phone,
  Megaphone, Info, Mail, ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import { useCollection } from "@/hooks/useFirestore";
import { useSettings } from "@/context/SettingsContext";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Category } from "@/types";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us", icon: Info },
  { to: "/products", label: "Products", mega: true, icon: undefined as undefined },
  { to: "/announcements", label: "Announcements", icon: Megaphone },
  { to: "/contact", label: "Contact", icon: Mail },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { settings, brandName } = useSettings();
  const isDesktop = useIsDesktop();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const { data: categories } = useCollection<Category>(FIREBASE_COLLECTIONS.categories);
  const location = useLocation();
  const megaTimer = useRef<number | null>(null);

  const activeCategories = categories.filter((c) => c.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const openMega = () => {
    if (megaTimer.current) window.clearTimeout(megaTimer.current);
    setMegaOpen(true);
  };
  const closeMega = () => {
    megaTimer.current = window.setTimeout(() => setMegaOpen(false), 150);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b border-slate-100 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-950",
        )}
      >
        {/* Top utility bar */}
        <div className="hidden border-b border-slate-100/60 transition-colors lg:block dark:border-slate-800/60">
          <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Trusted by 4,000+ pharmacies across Nepal
            </p>
            <div className="flex items-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {settings?.contact?.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-primary-500" />
                  {settings.contact.phone}
                </span>
              )}
              <Link to="/admin" className="inline-flex items-center gap-1.5 text-primary-600 transition hover:text-primary-500 dark:text-primary-400">
                <LayoutDashboard className="h-3.5 w-3.5" /> Admin
              </Link>
            </div>
          </div>
        </div>

        {/* Main bar */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
          <Logo />

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => {
              if (link.mega) {
                return (
                  <div key={link.to} onMouseEnter={openMega} onMouseLeave={closeMega}>
                    <NavLink
                      to="/products"
                      className={({ isActive }) =>
                        cn(
                          "inline-flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                          isActive
                            ? "text-primary-600 dark:text-primary-400"
                            : "text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400",
                        )
                      }
                    >
                      Products <ChevronDown className={cn("h-4 w-4 transition-transform", megaOpen && "rotate-180")} />
                    </NavLink>
                  </div>
                );
              }
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      "rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                      isActive
                        ? "text-primary-600 dark:text-primary-400"
                        : "text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400",
                    )
                  }
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-primary-600 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Search products"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-primary-600 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link to="/contact" className="ml-1 hidden lg:inline-flex">
              <span className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110">
                Get in touch <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 lg:hidden dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <AnimatePresence>
          {megaOpen && isDesktop && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              onMouseEnter={openMega}
              onMouseLeave={closeMega}
              className="absolute inset-x-0 top-full border-b border-slate-100 bg-white/95 shadow-lift backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-4 gap-2 px-6 py-6 lg:px-8">
                {activeCategories.slice(0, 8).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/products?category=${cat.slug}`}
                    className="group flex items-start gap-3 rounded-2xl p-3 transition hover:bg-primary-50/70 dark:hover:bg-slate-800/70"
                  >
                    <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-50 to-teal-50 text-primary-600 ring-1 ring-primary-100 dark:from-primary-500/10 dark:to-teal-500/10 dark:ring-primary-500/20 dark:text-primary-300">
                      <span className="font-display text-sm font-bold">{cat.name.charAt(0)}</span>
                    </span>
                    <span>
                      <span className="block font-semibold text-slate-800 group-hover:text-primary-700 dark:text-slate-100">{cat.name}</span>
                      <span className="mt-0.5 line-clamp-1 text-xs text-slate-400">{cat.description}</span>
                    </span>
                  </Link>
                ))}
                <Link to="/products" className="col-span-4 mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110">
                  View all products <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto bg-white shadow-lift dark:bg-slate-900"
              aria-label="Mobile"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                <Logo compact />
                <button onClick={() => setMobileOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 px-3 py-4">
                {NAV_LINKS.map((link) =>
                  link.mega ? (
                    <div key={link.to} className="mb-1">
                      <button
                        onClick={() => setMobileProductsOpen((v) => !v)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Products <ChevronDown className={cn("h-4 w-4 transition-transform", mobileProductsOpen && "rotate-180")} />
                      </button>
                      <AnimatePresence>
                        {mobileProductsOpen && (
                          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                            <div className="ml-2 border-l border-slate-100 pl-3 dark:border-slate-800">
                              {activeCategories.map((cat) => (
                                <Link key={cat.id} to={`/products?category=${cat.slug}`} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-primary-600 dark:text-slate-300 dark:hover:bg-slate-800">
                                  {cat.name}
                                </Link>
                              ))}
                              <Link to="/products" className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-primary-600 dark:text-primary-400">
                                View all →
                              </Link>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={({ isActive }) =>
                        cn(
                          "mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-base font-semibold",
                          isActive ? "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300" : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800",
                        )
                      }
                    >
                      {link.icon && <link.icon className="h-5 w-5" />}
                      {link.label}
                    </NavLink>
                  ),
                )}
              </div>

              <div className="space-y-3 border-t border-slate-100 p-5 dark:border-slate-800">
                <Link to="/contact" className="flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 text-sm font-semibold text-white shadow-glow">
                  Get in touch
                </Link>
                <Link to="/admin" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  <LayoutDashboard className="h-4 w-4" /> Admin login
                </Link>
                <p className="text-center text-xs text-slate-400">{brandName} © {new Date().getFullYear()}</p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {searchOpen && <SearchOverlayShell open={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}

// lazy-friendly indirection keeps the main bundle light
import { lazy, Suspense } from "react";
const SearchOverlay = lazy(() => import("@/components/layout/SearchOverlay").then((m) => ({ default: m.SearchOverlay })));

function SearchOverlayShell({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Suspense fallback={null}>
      <SearchOverlay open={open} onClose={onClose} />
    </Suspense>
  );
}
