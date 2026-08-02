import { Star, Quote } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Testimonial } from "@/types";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { useSettings } from "@/context/SettingsContext";

export function Testimonials() {
  const { data: testimonials } = useCollection<Testimonial>(FIREBASE_COLLECTIONS.testimonials);
  const { brandName } = useSettings();
  const items = testimonials.filter((t) => t.active !== false);

  if (items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-teal-50 py-20 lg:py-28 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-primary-200/30 blur-3xl dark:bg-primary-500/10" />
      <div className="pointer-events-none absolute -right-24 bottom-1/4 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl dark:bg-teal-500/10" />
      <SectionShell className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="Trusted by partners worldwide"
            description={`Doctors, distributors and patients across the globe rely on ${brandName} for uncompromising quality.`}
          />
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 6).map((t, i) => (
            <Reveal key={t.id} delay={i * 0.07}>
              <figure className="flex h-full flex-col rounded-3xl border border-white/60 bg-white/80 p-7 shadow-soft backdrop-blur transition hover:shadow-lift dark:border-slate-700/60 dark:bg-slate-900/80">
                <Quote className="h-8 w-8 text-primary-200 dark:text-primary-500/30" />
                <div className="mt-3 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className={`h-4 w-4 ${s < Math.round(t.rating) ? "fill-amber-400 text-amber-400" : "text-slate-200 dark:text-slate-700"}`} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">“{t.content}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                  {t.avatar?.url ? (
                    <ResponsiveImage src={t.avatar.url} ratio="aspect-square" className="h-11 w-11 shrink-0 rounded-full" sizes="44px" />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-teal-500 font-display text-sm font-bold text-white">
                      {t.name.charAt(0)}
                    </span>
                  )}
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-400">{[t.designation, t.company].filter(Boolean).join(" · ")}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </SectionShell>
    </section>
  );
}
