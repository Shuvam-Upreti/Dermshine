import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Client } from "@/types";
import { SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";

export function ClientsSection() {
  const { data: clients } = useCollection<Client>(FIREBASE_COLLECTIONS.clients);
  const items = clients.filter((c) => c.active !== false);

  if (items.length === 0) return null;

  return (
    <section className="border-y border-slate-100 bg-slate-50 py-14 dark:border-slate-800 dark:bg-slate-900/50">
      <SectionShell>
        <Reveal>
          <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">Trusted by leading hospitals, pharmacies & distributors</p>
        </Reveal>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-8">
          {items.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.05} className="contents">
              <a
                key={c.id}
                href={c.website || "#"}
                target={c.website ? "_blank" : undefined}
                rel="noreferrer"
                className="grayscale transition hover:grayscale-0"
                aria-label={c.name}
              >
                {c.logo?.url ? (
                  <ResponsiveImage src={c.logo.url} alt={c.name} ratio="aspect-[5/2]" className="h-12 w-36" sizes="144px" />
                ) : (
                  <span className="font-display text-xl font-bold text-slate-300 dark:text-slate-600">{c.name}</span>
                )}
              </a>
            </Reveal>
          ))}
        </div>
      </SectionShell>
    </section>
  );
}
