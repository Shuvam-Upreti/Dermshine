import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import type { SiteSettings, ProductHighlight, SectionCopy, PageBannerMedia, FooterBadge } from "@/types";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import { DEFAULT_CURRENCY, DEFAULT_HIGHLIGHTS } from "@/lib/highlights";
import { DEFAULT_SECTIONS, BANNER_KEYS, DEFAULT_FOOTER_BADGES } from "@/lib/sections";
import { applyBrandTheme, DEFAULT_THEME } from "@/lib/theme";
import { SiteSkeleton } from "@/components/ui/SiteSkeleton";

/**
 * Global site settings (brand name, contact, footer, SEO defaults).
 * Falls back to graceful defaults so the site still renders before any
 * content has been seeded.
 */
type SettingsContextValue = {
  settings: SiteSettings | null;
  brandName: string;
  tagline: string;
  topBarText: string;
  logoUrl: string;
  currency: { code: string; symbol: string };
  productHighlights: ProductHighlight[];
  /** Editable section headings (eyebrow/title/description) merged over defaults. */
  sections: Record<string, SectionCopy>;
  /** Background image/video per page banner, keyed by page id. */
  pageBanners: Record<string, PageBannerMedia>;
  footerBadges: FooterBadge[];
  loading: boolean;
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const FALLBACK: Omit<SiteSettings, "id"> = {
  brandName: "Derm Shine Pharmaceuticals",
  tagline: "Innovation · Quality · Trust · Better Healthcare",
  topBarText: "Trusted by 4,000+ pharmacies across Nepal",
  logoUrl: "",
  faviconUrl: "",
  admins: [],
  defaultSeo: {
    title: "Derm Shine Pharmaceuticals Pvt. Ltd. — Innovation · Quality · Trust · Better Healthcare",
    description:
      "A Nepal-based pharmaceutical and dermaceutical company delivering innovative, high-quality, safe and affordable healthcare solutions — trusted by doctors, distributors and 4,000+ pharmacies across Nepal.",
    image: "",
  },
  contact: {
    address: "",
    phone: "",
    mobile: "",
    email: "",
    website: "",
    mapEmbed: "",
    officeHours: [],
    socials: [],
  },
  theme: { primaryColor: "#1b7bd8", accentColor: "#0d9488" },
  footer: { about: "", showNewsletter: true, copyrightText: "" },
  currency: DEFAULT_CURRENCY,
  productHighlights: DEFAULT_HIGHLIGHTS,
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, status } = useDocument<SiteSettings>(
    FIREBASE_COLLECTIONS.settings,
    DOC_IDS.settings,
  );

  // Apply the brand colors from Settings → Theme to the whole site.
  useEffect(() => {
    applyBrandTheme(
      data?.theme?.primaryColor || DEFAULT_THEME.primaryColor,
      data?.theme?.accentColor || DEFAULT_THEME.accentColor,
    );
  }, [data]);

  const value = useMemo<SettingsContextValue>(() => {
    const s = data ?? null;
    const overrides = s?.sections ?? {};
    const sections: Record<string, SectionCopy> = {};
    for (const key of Object.keys(DEFAULT_SECTIONS)) {
      sections[key] = { ...DEFAULT_SECTIONS[key], ...(overrides[key] ?? {}) };
    }
    const bannerOverrides = s?.pageBanners ?? {};
    const pageBanners: Record<string, PageBannerMedia> = {};
    for (const key of BANNER_KEYS) {
      pageBanners[key] = bannerOverrides[key] ?? {};
    }
    return {
      settings: s,
      brandName: s?.brandName || FALLBACK.brandName,
      tagline: s?.tagline || FALLBACK.tagline,
      topBarText: s?.topBarText || FALLBACK.topBarText || "",
      logoUrl: s?.logoUrl || "",
      currency: s?.currency ?? DEFAULT_CURRENCY,
      productHighlights: s?.productHighlights?.length ? s.productHighlights : DEFAULT_HIGHLIGHTS,
      sections,
      pageBanners,
      footerBadges: s?.footer?.badges?.length ? s.footer.badges : DEFAULT_FOOTER_BADGES,
      loading: status === "loading",
    };
  }, [data, status]);

  // While settings are still being fetched, show a skeleton instead of the
  // default UI so there is no flash of fallback content. The fallback UI only
  // appears once we know nothing has been seeded yet.
  if (status === "loading") {
    return (
      <SettingsContext.Provider value={value}>
        <SiteSkeleton />
      </SettingsContext.Provider>
    );
  }

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

export { FALLBACK as DEFAULT_SETTINGS };
