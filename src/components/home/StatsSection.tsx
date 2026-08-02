import { Counter } from "@/components/ui/Counter";
import { SectionShell } from "@/components/ui/SectionHeading";
import type { AboutContent } from "@/types";

const DEFAULT_STATS = [
  { label: "Products", value: 35, suffix: "+" },
  { label: "Under development", value: 59, suffix: "+" },
  { label: "Distributors", value: 75, suffix: "+" },
  { label: "Partner pharmacies", value: 4000, suffix: "+" },
];

export function StatsSection({ about }: { about?: AboutContent | null }) {
  const stats = about?.story?.stats?.length
    ? about.story.stats.map((s) => ({ label: s.label, value: s.value, suffix: s.suffix }))
    : DEFAULT_STATS;

  return (
    <section className="relative py-14 lg:py-16">
      <SectionShell>
        <div
          className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-slate-100 bg-slate-100 shadow-card dark:border-slate-800 dark:bg-slate-800 lg:grid-cols-4"
        >
          {stats.map((s, i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center bg-white px-6 py-10 text-center dark:bg-slate-900"
            >
              <span className="font-display text-4xl font-extrabold text-transparent sm:text-5xl bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text">
                <Counter value={s.value} suffix={s.suffix} />
              </span>
              <span className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">{s.label}</span>
            </div>
          ))}
        </div>
      </SectionShell>
    </section>
  );
}
