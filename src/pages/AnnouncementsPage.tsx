import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ArrowRight } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Announcement } from "@/types";
import { formatDate, isExpired } from "@/lib/date";
import { PageHero } from "@/components/shared/PageHero";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { useSeo } from "@/hooks/useSeo";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/cn";

const TYPE_LABEL: Record<string, { label: string; tone: "primary" | "teal" | "green" | "amber" | "slate" }> = {
  "new-product": { label: "New launch", tone: "primary" },
  event: { label: "Event", tone: "teal" },
  offer: { label: "Offer", tone: "amber" },
  news: { label: "News", tone: "green" },
  general: { label: "Announcement", tone: "slate" },
};

const FILTERS = [
  { value: "all", label: "All" },
  { value: "new-product", label: "New launches" },
  { value: "event", label: "Events" },
  { value: "offer", label: "Offers" },
  { value: "news", label: "News" },
] as const;

export function AnnouncementsPage() {
  const { data: announcements } = useCollection<Announcement>(FIREBASE_COLLECTIONS.announcements);
  const { brandName, sections, pageBanners } = useSettings();
  const [filter, setFilter] = useState<string>("all");

  useSeo({
    title: `Announcements | ${brandName}`,
    description: "Product launches, events, offers and company news from " + brandName + ".",
    canonicalPath: "/announcements",
    type: "website",
  });

  const items = useMemo(
    () =>
      announcements
        .filter((a) => a.active !== false && !isExpired(a.expiryDate))
        .filter((a) => filter === "all" || a.type === filter)
        .sort((a, b) => b.priority - a.priority || (b.date ?? 0) - (a.date ?? 0)),
    [announcements, filter],
  );

  const featured = items.find((a) => a.featured);
  const rest = items.filter((a) => a.id !== featured?.id);

  return (
    <>
      <PageHero
        title={sections["pages.announcements"].title}
        subtitle={sections["pages.announcements"].description}
        breadcrumb={[{ label: "Announcements" }]}
        media={pageBanners["announcements"]}
      />

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition",
                  filter === f.value
                    ? "bg-gradient-to-r from-primary-600 to-teal-600 text-white shadow-glow"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {items.length === 0 ? (
            <div className="mt-10">
              <EmptyState title="No announcements yet" description="Check back soon for updates." />
            </div>
          ) : (
            <div className="mt-10">
              {featured && (
                <Reveal>
                  <Link
                    to={`/announcements/${featured.slug}`}
                    className="group mb-8 grid overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-soft transition hover:shadow-lift lg:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="relative min-h-60">
                      <ResponsiveImage src={featured.banner?.url} alt={featured.title} ratio="aspect-[16/10]" className="h-full lg:aspect-auto" sizes="(min-width: 1024px) 50vw, 100vw" />
                      <div className="absolute left-4 top-4">
                        <Badge tone="amber">Featured</Badge>
                      </div>
                    </div>
                    <div className="flex flex-col justify-center p-7 lg:p-10">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <CalendarDays className="h-3.5 w-3.5" /> {formatDate(featured.date)}
                      </span>
                      <h2 className="mt-2 font-display text-2xl font-bold leading-snug text-slate-900 transition group-hover:text-primary-700 sm:text-3xl dark:text-white dark:group-hover:text-primary-300">
                        {featured.title}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{featured.shortDescription}</p>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-400">
                        Read full announcement <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )}

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((a, i) => {
                  const meta = TYPE_LABEL[a.type] ?? TYPE_LABEL.general;
                  return (
                    <Reveal key={a.id} delay={(i % 3) * 0.06}>
                      <Link
                        to={`/announcements/${a.slug}`}
                        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="relative">
                          <ResponsiveImage src={a.banner?.url} alt={a.title} ratio="aspect-[16/10]" sizes="(min-width: 768px) 33vw, 100vw" />
                          <div className="absolute left-4 top-4">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                          </div>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                            <CalendarDays className="h-3.5 w-3.5" /> {formatDate(a.date)}
                          </span>
                          <h3 className="mt-2 font-display text-lg font-bold leading-snug text-slate-900 transition group-hover:text-primary-700 dark:text-white dark:group-hover:text-primary-300">
                            {a.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-500 dark:text-slate-400">{a.shortDescription}</p>
                          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400">
                            Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </span>
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
