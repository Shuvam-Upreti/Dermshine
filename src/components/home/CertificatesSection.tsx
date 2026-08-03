import { Award } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Certificate } from "@/types";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { useSettings } from "@/context/SettingsContext";

export function CertificatesSection({ compact = false }: { compact?: boolean }) {
  const { data: certificates } = useCollection<Certificate>(FIREBASE_COLLECTIONS.certificates);
  const { sections } = useSettings();
  const items = certificates.filter((c) => c.active !== false);

  if (items.length === 0) return null;

  const copy = sections["home.certifications"];

  return (
    <section className="py-20 lg:py-28">
      <SectionShell>
        <Reveal>
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {items.slice(0, compact ? 5 : 10).map((c, i) => (
            <Reveal key={c.id} delay={i * 0.05}>
              <div className="group flex h-full flex-col items-center rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-soft transition hover:-translate-y-1 hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
                  {c.image?.url ? (
                    <ResponsiveImage src={c.image.url} alt={c.title} ratio="aspect-square" className="h-16 w-16" sizes="64px" />
                  ) : (
                    <Award className="h-7 w-7 text-primary-400" />
                  )}
                </div>
                <p className="text-sm font-bold leading-snug text-slate-800 dark:text-slate-100">{c.title}</p>
                <p className="mt-1 text-xs text-slate-400">{c.issuer}{c.year ? ` · ${c.year}` : ""}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionShell>
    </section>
  );
}
