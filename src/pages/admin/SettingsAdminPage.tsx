import { useEffect, useMemo, useState } from "react";
import { Save, Palette, Globe, Layout as LayoutIcon, ShieldCheck, Phone, Plus, Trash2, Package, Type as TypeIcon, RotateCcw, Image as ImageIcon } from "lucide-react";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import { settingsService } from "@/services/site";
import type { SiteSettings, SocialLink, ProductHighlight, SectionCopy, PageBannerMedia, FooterBadge } from "@/types";
import { DEFAULT_SETTINGS } from "@/context/SettingsContext";
import { HIGHLIGHT_ICON_KEYS, DEFAULT_CURRENCY, DEFAULT_HIGHLIGHTS } from "@/lib/highlights";
import { DEFAULT_SECTIONS, SECTION_KEYS, BANNER_KEYS, BANNER_LABELS, FOOTER_BADGE_ICONS, DEFAULT_FOOTER_BADGES } from "@/lib/sections";
import { DEFAULT_THEME, THEME_PRESETS } from "@/lib/theme";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { Field, Input, Textarea, Checkbox } from "@/components/ui/Field";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";
import { logError } from "@/lib/logger";

const uid = () => Math.random().toString(36).slice(2, 10);

export function SettingsAdminPage() {
  const { data, status } = useDocument<SiteSettings>(FIREBASE_COLLECTIONS.settings, DOC_IDS.settings);
  const { toast } = useToast();
  const [draft, setDraft] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setDraft(data);
  }, [data]);

  const patch = (p: Partial<SiteSettings>) => setDraft((d) => (d ? { ...d, ...p } : d));

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await settingsService.save(draft);
      toast("Settings saved", "success");
    } catch (err) {
      logError("Failed to save settings", err);
      toast("Failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  const d = draft;

  const tabs = useMemo(() => {
    if (!d) return [];

    function updateSocial(i: number, s: SocialLink) {
      if (!d) return;
      patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), socials: (d.contact?.socials ?? []).map((x, idx) => (idx === i ? s : x)) } });
    }

    function updateHighlight(i: number, h: ProductHighlight) {
      if (!d) return;
      patch({ productHighlights: (d.productHighlights ?? DEFAULT_HIGHLIGHTS).map((x, idx) => (idx === i ? h : x)) });
    }

    function updateSection(key: string, s: SectionCopy) {
      if (!d) return;
      patch({ sections: { ...(d.sections ?? {}), [key]: s } });
    }

    function updateBanner(key: string, media: PageBannerMedia) {
      if (!d) return;
      patch({ pageBanners: { ...(d.pageBanners ?? {}), [key]: media } });
    }

    const sectionLabel = (key: string) =>
      key.split(".").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" · ");

    return [
      {
        id: "general",
        label: "Branding",
        icon: <LayoutIcon className="h-4 w-4" />,
        content: (
          <div className="space-y-6">
            <AdminFormCard title="Brand" description="Site name and tagline shown in the navbar, footer and browser tab.">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Brand name" required><Input value={d.brandName} onChange={(e) => patch({ brandName: e.target.value })} /></Field>
                <Field label="Tagline"><Input value={d.tagline} onChange={(e) => patch({ tagline: e.target.value })} /></Field>
              </div>
              <div className="mt-5">
                <Field label="Top bar text" hint="Trust line shown above the navbar (e.g. “Trusted by 4,000+ pharmacies across Nepal”).">
                  <Input value={d.topBarText ?? ""} onChange={(e) => patch({ topBarText: e.target.value })} placeholder="Trusted by 4,000+ pharmacies across Nepal" />
                </Field>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <ImageUploader label="Logo" value={{ url: d.logoUrl }} onChange={(img) => patch({ logoUrl: img.url })} ratio="aspect-[3/1]" folder="pharma_brand" />
                <ImageUploader label="Favicon" value={{ url: d.faviconUrl }} onChange={(img) => patch({ faviconUrl: img.url })} ratio="aspect-square" folder="pharma_brand" />
              </div>
            </AdminFormCard>
          </div>
        ),
      },
      {
        id: "seo",
        label: "SEO",
        icon: <Globe className="h-4 w-4" />,
        content: (
          <AdminFormCard title="Default SEO" description="Used as a fallback for pages that don't set their own meta tags.">
            <div className="grid gap-5">
              <Field label="Default title" hint="~60 characters recommended"><Input value={d.defaultSeo?.title ?? ""} onChange={(e) => patch({ defaultSeo: { ...(d.defaultSeo ?? { title: "", description: "", image: "" }), title: e.target.value } })} /></Field>
              <Field label="Default description" hint="~155 characters recommended"><Textarea rows={3} value={d.defaultSeo?.description ?? ""} onChange={(e) => patch({ defaultSeo: { ...(d.defaultSeo ?? { title: "", description: "", image: "" }), description: e.target.value } })} /></Field>
              <ImageUploader label="Default social share image" value={{ url: d.defaultSeo?.image ?? "" }} onChange={(img) => patch({ defaultSeo: { ...(d.defaultSeo ?? { title: "", description: "", image: "" }), image: img.url } })} ratio="aspect-[16/9]" folder="pharma_brand" />
            </div>
          </AdminFormCard>
        ),
      },
      {
        id: "theme",
        label: "Theme",
        icon: <Palette className="h-4 w-4" />,
        content: (
          <AdminFormCard title="Brand colors" description="These colors re-theme the entire site instantly — buttons, links, gradients and highlights.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Primary color">
                <div className="flex items-center gap-3">
                  <input type="color" value={d.theme?.primaryColor ?? DEFAULT_SETTINGS.theme.primaryColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_THEME), primaryColor: e.target.value } })} className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800" />
                  <Input value={d.theme?.primaryColor ?? DEFAULT_SETTINGS.theme.primaryColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_THEME), primaryColor: e.target.value } })} />
                </div>
              </Field>
              <Field label="Accent color">
                <div className="flex items-center gap-3">
                  <input type="color" value={d.theme?.accentColor ?? DEFAULT_SETTINGS.theme.accentColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_THEME), accentColor: e.target.value } })} className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800" />
                  <Input value={d.theme?.accentColor ?? DEFAULT_SETTINGS.theme.accentColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_THEME), accentColor: e.target.value } })} />
                </div>
              </Field>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Defaults — Primary: <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">#1b7bd8</span> (Medical blue) · Accent: <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">#0d9488</span> (Teal). Pick a preset below or enter your own hex code.
            </p>
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Presets</p>
              <div className="flex flex-wrap gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => patch({ theme: { ...(d.theme ?? DEFAULT_THEME), primaryColor: preset.primaryColor, accentColor: preset.accentColor } })}
                    className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-soft transition hover:border-primary-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <span className="flex -space-x-1">
                      <span className="h-4 w-4 rounded-full ring-2 ring-white dark:ring-slate-800" style={{ backgroundColor: preset.primaryColor }} />
                      <span className="h-4 w-4 rounded-full ring-2 ring-white dark:ring-slate-800" style={{ backgroundColor: preset.accentColor }} />
                    </span>
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </AdminFormCard>
        ),
      },
      {
        id: "products",
        label: "Products",
        icon: <Package className="h-4 w-4" />,
        content: (
          <div className="space-y-6">
            <AdminFormCard title="Currency" description="Symbol and code shown next to product prices on the public site.">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Currency code">
                  <Input value={d.currency?.code ?? DEFAULT_CURRENCY.code} onChange={(e) => patch({ currency: { ...DEFAULT_CURRENCY, ...(d.currency ?? {}), code: e.target.value } })} placeholder="NPR" />
                </Field>
                <Field label="Currency symbol">
                  <Input value={d.currency?.symbol ?? DEFAULT_CURRENCY.symbol} onChange={(e) => patch({ currency: { ...DEFAULT_CURRENCY, ...(d.currency ?? {}), symbol: e.target.value } })} placeholder="Rs." />
                </Field>
              </div>
              <p className="mt-4 text-xs text-slate-400">Example shown on a product: <span className="font-semibold text-slate-600 dark:text-slate-300">{d.currency?.symbol || DEFAULT_CURRENCY.symbol}1,250 {d.currency?.code || DEFAULT_CURRENCY.code}</span></p>
            </AdminFormCard>
            <AdminFormCard title="Product highlights" description="The quality cards shown on every product page (e.g. GMP certified, Tested, Shelf life).">
              {(d.productHighlights?.length ? d.productHighlights : DEFAULT_HIGHLIGHTS).map((h, i) => (
                <div key={i} className="mb-3 grid gap-2 rounded-2xl border border-slate-100 p-3 dark:border-slate-800 sm:grid-cols-[150px_1fr_1fr_auto]">
                  <select
                    value={h.icon}
                    onChange={(e) => updateHighlight(i, { ...h, icon: e.target.value })}
                    className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {HIGHLIGHT_ICON_KEYS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <Input placeholder="Label (e.g. GMP certified)" value={h.label} onChange={(e) => updateHighlight(i, { ...h, label: e.target.value })} />
                  <Input placeholder="Sub-label (e.g. WHO-GMP)" value={h.sub} onChange={(e) => updateHighlight(i, { ...h, sub: e.target.value })} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => patch({ productHighlights: (d.productHighlights ?? DEFAULT_HIGHLIGHTS).filter((_, idx) => idx !== i) })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => patch({ productHighlights: [...(d.productHighlights ?? DEFAULT_HIGHLIGHTS), { icon: "shield", label: "", sub: "" }] })}><Plus className="h-4 w-4" /> Add highlight</Button>
            </AdminFormCard>
          </div>
        ),
      },
      {
        id: "sections",
        label: "Sections",
        icon: <TypeIcon className="h-4 w-4" />,
        content: (
          <div className="space-y-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Edit the eyebrow, title and description shown above every public section. Leave a field empty to fall back to its default.
            </p>
            {SECTION_KEYS.map((key) => {
              const copy = d.sections?.[key] ?? DEFAULT_SECTIONS[key];
              return (
                <AdminFormCard
                  key={key}
                  title={sectionLabel(key)}
                  actions={
                    d.sections?.[key] ? (
                      <Button type="button" variant="outline" size="sm" onClick={() => patch({ sections: Object.fromEntries(Object.entries(d.sections ?? {}).filter(([k]) => k !== key)) })}>
                        <RotateCcw className="h-3.5 w-3.5" /> Reset to default
                      </Button>
                    ) : undefined
                  }
                >
                  <div className="grid gap-4">
                    <Field label="Eyebrow"><Input value={copy.eyebrow} onChange={(e) => updateSection(key, { ...copy, eyebrow: e.target.value })} placeholder={DEFAULT_SECTIONS[key].eyebrow} /></Field>
                    <Field label="Title" hint="Leave empty to use the default"><Input value={copy.title} onChange={(e) => updateSection(key, { ...copy, title: e.target.value })} placeholder={DEFAULT_SECTIONS[key].title || "(default)"} /></Field>
                    <Field label="Description"><Textarea rows={2} value={copy.description} onChange={(e) => updateSection(key, { ...copy, description: e.target.value })} placeholder={DEFAULT_SECTIONS[key].description} /></Field>
                  </div>
                </AdminFormCard>
              );
            })}
          </div>
        ),
      },
      {
        id: "banners",
        label: "Banners",
        icon: <ImageIcon className="h-4 w-4" />,
        content: (
          <div className="space-y-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Set a background image or video for each page banner. Text stays readable thanks to an automatic dark overlay.
            </p>
            {BANNER_KEYS.map((key) => {
              const banner = d.pageBanners?.[key] ?? {};
              return (
                <AdminFormCard
                  key={key}
                  title={`${BANNER_LABELS[key]} banner`}
                  actions={
                    d.pageBanners?.[key] ? (
                      <Button type="button" variant="outline" size="sm" onClick={() => patch({ pageBanners: Object.fromEntries(Object.entries(d.pageBanners ?? {}).filter(([k]) => k !== key)) })}>
                        <RotateCcw className="h-3.5 w-3.5" /> Clear banner
                      </Button>
                    ) : undefined
                  }
                >
                  <div className="grid gap-5 lg:grid-cols-2">
                    <ImageUploader label="Background image" value={banner.image} onChange={(img) => updateBanner(key, { ...banner, image: img })} ratio="aspect-[21/9]" accept="image" />
                    <ImageUploader label="Background video" value={banner.video} onChange={(vid) => updateBanner(key, { ...banner, video: vid })} ratio="aspect-[21/9]" accept="video" aspect="video" />
                  </div>
                </AdminFormCard>
              );
            })}
          </div>
        ),
      },
      {
        id: "contact",
        label: "Contact",
        icon: <Phone className="h-4 w-4" />,
        content: (
          <div className="space-y-6">
            <AdminFormCard title="Contact details" description="Phone and address shown in the navbar and footer.">
              <div className="grid gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Phone (landline)"><Input value={d.contact?.phone ?? ""} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), phone: e.target.value } })} placeholder="+977 1 401 2345" /></Field>
                  <Field label="Mobile"><Input value={d.contact?.mobile ?? ""} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), mobile: e.target.value } })} placeholder="+977 98 4000 0000" /></Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Email"><Input value={d.contact?.email ?? ""} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), email: e.target.value } })} placeholder="info@dermshine.com.np" /></Field>
                  <Field label="Website"><Input value={d.contact?.website ?? ""} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), website: e.target.value } })} placeholder="https://www.dermshine.com.np" /></Field>
                </div>
                <Field label="Address"><Textarea rows={2} value={d.contact?.address ?? ""} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), address: e.target.value } })} /></Field>
                <Field label="Google Map embed" hint="Optional — paste the full iframe embed code from Google Maps.">
                  <Textarea rows={3} value={d.contact?.mapEmbed ?? ""} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), mapEmbed: e.target.value } })} placeholder='<iframe src="https://www.google.com/maps/embed?pb=…"></iframe>' />
                </Field>
              </div>
            </AdminFormCard>
            <AdminFormCard title="Office hours">
              {(d.contact?.officeHours?.length ? d.contact.officeHours : [{ days: "", time: "" }]).map((h, i) => (
                <div key={i} className="mb-3 flex gap-2">
                  <Input placeholder="Days (e.g. Sun – Fri)" value={h.days} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), officeHours: (d.contact?.officeHours ?? []).map((x, idx) => (idx === i ? { ...x, days: e.target.value } : x)) } })} />
                  <Input placeholder="Time (e.g. 9:00 AM – 6:00 PM)" value={h.time} onChange={(e) => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), officeHours: (d.contact?.officeHours ?? []).map((x, idx) => (idx === i ? { ...x, time: e.target.value } : x)) } })} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), officeHours: (d.contact?.officeHours ?? []).filter((_, idx) => idx !== i) } })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), officeHours: [...(d.contact?.officeHours ?? []), { days: "", time: "" }] } })}><Plus className="h-4 w-4" /> Add hours</Button>
            </AdminFormCard>
            <AdminFormCard title="Social media links" description="Shown as icons in the footer.">
              {(d.contact?.socials ?? []).map((s, i) => (
                <div key={s.id} className="mb-3 grid gap-2 sm:grid-cols-3">
                  <Input placeholder="Label" value={s.label} onChange={(e) => updateSocial(i, { ...s, label: e.target.value })} />
                  <select
                    value={s.icon ?? "facebook"}
                    onChange={(e) => updateSocial(i, { ...s, icon: e.target.value as SocialLink["icon"] })}
                    className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {["facebook", "twitter", "instagram", "linkedin", "youtube", "whatsapp"].map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <Input placeholder="https://…" value={s.url} onChange={(e) => updateSocial(i, { ...s, url: e.target.value })} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), socials: (d.contact?.socials ?? []).filter((_, idx) => idx !== i) } })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => patch({ contact: { ...DEFAULT_SETTINGS.contact, ...(d.contact ?? {}), socials: [...(d.contact?.socials ?? []), { id: uid(), label: "", icon: "facebook", url: "" }] } })}><Plus className="h-4 w-4" /> Add social link</Button>
            </AdminFormCard>
          </div>
        ),
      },
      {
        id: "footer",
        label: "Footer",
        icon: <LayoutIcon className="h-4 w-4" />,
        content: (
          <AdminFormCard title="Footer" description="About text and newsletter toggle for the site footer.">
            <div className="grid gap-5">
              <Field label="About text"><Textarea rows={3} value={d.footer?.about ?? ""} onChange={(e) => patch({ footer: { ...(d.footer ?? DEFAULT_SETTINGS.footer), about: e.target.value } })} /></Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Copyright text"><Input value={d.footer?.copyrightText ?? ""} onChange={(e) => patch({ footer: { ...(d.footer ?? DEFAULT_SETTINGS.footer), copyrightText: e.target.value } })} /></Field>
                <div className="flex items-end pb-1">
                  <Checkbox label="Show newsletter signup in footer" checked={d.footer?.showNewsletter ?? true} onChange={(v) => patch({ footer: { ...(d.footer ?? DEFAULT_SETTINGS.footer), showNewsletter: v } })} />
                </div>
              </div>
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Trust badges</p>
                <div className="space-y-3">
                  {(d.footer?.badges?.length ? d.footer.badges : DEFAULT_FOOTER_BADGES).map((b, i) => (
                    <div key={b.id} className="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
                      <Input placeholder="Label (e.g. GMP Certified)" value={b.label} onChange={(e) => patch({ footer: { ...(d.footer ?? DEFAULT_SETTINGS.footer), badges: (d.footer?.badges ?? DEFAULT_FOOTER_BADGES).map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)) } })} />
                      <select
                        value={b.icon}
                        onChange={(e) => patch({ footer: { ...(d.footer ?? DEFAULT_SETTINGS.footer), badges: (d.footer?.badges ?? DEFAULT_FOOTER_BADGES).map((x, idx) => (idx === i ? { ...x, icon: e.target.value as FooterBadge["icon"] } : x)) } })}
                        className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {FOOTER_BADGE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                      </select>
                      <Button type="button" variant="ghost" size="icon" onClick={() => patch({ footer: { ...(d.footer ?? DEFAULT_SETTINGS.footer), badges: (d.footer?.badges ?? DEFAULT_FOOTER_BADGES).filter((_, idx) => idx !== i) } })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => patch({ footer: { ...(d.footer ?? DEFAULT_SETTINGS.footer), badges: [...(d.footer?.badges ?? DEFAULT_FOOTER_BADGES), { id: uid(), label: "", icon: "shield" }] } })}><Plus className="h-4 w-4" /> Add badge</Button>
                </div>
              </div>
            </div>
          </AdminFormCard>
        ),
      },
      {
        id: "admins",
        label: "Admin access",
        icon: <ShieldCheck className="h-4 w-4" />,
        content: (
          <AdminFormCard title="Authorized admins" description="Firebase UIDs allowed to log into the dashboard. Find your UID in Firebase Console → Authentication → Users, or with the Firebase CLI: firebase auth:list.">
            <StringListEditor items={d.admins ?? []} onChange={(admins) => patch({ admins })} placeholder="Paste a Firebase UID…" addLabel="Add UID" />
          </AdminFormCard>
        ),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  if (status === "loading") return <PageLoader />;

  return (
    <div>
      <AdminPageHeader
        title="Settings"
        description="Global site settings: branding, contact, SEO, theme, footer and admin access."
        actions={
          <Button onClick={() => void save()} loading={saving} disabled={!draft}>
            <Save className="h-4 w-4" /> Save settings
          </Button>
        }
      />
      {tabs.length > 0 && <Tabs tabs={tabs} defaultId="general" />}
    </div>
  );
}
