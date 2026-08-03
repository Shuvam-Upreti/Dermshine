import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import type { ContactInfo, HomeContent } from "@/types";
import { Accordion } from "@/components/ui/Accordion";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { useDocument } from "@/hooks/useFirestore";

const DEFAULT_FAQ = [
  { id: "f1", question: "How can I become a distributor?", answer: "Send us an inquiry through the contact page and our business development team will get back to you within 48 hours with partnership details." },
  { id: "f2", question: "Are your products dermatologically tested?", answer: "Yes. All skincare products are dermatologically tested and every pharmaceutical batch is manufactured under WHO-GMP guidelines." },
  { id: "f3", question: "Do you provide export support?", answer: "Absolutely. We serve customers in 30+ countries and handle export documentation, registration dossiers and logistics." },
];

const DEFAULT_STATS = [
  { value: "24/7", label: "Support" },
  { value: "30+", label: "Countries" },
  { value: "100%", label: "GMP compliant" },
];

export function FAQSection() {
  const { data } = useDocument<ContactInfo>(FIREBASE_COLLECTIONS.contact, DOC_IDS.contact);
  const { data: home } = useDocument<HomeContent>(FIREBASE_COLLECTIONS.home, DOC_IDS.home);
  const faq = data?.faq?.length ? data.faq : DEFAULT_FAQ;
  const stats = home?.statsSection?.items?.filter((s) => s.value || s.label).length
    ? home.statsSection.items.filter((s) => s.value || s.label)
    : DEFAULT_STATS;

  if (!faq.length) return null;

  return (
    <section className="py-20 lg:py-28">
      <SectionShell>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div>
              <SectionHeading
                align="left"
                eyebrow={home?.statsSection?.eyebrow || "FAQ"}
                title={home?.statsSection?.title || "Frequently asked questions"}
                description={home?.statsSection?.description || "Quick answers to the questions we hear most often. Don't see yours? Reach out anytime."}
              />
              <div className="mt-8 grid grid-cols-3 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
                    <p className="font-display text-2xl font-extrabold text-primary-600 dark:text-primary-400">{s.value}</p>
                    <p className="mt-1 text-xs font-medium text-slate-400">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <Accordion items={faq} />
          </Reveal>
        </div>
      </SectionShell>
    </section>
  );
}
