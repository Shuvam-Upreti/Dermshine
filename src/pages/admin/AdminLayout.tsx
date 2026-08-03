import { Outlet, NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard, Package, FolderTree, Megaphone, Images, Info, PanelsTopLeft,
  Home as HomeIcon, Contact as ContactIcon, Settings, Image as ImageIcon, Mail, Users, LogOut,
  Sun, Moon, Menu, X, ExternalLink, ScrollText,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useSettings } from "@/context/SettingsContext";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Inquiry } from "@/types";
import { cn } from "@/lib/cn";
import { motion, AnimatePresence } from "framer-motion";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { to: "/admin/products", label: "Products", icon: Package },
      { to: "/admin/categories", label: "Categories", icon: FolderTree },
      { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    label: "Website",
    items: [
      { to: "/admin/hero-sliders", label: "Hero Slider", icon: Images },
      { to: "/admin/home", label: "Home Page", icon: HomeIcon },
      { to: "/admin/about", label: "About", icon: Info },
      { to: "/admin/content", label: "Content", icon: PanelsTopLeft },
      { to: "/admin/media", label: "Media Library", icon: ImageIcon },
      { to: "/admin/contact", label: "Contact", icon: ContactIcon },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/admin/inquiries", label: "Inquiries", icon: Mail },
      { to: "/admin/subscribers", label: "Subscribers", icon: Users },
      { to: "/admin/settings", label: "Settings", icon: Settings },
      { to: "/admin/logs", label: "Logs", icon: ScrollText },
    ],
  },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { brandName } = useSettings();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: inquiries } = useCollection<Inquiry>(FIREBASE_COLLECTIONS.inquiries);
  const newInquiries = inquiries.filter((i) => i.status === "new").length;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-teal-600 font-display text-sm font-bold text-white">M</span>
          <span className="font-display text-sm font-bold text-slate-900 dark:text-white">{brandName}</span>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800" aria-label="Close sidebar">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">{group.label}</p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={"end" in item ? item.end : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                        isActive
                          ? "bg-gradient-to-r from-primary-600 to-teal-600 text-white shadow-glow"
                          : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white",
                      )
                    }
                  >
                    <item.icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                    <span className="flex-1">{item.label}</span>
                    {item.to === "/admin/inquiries" && newInquiries > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{newInquiries}</span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-teal-500 font-display text-sm font-bold text-white">
            {(user?.email?.charAt(0) ?? "A").toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{user?.email}</p>
            <p className="text-[10px] text-slate-400">Administrator</p>
          </div>
          <button onClick={() => void logout()} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-red-500 dark:hover:bg-slate-700" aria-label="Log out" title="Log out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="absolute left-0 top-0 h-full w-72 bg-white shadow-lift dark:bg-slate-900"
            >
              {sidebar}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/85 px-4 backdrop-blur-lg sm:px-6 dark:border-slate-800 dark:bg-slate-950/85">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800" aria-label="Open sidebar">
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="font-display text-sm font-bold text-slate-700 dark:text-slate-200">Admin Dashboard</h2>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 sm:inline-flex dark:border-slate-700 dark:text-slate-300">
              <ExternalLink className="h-3.5 w-3.5" /> View site
            </Link>
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:text-primary-600 dark:border-slate-700 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
