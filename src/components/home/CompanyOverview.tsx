import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import type { AboutContent, HomeContent } from "@/types";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { useSettings } from "@/context/SettingsContext";
import { truncate } from "@/lib/format";

export function CompanyOverview() {
  const { data: about } = useDocument<AboutContent>(FIREBASE_COLLECTIONS.about, DOC_IDS.about);
  const { data: home } = useDocument<HomeContent>(FIREBASE_COLLECTIONS.home, DOC_IDS.home);
  const { brandName } = useSettings();

  const overview = home?.companyOverview;
  const heading = overview?.heading || about?.story?.heading || `Where science meets care`;
  const paragraphs =
    overview?.paragraphs?.filter(Boolean).length ? overview.paragraphs.filter(Boolean)
    : about?.story?.paragraphs?.length
    ? about.story.paragraphs
    : [
        `${brandName} is a GMP-certified pharmaceutical and skincare company on a mission to make world-class healthcare accessible.`,
        `From research laboratories to manufacturing plants, every product we ship is the result of rigorous science, uncompromising quality control and genuine care for people.`,
      ];
  const image = about?.story?.image?.url || "";
  const badgeValue = overview?.badgeValue || "20+";
  const badgeLabel = overview?.badgeLabel || "Years of excellence";
  const eyebrow = overview?.eyebrow || `About ${brandName}`;
  const points =
    overview?.points?.filter(Boolean).length
      ? overview.points.filter(Boolean)
      : [
          "WHO-GMP certified manufacturing facilities",
          "Dermatologically tested skincare range",
          "Exports to 30+ countries worldwide",
          "In-house R&D and quality control labs",
        ];
  const ctaText = overview?.ctaText || `Discover our story`;

  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-mint-200/30 blur-3xl dark:bg-mint-500/10" />
      <SectionShell className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="right">
            <div className="relative">
              <div className="absolute -left-5 -top-5 h-full w-full rounded-[2.5rem] bg-gradient-to-br from-primary-100 to-teal-100 dark:from-primary-500/10 dark:to-teal-500/10" />
              <div className="relative overflow-hidden rounded-[2.5rem] shadow-lift">
                <ResponsiveImage src={image} alt={heading} ratio="aspect-[4/3]" className="bg-slate-100 dark:bg-slate-800" sizes="(min-width: 1024px) 50vw, 100vw" />
              </div>
              <div className="absolute -bottom-6 -right-4 hidden rounded-3xl border border-slate-100 bg-white/90 p-5 shadow-lift backdrop-blur sm:block dark:border-slate-700 dark:bg-slate-900/90">
                <p className="font-display text-3xl font-extrabold text-primary-600 dark:text-primary-400">{badgeValue}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{badgeLabel}</p>
              </div>
            </div>
          </Reveal>

          <Reveal direction="left" delay={0.1}>
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
              {eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {heading}
            </h2>
            <div className="mt-5 space-y-4">
              {paragraphs.slice(0, 2).map((p, i) => (
                <p key={i} className="leading-relaxed text-slate-500 dark:text-slate-400">{p}</p>
              ))}
            </div>
            <ul className="mt-6 space-y-3">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />
                  {point}
                </li>
              ))}
            </ul>
            <Link
              to="/about"
              className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
            >
              {truncate(ctaText, 40)}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </SectionShell>
    </section>
  );
}
