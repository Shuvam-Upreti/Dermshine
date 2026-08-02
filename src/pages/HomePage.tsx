import { useSeo } from "@/hooks/useSeo";
import { HeroSlider } from "@/components/home/HeroSlider";
import { StatsSection } from "@/components/home/StatsSection";
import { CompanyOverview } from "@/components/home/CompanyOverview";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { LatestAnnouncement } from "@/components/home/LatestAnnouncement";
import { Testimonials } from "@/components/home/Testimonials";
import { CertificatesSection } from "@/components/home/CertificatesSection";
import { ClientsSection } from "@/components/home/ClientsSection";
import { GallerySection } from "@/components/home/GallerySection";
import { FAQSection } from "@/components/home/FAQSection";
import { CTASection } from "@/components/home/CTASection";
import { useSettings } from "@/context/SettingsContext";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import type { AboutContent } from "@/types";

export function HomePage() {
  const { brandName, tagline, settings } = useSettings();
  const { data: about } = useDocument<AboutContent>(FIREBASE_COLLECTIONS.about, DOC_IDS.about);

  useSeo({
    title: settings?.defaultSeo?.title || `${brandName} — Innovation · Quality · Trust · Better Healthcare`,
    description:
      settings?.defaultSeo?.description ||
      `${brandName} is a Nepal-based pharmaceutical and dermaceutical company delivering innovative, high-quality, safe and affordable healthcare solutions nationwide.`,
    image: settings?.defaultSeo?.image,
    type: "website",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: brandName,
      description: tagline,
      url: window.location.origin,
      sameAs: (settings?.contact?.socials ?? []).map((s) => s.url).filter(Boolean),
    },
  });

  return (
    <>
      <HeroSlider />
      <StatsSection about={about} />
      <CompanyOverview />
      <WhyChooseUs />
      <FeaturedProducts />
      <LatestAnnouncement />
      <CertificatesSection compact />
      <Testimonials />
      <ClientsSection />
      <GallerySection />
      <FAQSection />
      <CTASection />
    </>
  );
}
