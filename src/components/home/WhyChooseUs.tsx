import { FlaskConical, ShieldCheck, Microscope, Recycle, Users, Leaf } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { useSettings } from "@/context/SettingsContext";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "GMP-Certified Quality",
    description: "Every batch is manufactured under strict WHO-GMP guidelines with end-to-end quality assurance.",
  },
  {
    icon: Microscope,
    title: "Advanced R&D",
    description: "A dedicated research laboratory develops innovative, science-backed formulations.",
  },
  {
    icon: Leaf,
    title: "Derma-Friendly Actives",
    description: "Skincare powered by clinically tested ingredients, gentle on every skin type.",
  },
  {
    icon: FlaskConical,
    title: "Dermatologically Tested",
    description: "All skincare products are dermatologically tested for safety and efficacy.",
  },
  {
    icon: Users,
    title: "Expert Team",
    description: "Pharmacists, formulators and quality experts drive excellence in every product.",
  },
  {
    icon: Recycle,
    title: "Sustainable Practices",
    description: "Eco-conscious manufacturing and recyclable packaging at every step.",
  },
];

export function WhyChooseUs() {
  const { sections } = useSettings();
  const copy = sections["home.whyChooseUs"];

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
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="group h-full rounded-3xl border border-slate-100 bg-white p-7 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-lift dark:border-slate-800 dark:bg-slate-900 dark:hover:border-primary-500/40">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-teal-50 text-primary-600 ring-1 ring-primary-100 transition group-hover:from-primary-600 group-hover:to-teal-600 group-hover:text-white dark:from-primary-500/10 dark:to-teal-500/10 dark:ring-primary-500/20 dark:text-primary-300">
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{f.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionShell>
    </section>
  );
}
