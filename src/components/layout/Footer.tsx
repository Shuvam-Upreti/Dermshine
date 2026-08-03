import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, Linkedin, Youtube, MessageCircle, Mail, Phone, MapPin, Clock, ShieldCheck, FlaskConical, Leaf, Award, CheckCircle2 } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Product, SocialLink } from "@/types";
import { NewsletterSection } from "@/components/home/NewsletterSection";

const SOCIAL_ICONS: Record<string, typeof Facebook> = {
  facebook: Facebook,
  twitter: Twitter,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
  whatsapp: MessageCircle,
};

const BADGE_ICONS: Record<string, typeof ShieldCheck> = {
  shield: ShieldCheck,
  leaf: Leaf,
  flask: FlaskConical,
  award: Award,
  check: CheckCircle2,
};

export function Footer() {
  const { settings, brandName, tagline, footerBadges } = useSettings();
  const { data: products } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const contact = settings?.contact;

  const featured = products.filter((p) => p.featured && p.status === "active").slice(0, 6);
  const quickLinks = [
    { to: "/about", label: "About Us" },
    { to: "/products", label: "Products" },
    { to: "/announcements", label: "Announcements" },
    { to: "/contact", label: "Contact Us" },
    { to: "/admin", label: "Admin Login" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_80%_0%,rgba(49,153,240,0.06),transparent)]" />
      {settings?.footer?.showNewsletter !== false && <NewsletterSection />}
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            {settings?.logoUrl ? (
              <img src={settings.logoUrl} alt={brandName} className="h-10 w-auto object-contain" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-teal-500 text-sm font-bold text-white">
                D
              </span>
            )}
            <span className="font-display text-lg font-bold text-slate-900 dark:text-white">{brandName}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {settings?.footer?.about || "A Nepal-based pharmaceutical and dermaceutical company delivering quality medicines and clinically proven skin care, trusted by doctors, distributors and pharmacies across Nepal."}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {footerBadges.map((b) => {
              const Icon = BADGE_ICONS[b.icon] ?? ShieldCheck;
              return (
                <span key={b.id} className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-500/10 dark:text-primary-300">
                  <Icon className="h-3.5 w-3.5" /> {b.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Company</h4>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-sm text-slate-500 transition hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Featured products */}
        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Featured Products</h4>
          <ul className="mt-4 space-y-2.5">
            {featured.map((p) => (
              <li key={p.id}>
                <Link to={`/products/${p.slug}`} className="text-sm text-slate-500 transition hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400">
                  {p.name}
                </Link>
              </li>
            ))}
            {featured.length === 0 && (
              <li className="text-sm text-slate-400">Products coming soon.</li>
            )}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Get in touch</h4>
          <ul className="mt-4 space-y-3 text-sm text-slate-500 dark:text-slate-400">
            {contact?.address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
                <span>{contact.address}</span>
              </li>
            )}
            {contact?.phone && (
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-primary-500" />
                <a href={`tel:${contact.phone}`} className="hover:text-primary-600">{contact.phone}</a>
              </li>
            )}
            {contact?.email && (
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-primary-500" />
                <a href={`mailto:${contact.email}`} className="hover:text-primary-600">{contact.email}</a>
              </li>
            )}
            {contact?.officeHours?.[0] && (
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
                <span>{contact.officeHours[0].days} · {contact.officeHours[0].time}</span>
              </li>
            )}
          </ul>
          <div className="mt-5 flex items-center gap-2">
            {(contact?.socials?.length
              ? contact.socials
              : ([
                  { id: "fb", label: "Facebook", url: "#", icon: "facebook" as const },
                  { id: "ig", label: "Instagram", url: "#", icon: "instagram" as const },
                  { id: "li", label: "LinkedIn", url: "#", icon: "linkedin" as const },
                  { id: "yt", label: "YouTube", url: "#", icon: "youtube" as const },
                ] as SocialLink[])).map((s, i) => {
              const Icon = SOCIAL_ICONS[s.icon ?? ""] ?? Facebook;
              return s.url ? (
                <a
                  key={i}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label || s.icon}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-500 shadow-soft transition hover:-translate-y-0.5 hover:text-primary-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ) : (
                <span key={i} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-400 shadow-soft dark:bg-slate-800">
                  <Icon className="h-4 w-4" />
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative border-t border-slate-100 dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {settings?.footer?.copyrightText || `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <FlaskConical className="h-3.5 w-3.5 text-primary-400" />
            Made with care · {tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
