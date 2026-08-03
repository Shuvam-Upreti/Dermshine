import { CheckCircle2, Target, Eye, Award as AwardIcon, FlaskConical, ShieldCheck, Microscope, Quote, Heart, Leaf, Star, Users, Sun, Droplet, Briefcase } from "lucide-react";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import type { AboutContent } from "@/types";
import { PageHero } from "@/components/shared/PageHero";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { CertificatesSection } from "@/components/home/CertificatesSection";
import { useSeo } from "@/hooks/useSeo";
import { useSettings } from "@/context/SettingsContext";
import { Skeleton } from "@/components/ui/Skeleton";

function PillarBlock({
  icon: Icon,
  title,
  description,
  points,
  image,
  flip,
}: {
  icon: typeof FlaskConical;
  title: string;
  description: string;
  points: string[];
  image?: string;
  flip?: boolean;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <Reveal direction={flip ? "right" : "left"} className={flip ? "lg:order-2" : ""}>
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-teal-600 text-white shadow-glow">
          <Icon className="h-7 w-7" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">{title}</h3>
        <p className="mt-4 leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
        <ul className="mt-6 space-y-3">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />
              {p}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal direction={flip ? "left" : "right"} delay={0.1} className={flip ? "lg:order-1" : ""}>
        <div className="relative">
          <div className="absolute -right-4 -top-4 h-full w-full rounded-[2.5rem] bg-gradient-to-br from-teal-100 to-mint-100 dark:from-teal-500/10 dark:to-mint-500/10" />
          <div className="relative overflow-hidden rounded-[2.5rem] shadow-card">
            <ResponsiveImage src={image || ""} alt={title} ratio="aspect-[4/3]" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </div>
      </Reveal>
    </div>
  );
}

const DEFAULT_POINTS = [
  "State-of-the-art production lines",
  "Validated processes at every stage",
  "Batch-wise documentation & traceability",
];

const VALUE_ICONS: Record<string, typeof ShieldCheck> = {
  shield: ShieldCheck,
  heart: Heart,
  leaf: Leaf,
  star: Star,
  flask: FlaskConical,
  target: Target,
  award: AwardIcon,
  users: Users,
  sun: Sun,
  droplet: Droplet,
};

