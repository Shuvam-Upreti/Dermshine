import type { SectionCopy, FooterBadge } from "@/types";

/**
 * Default eyebrow / title / description for every public section, keyed by
 * a stable id like "home.whyChooseUs" or "about.coreValues". These are the
 * fallbacks used when Settings → Sections has no override yet, and they are
 * what the admin UI edits.
 */
export const DEFAULT_SECTIONS: Record<string, SectionCopy> = {
  "home.hero": {
    eyebrow: "Made in Nepal",
    title: "Better Healthcare for Every Nepali Family",
    description: "Pharmaceutical, dermaceutical, dermatology, skincare, haircare, nutritional and wellness products — trusted by doctors, distributors and 4,000+ pharmacies across Nepal.",
  },
  "home.featured": {
    eyebrow: "Our range",
    title: "",
    description: "A curated selection of our most trusted medicines, skincare and healthcare solutions.",
  },
  "home.clients": {
    eyebrow: "Trusted by leading hospitals, pharmacies & distributors",
    title: "",
    description: "",
  },
  "home.whyChooseUs": {
    eyebrow: "Why choose us",
    title: "Quality you can trust, care you can feel",
    description: "We combine pharmaceutical precision with skincare science to deliver products that earn trust — one batch at a time.",
  },
  "home.certifications": {
    eyebrow: "Certifications",
    title: "Globally certified quality",
    description: "Our manufacturing facilities are certified by leading international regulatory bodies.",
  },
  "home.gallery": {
    eyebrow: "Inside our world",
    title: "Life at our facilities",
    description: "A glimpse into our manufacturing plants, R&D labs and quality control centres.",
  },
  "home.announcements": {
    eyebrow: "Stay updated",
    title: "Latest announcements",
    description: "Product launches, events, offers and company news — all in one place.",
  },
  "home.testimonials": {
    eyebrow: "Testimonials",
    title: "Trusted by partners worldwide",
    description: "Doctors, distributors and patients across the globe rely on our uncompromising quality.",
  },
  "home.newsletter": {
    eyebrow: "",
    title: "Stay in the loop",
    description: "Subscribe for product launches, offers and industry insights. No spam, ever.",
  },
  "home.cta": {
    eyebrow: "Let's work together",
    title: "Partner with {brand} for quality healthcare products",
    description: "Whether you are a distributor, hospital or retail chain — our team is ready to support you with world-class products and service.",
  },
  "pages.about": {
    eyebrow: "",
    title: "About Us",
    description: "Quality, science and care — the story behind {brand}.",
  },
  "pages.products": {
    eyebrow: "",
    title: "Our Products",
    description: "Medicines, skincare and healthcare solutions engineered with science and care.",
  },
  "pages.announcements": {
    eyebrow: "",
    title: "Announcements",
    description: "New launches, events, offers and company news — straight from the source.",
  },
  "about.strength": {
    eyebrow: "Our strength",
    title: "A strong nationwide healthcare network",
    description: "Built through dedicated professionals, trusted business partners and continuous innovation.",
  },
  "about.coreValues": {
    eyebrow: "Core values",
    title: "What we stand for",
    description: "The principles that guide every product we make and every relationship we build.",
  },
  "about.leadership": {
    eyebrow: "Leadership",
    title: "",
    description: "Guided by a clear vision of innovation, quality and nationwide growth.",
  },
  "about.insideCompany": {
    eyebrow: "Inside our company",
    title: "Manufacturing · Research · Quality",
    description: "Three pillars that define everything we make.",
  },
  "about.portfolio": {
    eyebrow: "Product portfolio",
    title: "What we offer",
    description: "An expanding range of pharmaceutical, dermaceutical and personal-care products — every one developed with a focus on quality, safety, effectiveness and patient satisfaction.",
  },
  "about.whyChooseUs": {
    eyebrow: "Why choose us",
    title: "Why doctors, distributors and pharmacies trust Derm Shine",
    description: "",
  },
  "about.milestones": {
    eyebrow: "Milestones",
    title: "Our journey through the years",
    description: "",
  },
  "about.people": {
    eyebrow: "Our people",
    title: "Meet the team behind the science",
    description: "",
  },
};

/** Ordered list of section ids — drives the Settings → Sections editor. */
export const SECTION_KEYS = Object.keys(DEFAULT_SECTIONS);

/** Page ids that can have a custom background image/video banner. */
export const BANNER_KEYS = ["home", "about", "products", "announcements", "contact"] as const;

export const BANNER_LABELS: Record<string, string> = {
  home: "Home",
  about: "About Us",
  products: "Products",
  announcements: "Announcements",
  contact: "Contact",
};

/** Footer badge icon choices. */
export const FOOTER_BADGE_ICONS = ["shield", "leaf", "flask", "award", "check"] as const;

export const DEFAULT_FOOTER_BADGES: FooterBadge[] = [
  { id: "badge-gmp", label: "GMP Certified", icon: "shield" },
  { id: "badge-quality", label: "Quality First", icon: "leaf" },
];
