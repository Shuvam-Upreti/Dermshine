import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { SiteSettings } from "@/types";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";

/**
 * Global site settings (brand name, contact, footer, SEO defaults).
 * Falls back to graceful defaults so the site still renders before any
 * content has been seeded.
 */
type SettingsContextValue = {
  settings: SiteSettings | null;
  brandName: string;
  tagline: string;
  logoUrl: string;
  loading: boolean;
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const FALLBACK: Omit<SiteSettings, "id"> = {
  brandName: "Derm Shine Pharmaceuticals",
  tagline: "Innovation · Quality · Trust · Better Healthcare",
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
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, status } = useDocument<SiteSettings>(
    FIREBASE_COLLECTIONS.settings,
    DOC_IDS.settings,
  );

  const value = useMemo<SettingsContextValue>(() => {
    const s = data ?? null;
    return {
      settings: s,
      brandName: s?.brandName || FALLBACK.brandName,
      tagline: s?.tagline || FALLBACK.tagline,
      logoUrl: s?.logoUrl || "",
      loading: status === "loading",
    };
  }, [data, status]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

export { FALLBACK as DEFAULT_SETTINGS };
