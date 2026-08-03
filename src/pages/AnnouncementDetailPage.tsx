import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Megaphone, ArrowRight, Play } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Announcement } from "@/types";
import { formatDate } from "@/lib/date";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/Spinner";
import { Modal } from "@/components/ui/Modal";
import { useSeo } from "@/hooks/useSeo";
import { useSettings } from "@/context/SettingsContext";
import { useState } from "react";

const TYPE_LABEL: Record<string, { label: string; tone: "primary" | "teal" | "green" | "amber" }> = {
  "new-product": { label: "New launch", tone: "primary" },
  event: { label: "Event", tone: "teal" },
  offer: { label: "Offer", tone: "amber" },
  news: { label: "News", tone: "green" },
  general: { label: "Announcement", tone: "primary" },
};

export function AnnouncementDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: announcements, status } = useCollection<Announcement>(FIREBASE_COLLECTIONS.announcements);
  const { brandName } = useSettings();
  const [videoOpen, setVideoOpen] = useState(false);

  const announcement = useMemo(
    () => announcements.find((a) => a.slug === slug && a.active !== false),
    [announcements, slug],
  );

  useSeo({
    title: announcement?.metaTitle || announcement?.title || "Announcement",
    description: announcement?.metaDescription || announcement?.shortDescription,
    image: announcement?.banner?.url,
    canonicalPath: announcement ? `/announcements/${announcement.slug}` : undefined,
    type: "article",
    jsonLd: announcement
      ? {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: announcement.title,
          image: announcement.banner?.url,
          datePublished: announcement.date ? new Date(announcement.date).toISOString() : undefined,
          description: announcement.shortDescription,
          publisher: { "@type": "Organization", name: brandName },
        }
      : undefined,
  });

  if (status === "loading") return <PageLoader />;

  if (!announcement) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24">
        <EmptyState
          title="Announcement not found"
          action={
            <Link to="/announcements" className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-500">
              <ArrowLeft className="h-4 w-4" /> Back to announcements
            </Link>
          }
        />
      </div>
    );
  }

  const meta = TYPE_LABEL[announcement.type] ?? TYPE_LABEL.general;

  return (
    <>
      <div className="relative bg-slate-950 pt-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-b-[2rem]">
            <img
              src={announcement.banner?.url}
              alt={announcement.title}
              loading="eager"
              className="mx-auto h-auto max-h-[72vh] w-full object-contain"
            />
            <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-4xl px-4 pb-8 sm:px-6">
          <div className="flex items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {announcement.featured && <Badge tone="amber">Featured</Badge>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            {announcement.title}
          </h1>
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-300">
            <CalendarDays className="h-4 w-4" /> {formatDate(announcement.date)}
          </p>
        </div>
      </div>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
            <article className="min-w-0 flex-1">
              <div className="prose prose-slate dark:prose-invert max-w-none">
                {announcement.description.split(/\n{2,}/).map((para, i) => (
                  <p key={i} className="mb-5 leading-relaxed text-slate-600 dark:text-slate-300">
                    {para}
                  </p>
                ))}
              </div>

              {announcement.buttonText && (
                <a
                  href={announcement.buttonLink || "/contact"}
                  target={announcement.buttonLink?.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
                >
                  {announcement.buttonText} <ArrowRight className="h-4 w-4" />
                </a>
              )}

              {announcement.video?.url && (
                <div className="mt-8">
                  <button
                    onClick={() => setVideoOpen(true)}
                    className="group relative block w-full overflow-hidden rounded-2xl"
                    aria-label="Play video"
                  >
                    <ResponsiveImage src={announcement.banner?.url} alt={announcement.title} ratio="aspect-video" sizes="(min-width: 1024px) 60vw, 100vw" />
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30 transition group-hover:bg-slate-950/40">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-primary-600 shadow-lift backdrop-blur transition group-hover:scale-110">
                        <Play className="h-7 w-7 translate-x-0.5" />
                      </span>
                    </span>
                  </button>
                </div>
              )}
            </article>

            <aside className="w-full shrink-0 lg:w-72">
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft lg:sticky lg:top-28 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <Megaphone className="h-4 w-4 text-primary-500" /> Details
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-slate-400">Published</dt>
                    <dd className="font-semibold text-slate-700 dark:text-slate-200">{formatDate(announcement.date)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-400">Type</dt>
                    <dd className="font-semibold text-slate-700 dark:text-slate-200">{meta.label}</dd>
                  </div>
                  {announcement.expiryDate && (
                    <div>
                      <dt className="text-xs font-medium text-slate-400">Valid until</dt>
                      <dd className="font-semibold text-slate-700 dark:text-slate-200">{formatDate(announcement.expiryDate)}</dd>
                    </div>
                  )}
                </dl>
                <Link to="/announcements" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300">
                  <ArrowLeft className="h-4 w-4" /> All announcements
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <Modal open={videoOpen} onClose={() => setVideoOpen(false)} title={announcement.title} size="lg">
        <div className="overflow-hidden rounded-2xl bg-slate-950">
          <video src={announcement.video?.url} controls autoPlay playsInline className="aspect-video w-full" />
        </div>
      </Modal>
    </>
  );
}
