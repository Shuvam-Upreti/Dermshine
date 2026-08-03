import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Announcement } from "@/types";
import { formatDate, isExpired } from "@/lib/date";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { useSettings } from "@/context/SettingsContext";
const TYPE_LABEL: Record<string, { label: string; tone: "primary" | "teal" | "green" | "amber" | "slate" }> = {
  "new-product": { label: "New launch", tone: "primary" },
  event: { label: "Event", tone: "teal" },
  offer: { label: "Offer", tone: "amber" },
  news: { label: "News", tone: "green" },
  general: { label: "Announcement", tone: "slate" },
};

export function LatestAnnouncement() {
  const { data: announcements } = useCollection<Announcement>(FIREBASE_COLLECTIONS.announcements);
  const { sections } = useSettings();
  const copy = sections["home.announcements"];

  const latest = announcements
    .filter((a) => a.active !== false && !isExpired(a.expiryDate))
    .sort((a, b) => b.priority - a.priority || (b.date ?? 0) - (a.date ?? 0))
    .slice(0, 3);

  if (latest.length === 0) return null;

  return (
    <section className="bg-gradient-to-b from-white to-slate-50 py-20 lg:py-28 dark:from-slate-950 dark:to-slate-900">
      <SectionShell>
        <Reveal>
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
          />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {latest.map((a, i) => {
            const meta = TYPE_LABEL[a.type] ?? TYPE_LABEL.general;
            return (
              <Reveal key={a.id} delay={i * 0.08}>
                <Link
                  to={`/announcements/${a.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative">
                    <ResponsiveImage
                      src={a.banner?.url}
                      alt={a.title}
                      ratio="aspect-[16/10]"
                      sizes="(min-width: 768px) 33vw, 100vw"
                    />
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
        <div className="mt-10 text-center">
            <Link
              to="/announcements"
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300"
            >
              <Sparkles className="h-4 w-4" /> View all announcements
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
      </SectionShell>
    </section>
  );
}
