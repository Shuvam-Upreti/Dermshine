import { Link } from "react-router-dom";
import {
  Package, FolderTree, Megaphone, Images, Users, Mail, TrendingUp, ArrowRight,
  Star, Clock, Plus,
} from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Product, Category, Announcement, HeroSlide, Inquiry, NewsletterSubscriber, Testimonial } from "@/types";
import { relativeTime } from "@/lib/date";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { useSeo } from "@/hooks/useSeo";
import { cn } from "@/lib/cn";

function StatCard({ to, label, value, icon: Icon, tone, hint }: { to: string; label: string; value: number | string; icon: typeof Package; tone: string; hint?: string }) {
  return (
    <Link to={to} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className={cn("flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-soft", tone)}>
          <Icon className="h-6 w-6" />
        </span>
        <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-primary-500" />
      </div>
      <p className="mt-5 font-display text-3xl font-extrabold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </Link>
  );
}

export function DashboardPage() {
  const { data: products } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const { data: categories } = useCollection<Category>(FIREBASE_COLLECTIONS.categories);
  const { data: announcements } = useCollection<Announcement>(FIREBASE_COLLECTIONS.announcements);
  const { data: heroSlides } = useCollection<HeroSlide>(FIREBASE_COLLECTIONS.heroSlides);
  const { data: inquiries } = useCollection<Inquiry>(FIREBASE_COLLECTIONS.inquiries);
  const { data: subscribers } = useCollection<NewsletterSubscriber>(FIREBASE_COLLECTIONS.newsletterSubscribers);
  const { data: testimonials } = useCollection<Testimonial>(FIREBASE_COLLECTIONS.testimonials);

  useSeo({ title: "Dashboard" });

  const featured = products.filter((p) => p.featured).length;
  const activeProducts = products.filter((p) => p.status === "active").length;

  const recentInquiries = [...inquiries].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const recentProducts = [...products].sort((a, b) => (b.updatedAt ?? b.createdAt ?? 0) - (a.updatedAt ?? a.createdAt ?? 0)).slice(0, 5);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Welcome back 👋</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here's what's happening on your site today.</p>
        </div>
        <Link to="/admin/products/new" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110">
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard to="/admin/products" label="Total products" value={products.length} icon={Package} tone="bg-gradient-to-br from-primary-500 to-primary-700" hint={`${activeProducts} active · ${featured} featured`} />
        <StatCard to="/admin/categories" label="Categories" value={categories.length} icon={FolderTree} tone="bg-gradient-to-br from-teal-500 to-teal-700" />
        <StatCard to="/admin/announcements" label="Announcements" value={announcements.length} icon={Megaphone} tone="bg-gradient-to-br from-amber-500 to-orange-600" />
        <StatCard to="/admin/hero-sliders" label="Hero slides" value={heroSlides.length} icon={Images} tone="bg-gradient-to-br from-mint-500 to-emerald-600" />
        <StatCard to="/admin/inquiries" label="Inquiries" value={inquiries.length} icon={Mail} tone="bg-gradient-to-br from-slate-600 to-slate-800" hint={`${inquiries.filter((i) => i.status === "new").length} new`} />
        <StatCard to="/admin/subscribers" label="Subscribers" value={subscribers.length} icon={Users} tone="bg-gradient-to-br from-violet-500 to-purple-700" />
        <StatCard to="/admin/content" label="Testimonials" value={testimonials.length} icon={Star} tone="bg-gradient-to-br from-pink-500 to-rose-600" />
        <StatCard to="/admin/settings" label="Site status" value={products.length ? "Live" : "Setup"} icon={TrendingUp} tone="bg-gradient-to-br from-primary-500 to-teal-600" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Recent inquiries */}
        <div className="rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Mail className="h-4 w-4 text-primary-500" /> Recent inquiries
            </h3>
            <Link to="/admin/inquiries" className="text-xs font-semibold text-primary-600 hover:text-primary-500">View all →</Link>
          </div>
          {recentInquiries.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-400">No inquiries yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentInquiries.map((q) => (
                <li key={q.id} className="flex items-center gap-4 px-6 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-100 to-teal-100 font-display text-sm font-bold text-primary-700 dark:from-primary-500/20 dark:to-teal-500/20 dark:text-primary-300">
                    {q.name.charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{q.subject}</p>
                    <p className="truncate text-xs text-slate-400">{q.name} · {q.email}</p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", q.status === "new" ? "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300" : "bg-mint-50 text-mint-700 dark:bg-mint-500/10 dark:text-mint-300")}>
                    {q.status}
                  </span>
                  <span className="hidden shrink-0 text-xs text-slate-400 sm:block">{relativeTime(q.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent products */}
        <div className="rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Clock className="h-4 w-4 text-teal-500" /> Recently updated
            </h3>
            <Link to="/admin/products" className="text-xs font-semibold text-primary-600 hover:text-primary-500">Manage →</Link>
          </div>
          {recentProducts.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-400">No products yet. Add your first product.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentProducts.map((p) => (
                <li key={p.id}>
                  <Link to={`/admin/products/${p.id}`} className="flex items-center gap-4 px-6 py-3.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <ResponsiveImage src={p.mainImage?.url} alt={p.name} ratio="aspect-square" className="h-11 w-11 shrink-0 rounded-xl" sizes="44px" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.categoryName} · {relativeTime(p.updatedAt ?? p.createdAt)}</p>
                    </div>
                    <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", p.status === "active" ? "bg-mint-50 text-mint-700 dark:bg-mint-500/10 dark:text-mint-300" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400")}>
                      {p.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-8 rounded-3xl border border-slate-200 bg-gradient-to-r from-primary-50 via-teal-50 to-mint-50 p-6 shadow-soft dark:border-slate-800 dark:from-primary-500/10 dark:via-teal-500/10 dark:to-mint-500/10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Quick actions</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Everything you publish here updates the live website instantly.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { to: "/admin/products/new", label: "Add product" },
              { to: "/admin/announcements", label: "New announcement" },
              { to: "/admin/hero-sliders", label: "Edit hero slider" },
              { to: "/admin/media", label: "Upload media" },
            ].map((a) => (
              <Link key={a.to} to={a.to} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-soft transition hover:bg-primary-600 hover:text-white dark:bg-slate-900 dark:text-slate-200">
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
