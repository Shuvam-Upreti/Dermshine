import { useEffect, useMemo, useState } from "react";
import { Save, Palette, Globe, Layout as LayoutIcon, ShieldCheck, Phone, Plus, Trash2 } from "lucide-react";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import { settingsService } from "@/services/site";
import type { SiteSettings, SocialLink } from "@/types";
import { DEFAULT_SETTINGS } from "@/context/SettingsContext";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { Field, Input, Textarea, Checkbox } from "@/components/ui/Field";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";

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
      console.error(err);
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
          <AdminFormCard title="Accent colors" description="Primary and accent colors used across buttons, links and highlights.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Primary color">
                <div className="flex items-center gap-3">
                  <input type="color" value={d.theme?.primaryColor ?? DEFAULT_SETTINGS.theme.primaryColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_SETTINGS.theme), primaryColor: e.target.value } })} className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800" />
                  <Input value={d.theme?.primaryColor ?? DEFAULT_SETTINGS.theme.primaryColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_SETTINGS.theme), primaryColor: e.target.value } })} />
                </div>
              </Field>
              <Field label="Accent color">
                <div className="flex items-center gap-3">
                  <input type="color" value={d.theme?.accentColor ?? DEFAULT_SETTINGS.theme.accentColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_SETTINGS.theme), accentColor: e.target.value } })} className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800" />
                  <Input value={d.theme?.accentColor ?? DEFAULT_SETTINGS.theme.accentColor} onChange={(e) => patch({ theme: { ...(d.theme ?? DEFAULT_SETTINGS.theme), accentColor: e.target.value } })} />
                </div>
              </Field>
            </div>
            <p className="mt-4 text-xs text-slate-400">Note: the app ships with a fixed brand palette. These colors are reserved for future theme customization.</p>
          </AdminFormCard>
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