export function AboutPage() {
  const { data: about, status } = useDocument<AboutContent>(FIREBASE_COLLECTIONS.about, DOC_IDS.about);
  const { brandName, sections, pageBanners } = useSettings();

  useSeo({
    title: `About Us | ${brandName}`,
    description: about?.story?.paragraphs?.[0] || `Learn about ${brandName}'s story, mission, vision and our world-class manufacturing, research and quality control.`,
    canonicalPath: "/about",
    type: "website",
  });

  const defaultParagraphs = [
    `Welcome to ${brandName} Pvt. Ltd., a rapidly growing Pharmaceutical & Dermaceutical Company committed to delivering innovative, high-quality, safe, and affordable healthcare solutions across Nepal.`,
    `${brandName} specializes in the development, marketing, and distribution of pharmaceutical, dermaceutical, dermatology, skincare, haircare, nutritional, and wellness products. Guided by science, innovation, and quality, we strive to improve the health and well-being of people by providing trusted healthcare solutions for patients, healthcare professionals, pharmacies, hospitals, and business partners throughout Nepal.`,
    `With a strong commitment to excellence, ethical business practices, and continuous innovation, ${brandName} has established a rapidly expanding nationwide presence, serving customers across Kathmandu, Pokhara, Chitwan, Hetauda, Janakpur, Butwal, Nepalgunj, and many other regions of Nepal.`,
  ];

  const paragraphs = about?.story?.paragraphs?.length ? about.story.paragraphs : defaultParagraphs;
  const mission = about?.mission || `To improve lives by providing innovative, safe, effective, and affordable pharmaceutical and dermaceutical products while maintaining the highest standards of quality, ethics, and customer satisfaction.`;
  const vision = about?.vision || `To become one of Nepal's most trusted and respected pharmaceutical and dermaceutical companies by delivering innovative healthcare solutions, strengthening local manufacturing, and creating lasting value for healthcare professionals, business partners, and patients.`;

  const strengths = about?.strengths?.length
    ? about.strengths
    : [
        { label: "High-Quality Products", value: "35+" },
        { label: "Products Under R&D", value: "59+" },
        { label: "Marketing Executives", value: "18" },
        { label: "Experienced Office Staff", value: "6" },
        { label: "Authorized Distributors", value: "75+" },
        { label: "Pharmacies Nationwide", value: "4,000+" },
        { label: "Doctors & Healthcare Pros", value: "200+" },
        { label: "Single-Owner Investment", value: "NPR 10 Cr" },
      ];

  const strengthPoints = about?.strengthPoints?.length
    ? about.strengthPoints
    : [
        "Strong distribution coverage in Kathmandu, Pokhara, Chitwan, Hetauda, Janakpur, Butwal, Nepalgunj — and continuously expanding nationwide.",
        "Our own pharmaceutical manufacturing plant is currently under development in Nepal, reinforcing our vision to strengthen domestic manufacturing capacity and deliver world-class healthcare products.",
      ];

  const defaultValues = [
    { icon: "star", title: "Innovation", description: "Constantly advancing formulations and therapies to better serve patients and skin health." },
    { icon: "shield", title: "Quality", description: "Uncompromising standards of quality across every product and every batch." },
    { icon: "heart", title: "Integrity", description: "Honest and transparent business practices in everything we do." },
    { icon: "flask", title: "Scientific Excellence", description: "Every product is developed with scientific rigor and clinical reasoning." },
    { icon: "users", title: "Customer Satisfaction", description: "Customer satisfaction guides every decision we make." },
    { icon: "target", title: "Ethical Business Practices", description: "Strict adherence to ethics, regulations and compliant practices." },
    { icon: "award", title: "Professional Responsibility", description: "Professional responsibility in serving doctors, partners and patients." },
    { icon: "sun", title: "Continuous Improvement", description: "Continuous improvement in our products, processes and people." },
  ];

  const values = about?.values?.length ? about.values : defaultValues;

  const portfolio = about?.portfolio?.length
    ? about.portfolio
    : [
        "Pharmaceuticals", "Dermaceuticals", "Dermatology Medicines", "Skincare", "Hair Care", "Sunscreens",
        "Hair Growth Solutions", "Anti-Dandruff", "Acne Care", "Stretch Mark Care", "Under Eye Care",
        "Medicated Soaps", "Nutritional Supplements", "Wellness Products", "Personal Care",
      ];

  const whyChooseUs = about?.whyChooseUs?.length
    ? about.whyChooseUs
    : [
        "High-Quality Pharmaceutical & Dermaceutical Products",
        "Scientifically Developed Formulations",
        "Strong Nationwide Distribution Network",
        "Products Available in 4,000+ Pharmacies Across Nepal",
        "Supported by 75+ Authorized Distributors",
        "Trusted by 200+ Doctors and Healthcare Professionals",
        "Experienced Marketing & Business Support Team",
        "Continuous Research & Product Innovation",
        "Commitment to Quality, Safety, and Effectiveness",
        "Customer-Focused and Ethical Business Practices",
      ];

  const commitment = about?.commitment ||
    "At Derm Shine Pharmaceuticals Pvt. Ltd., we believe quality healthcare begins with quality products. We are committed to developing reliable pharmaceutical and dermaceutical solutions that improve patient care and support healthcare professionals throughout Nepal.\n\nThrough continuous innovation, scientific excellence, ethical business practices, and a strong nationwide network, we are working to make quality healthcare more accessible while contributing to the growth of Nepal's pharmaceutical industry.\n\nAs we continue expanding our product portfolio, nationwide distribution network, and our own manufacturing facility, our commitment remains unchanged — to deliver trusted healthcare solutions that improve lives today and for future generations.";

  // Leadership is fully dynamic: only populated leaders (chairman / managing director,
  // or whatever role is set) are shown, and the section heading follows the role.
  const leaders = [about?.chairman, about?.managingDirector]
    .filter((l): l is NonNullable<AboutContent["chairman"]> => Boolean(l?.name));

  const mfg = about?.manufacturing;
  const research = about?.research;
  const quality = about?.quality;

  return (
    <>
      <PageHero
        title={sections["pages.about"].title}
        subtitle={sections["pages.about"].description.replace(/\{brand\}/g, brandName)}
        breadcrumb={[{ label: "About" }]}
        media={pageBanners["about"]}
      />

      {/* Story */}
      <section className="py-20 lg:py-28">
        <SectionShell>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal direction="right">
              <div className="relative">
                <div className="absolute -left-5 -top-5 h-full w-full rounded-[2.5rem] bg-gradient-to-br from-primary-100 to-teal-100 dark:from-primary-500/10 dark:to-teal-500/10" />
                <div className="relative overflow-hidden rounded-[2.5rem] shadow-lift">
                  {status === "loading" ? (
                    <Skeleton className="aspect-[4/3] w-full rounded-[2.5rem]" />
                  ) : (
                    <ResponsiveImage src={about?.story?.image?.url || ""} alt={about?.story?.heading || "Our story"} ratio="aspect-[4/3]" sizes="(min-width: 1024px) 50vw, 100vw" />
                  )}
                </div>
              </div>
            </Reveal>
            <Reveal direction="left" delay={0.1}>
              <span className="inline-flex items-center rounded-full bg-teal-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                Our story
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {about?.story?.heading || "Where science meets care"}
              </h2>
              <div className="mt-5 space-y-4">
                {paragraphs.map((p, i) => (
                  <p key={i} className="leading-relaxed text-slate-500 dark:text-slate-400">{p}</p>
                ))}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {(about?.story?.stats?.length ? about.story.stats : [{ label: "Products", value: 35, suffix: "+" }, { label: "Under development", value: 59, suffix: "+" }, { label: "Distributors", value: 75, suffix: "+" }, { label: "Partner pharmacies", value: 4000, suffix: "+" }]).map((s, i) => (
                  <div key={i} className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
                    <p className="font-display text-2xl font-extrabold text-primary-600 dark:text-primary-400">{s.value}{s.suffix}</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-400">{s.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </SectionShell>
      </section>

      {/* Our Strength */}
      <section className="bg-slate-50 py-20 dark:bg-slate-900/50">
        <SectionShell>
          <Reveal>
            <SectionHeading
              eyebrow={sections["about.strength"].eyebrow}
              title={sections["about.strength"].title}
              description={sections["about.strength"].description}
            />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {strengths.map((s, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <div className="h-full rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <p className="font-display text-3xl font-extrabold text-primary-600 dark:text-primary-400">{s.value}</p>
                  <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {strengthPoints.map((point, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <div className="flex h-full items-start gap-3 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{point}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </SectionShell>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 lg:py-24">
        <SectionShell>
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-3xl border border-slate-100 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-glow">
                  <Target className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">Our Mission</h3>
                <p className="mt-3 leading-relaxed text-slate-500 dark:text-slate-400">{mission}</p>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="h-full rounded-3xl border border-slate-100 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-mint-600 text-white shadow-glow">
                  <Eye className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">Our Vision</h3>
                <p className="mt-3 leading-relaxed text-slate-500 dark:text-slate-400">{vision}</p>
              </div>
            </Reveal>
          </div>
        </SectionShell>
      </section>

      {/* Core Values */}
      <section className="py-20 lg:py-24">
        <SectionShell>
          <Reveal>
            <SectionHeading eyebrow={sections["about.coreValues"].eyebrow} title={sections["about.coreValues"].title} description={sections["about.coreValues"].description} />
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => {
              const Icon = VALUE_ICONS[v.icon] ?? ShieldCheck;
              return (
                <Reveal key={i} delay={i * 0.06}>
                  <div className="group h-full rounded-3xl border border-slate-100 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-teal-50 text-primary-600 ring-1 ring-primary-100 transition group-hover:from-primary-600 group-hover:to-teal-600 group-hover:text-white dark:from-primary-500/10 dark:to-teal-500/10 dark:ring-primary-500/20 dark:text-primary-300">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="mt-4 font-display font-bold text-slate-900 dark:text-white">{v.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{v.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </SectionShell>
      </section>

      {/* Leadership */}
      {leaders.length > 0 && (
        <section className="py-20 lg:py-28">
          <SectionShell>
            <Reveal>
              <SectionHeading
                eyebrow={sections["about.leadership"].eyebrow}
                title={sections["about.leadership"].title || (leaders.length === 1 ? `Message from our ${leaders[0].role || "Managing Director"}` : "Messages from our Leadership")}
                description={sections["about.leadership"].description}
              />
            </Reveal>
            <div className="mx-auto mt-14 max-w-3xl space-y-6">
              {leaders.map((leader) => (
                <Reveal key={leader.name}>
                  <div className="flex flex-col gap-6 rounded-3xl border border-slate-100 bg-white p-8 shadow-soft sm:flex-row dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col items-center gap-4 sm:w-44 sm:shrink-0">
                      {leader.photo?.url ? (
                        <ResponsiveImage src={leader.photo.url} alt={leader.name} ratio="aspect-square" className="h-32 w-32 rounded-2xl" sizes="128px" />
                      ) : (
                        <span className="flex h-32 w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-mint-600 font-display text-4xl font-bold text-white">
                          {leader.name.charAt(0)}
                        </span>
                      )}
                      <p className="text-center font-display font-bold text-slate-900 dark:text-white">{leader.name}</p>
                      <p className="-mt-2 text-center text-xs text-slate-400">{leader.role}</p>
                    </div>
                    <div>
                      <Quote className="h-6 w-6 text-teal-200 dark:text-teal-500/40" />
                      <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{leader.message}</p>
                      <p className="mt-4 font-display text-sm italic text-slate-400">{leader.signature}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </SectionShell>
        </section>
      )}

      {/* Pillars */}
      {(mfg?.description || research?.description || quality?.description) && (
        <section className="bg-slate-50 py-20 lg:py-28 dark:bg-slate-900/50">
          <SectionShell>
            <Reveal>
              <SectionHeading
                eyebrow={sections["about.insideCompany"].eyebrow}
                title={sections["about.insideCompany"].title}
                description={sections["about.insideCompany"].description}
              />
            </Reveal>
            <div className="mt-16 space-y-20">
              <PillarBlock
                icon={FlaskConical}
                title={mfg?.heading || "Manufacturing"}
                description={mfg?.description || "GMP-certified production facilities producing safe, consistent medicines and skincare at scale."}
                points={mfg?.points?.length ? mfg.points : DEFAULT_POINTS}
                image={mfg?.image?.url}
              />
              <PillarBlock
                flip
                icon={Microscope}
                title={research?.heading || "Research & Development"}
                description={research?.description || "An in-house R&D lab developing innovative, science-backed formulations with dermatological testing."}
                points={research?.points?.length ? research.points : DEFAULT_POINTS}
                image={research?.image?.url}
              />
              <PillarBlock
                icon={ShieldCheck}
                title={quality?.heading || "Quality Control"}
                description={quality?.description || "End-to-end quality assurance from raw material to finished goods, with full batch traceability."}
                points={quality?.points?.length ? quality.points : DEFAULT_POINTS}
                image={quality?.image?.url}
              />
            </div>
          </SectionShell>
        </section>
      )}

      {/* Product Portfolio */}
      <section className="py-20 lg:py-24">
        <SectionShell>
          <Reveal>
            <SectionHeading eyebrow={sections["about.portfolio"].eyebrow} title={sections["about.portfolio"].title} description={sections["about.portfolio"].description} />
          </Reveal>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {portfolio.map((item, i) => (
              <Reveal key={i} delay={i * 0.04}>
                <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-soft transition hover:-translate-y-0.5 hover:border-primary-200 hover:text-primary-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-primary-500/40 dark:hover:text-primary-300">
                  <Briefcase className="h-4 w-4 text-primary-500" />
                  {item}
                </span>
              </Reveal>
            ))}
          </div>
        </SectionShell>
      </section>

      {/* Why Choose Us */}
      <section className="bg-slate-50 py-20 lg:py-24 dark:bg-slate-900/50">
        <SectionShell>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal direction="right">
              <SectionHeading eyebrow={sections["about.whyChooseUs"].eyebrow} title={sections["about.whyChooseUs"].title} align="left" />
              <ul className="mt-8 space-y-4">
                {whyChooseUs.map((item, i) => (
                  <Reveal key={i} delay={i * 0.05}>
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-teal-600">
                        <CheckCircle2 className="h-4 w-4 text-white" />
                      </span>
                      <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item}</span>
                    </li>
                  </Reveal>
                ))}
              </ul>
            </Reveal>
            <Reveal direction="left" delay={0.1}>
              <div className="relative">
                <div className="absolute -right-4 -top-4 h-full w-full rounded-[2.5rem] bg-gradient-to-br from-primary-100 to-mint-100 dark:from-primary-500/10 dark:to-mint-500/10" />
                <div className="relative overflow-hidden rounded-[2.5rem] shadow-card">
                  <ResponsiveImage src={about?.story?.image?.url || ""} alt="Derm Shine Pharmaceuticals" ratio="aspect-[4/3]" sizes="(min-width: 1024px) 50vw, 100vw" />
                </div>
              </div>
            </Reveal>
          </div>
        </SectionShell>
      </section>

      {/* Our Commitment */}
      <section className="py-20 lg:py-24">
        <SectionShell>
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary-600 to-teal-600 p-10 shadow-lift sm:p-14">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_90%_0%,rgba(255,255,255,0.25),transparent)]" />
              <div className="relative max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white">
                  <Heart className="h-3.5 w-3.5" /> Our commitment
                </span>
                <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">Our commitment to quality & care</h2>
                <p className="mt-4 whitespace-pre-line leading-relaxed text-primary-50">{commitment}</p>
                <p className="mt-8 font-display text-sm font-semibold uppercase tracking-[0.2em] text-white/90">
                  Derm Shine Pharmaceuticals Pvt. Ltd.
                </p>
                <p className="mt-1 text-sm font-semibold text-teal-200">Innovation · Quality · Trust · Better Healthcare</p>
              </div>
            </div>
          </Reveal>
        </SectionShell>
      </section>

      {/* Timeline */}
      {(about?.timeline?.length ?? 0) > 0 && (
        <section className="py-20 lg:py-28">
          <SectionShell>
            <Reveal>
              <SectionHeading eyebrow={sections["about.milestones"].eyebrow} title={sections["about.milestones"].title} />
            </Reveal>
            <div className="mx-auto mt-14 max-w-3xl">
              <ol className="relative space-y-10 border-l-2 border-primary-100 pl-8 dark:border-primary-500/20">
                {about!.timeline!.map((t, i) => (
                  <Reveal key={t.id} delay={i * 0.05}>
                    <li className="relative">
                      <span className="absolute -left-[41px] flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-teal-600 ring-4 ring-white dark:ring-slate-950">
                        <span className="h-2 w-2 rounded-full bg-white" />
                      </span>
                      <p className="font-display text-sm font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">{t.year}</p>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{t.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{t.description}</p>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </SectionShell>
        </section>
      )}

      {/* Team */}
      {(about?.team?.length ?? 0) > 0 && (
        <section className="bg-slate-50 py-20 lg:py-28 dark:bg-slate-900/50">
          <SectionShell>
            <Reveal>
              <SectionHeading eyebrow={sections["about.people"].eyebrow} title={sections["about.people"].title} />
            </Reveal>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {about!.team!.map((m, i) => (
                <Reveal key={m.id} delay={i * 0.06}>
                  <div className="group h-full rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-soft transition hover:-translate-y-1 hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
                    <div className="mx-auto w-28">
                      {m.photo?.url ? (
                        <ResponsiveImage src={m.photo.url} alt={m.name} ratio="aspect-square" className="rounded-2xl" sizes="112px" />
                      ) : (
                        <span className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-primary-100 to-teal-100 font-display text-3xl font-bold text-primary-600 dark:from-primary-500/20 dark:to-teal-500/20 dark:text-primary-300">
                          {m.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 font-display font-bold text-slate-900 dark:text-white">{m.name}</h3>
                    <p className="text-xs font-medium text-primary-600 dark:text-primary-400">{m.role}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-400">{m.bio}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </SectionShell>
        </section>
      )}

      {/* Awards */}
      {(about?.awards?.length ?? 0) > 0 && (
        <section className="py-20 lg:py-24">
          <SectionShell>
            <Reveal>
              <div className="flex items-center gap-3">
                <AwardIcon className="h-8 w-8 text-amber-500" />
                <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Awards & recognition</h2>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {about!.awards!.map((a, i) => (
                <Reveal key={a.id} delay={i * 0.06}>
                  <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/10">
                      <AwardIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-500">{a.year}</p>
                      <h3 className="mt-0.5 font-display font-bold text-slate-900 dark:text-white">{a.title}</h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{a.description}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </SectionShell>
        </section>
      )}

      <CertificatesSection />
    </>
  );
}
