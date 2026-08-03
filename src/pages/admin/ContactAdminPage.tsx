import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import { contactService } from "@/services/content";
import type { ContactInfo, SocialLink } from "@/types";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";
import { logError } from "@/lib/logger";

const uid = () => Math.random().toString(36).slice(2, 10);

export function ContactAdminPage() {
  const { data, status } = useDocument<ContactInfo>(FIREBASE_COLLECTIONS.contact, DOC_IDS.contact);
  const { toast } = useToast();
  const [draft, setDraft] = useState<ContactInfo | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setDraft(data);
  }, [data]);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await contactService.save(draft);
      toast("Contact page saved", "success");
    } catch (err) {
      logError("Failed to save contact page", err);
      toast("Failed to save", "error");
    } finally {
      setSaving(false);
    }
  };

  const d = draft;
  const tabs = useMemo(() => {
    const empty: ContactInfo = { id: DOC_IDS.contact, heading: "Let's talk", subheading: "", address: "", phones: [], emails: [], mapEmbed: "", officeHours: [], socials: [], faq: [] };
    const cur = d ?? empty;
    return [
      {
        id: "details",
        label: "Contact details",
        content: (
          <AdminFormCard title="Contact information" description="Shown on the contact page.">
            <div className="grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Heading"><Input value={cur.heading} onChange={(e) => setDraft({ ...cur, heading: e.target.value })} /></Field>
                <Field label="Subheading"><Input value={cur.subheading ?? ""} onChange={(e) => setDraft({ ...cur, subheading: e.target.value })} /></Field>
              </div>
              <Field label="Address"><Textarea rows={2} value={cur.address} onChange={(e) => setDraft({ ...cur, address: e.target.value })} /></Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Phone numbers</p>
                  {cur.phones.map((p, i) => (
                    <div key={i} className="mb-2 flex gap-2">
                      <Input value={p} onChange={(e) => setDraft({ ...cur, phones: cur.phones.map((x, idx) => (idx === i ? e.target.value : x)) })} />
                      <Button type="button" variant="ghost" size="icon" onClick={() => setDraft({ ...cur, phones: cur.phones.filter((_, idx) => idx !== i) })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => setDraft({ ...cur, phones: [...cur.phones, ""] })}><Plus className="h-4 w-4" /> Add phone</Button>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Email addresses</p>
                  {cur.emails.map((e, i) => (
                    <div key={i} className="mb-2 flex gap-2">
                      <Input value={e} onChange={(ev) => setDraft({ ...cur, emails: cur.emails.map((x, idx) => (idx === i ? ev.target.value : x)) })} />
                      <Button type="button" variant="ghost" size="icon" onClick={() => setDraft({ ...cur, emails: cur.emails.filter((_, idx) => idx !== i) })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => setDraft({ ...cur, emails: [...cur.emails, ""] })}><Plus className="h-4 w-4" /> Add email</Button>
                </div>
              </div>
              <Field label="Google Map embed" hint="Paste the full iframe embed code from Google Maps → Share → Embed a map.">
                <Textarea rows={4} value={cur.mapEmbed} onChange={(e) => setDraft({ ...cur, mapEmbed: e.target.value })} placeholder='<iframe src="https://www.google.com/maps/embed?pb=…"></iframe>' />
              </Field>
            </div>
          </AdminFormCard>
        ),
      },
      {
        id: "hours",
        label: "Office hours",
        content: (
          <AdminFormCard title="Office hours">
            {cur.officeHours.map((h, i) => (
              <div key={i} className="mb-3 flex gap-2">
                <Input placeholder="Days" value={h.days} onChange={(e) => setDraft({ ...cur, officeHours: cur.officeHours.map((x, idx) => (idx === i ? { ...x, days: e.target.value } : x)) })} />
                <Input placeholder="Time" value={h.time} onChange={(e) => setDraft({ ...cur, officeHours: cur.officeHours.map((x, idx) => (idx === i ? { ...x, time: e.target.value } : x)) })} />
                <Button type="button" variant="ghost" size="icon" onClick={() => setDraft({ ...cur, officeHours: cur.officeHours.filter((_, idx) => idx !== i) })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setDraft({ ...cur, officeHours: [...cur.officeHours, { days: "", time: "" }] })}><Plus className="h-4 w-4" /> Add hours</Button>
          </AdminFormCard>
        ),
      },
      {
        id: "socials",
        label: "Social links",
        content: (
          <AdminFormCard title="Social media links">
            {cur.socials.map((s, i) => (
              <div key={s.id} className="mb-3 grid gap-2 sm:grid-cols-3">
                <Input placeholder="Label" value={s.label} onChange={(e) => updateSocial(i, { ...s, label: e.target.value })} />
                <select
                  value={s.icon}
                  onChange={(e) => updateSocial(i, { ...s, icon: e.target.value as SocialLink["icon"] })}
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {["facebook", "twitter", "instagram", "linkedin", "youtube", "whatsapp"].map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
                <div className="flex gap-2">
                  <Input placeholder="https://…" value={s.url} onChange={(e) => updateSocial(i, { ...s, url: e.target.value })} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => setDraft({ ...cur, socials: cur.socials.filter((_, idx) => idx !== i) })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setDraft({ ...cur, socials: [...cur.socials, { id: uid(), label: "", icon: "facebook", url: "" }] })}><Plus className="h-4 w-4" /> Add social link</Button>
          </AdminFormCard>
        ),
      },
      {
        id: "faq",
        label: "FAQ",
        content: (
          <AdminFormCard title="Frequently asked questions">
            {cur.faq.map((f, i) => (
              <div key={f.id} className="mb-3 rounded-2xl border border-slate-100 p-3 dark:border-slate-800">
                <Input placeholder="Question" value={f.question} onChange={(e) => updateFaq(i, { ...f, question: e.target.value })} />
                <div className="mt-2 flex gap-2">
                  <Textarea rows={2} placeholder="Answer" value={f.answer} onChange={(e) => updateFaq(i, { ...f, answer: e.target.value })} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => setDraft({ ...cur, faq: cur.faq.filter((_, idx) => idx !== i) })}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setDraft({ ...cur, faq: [...cur.faq, { id: uid(), question: "", answer: "" }] })}><Plus className="h-4 w-4" /> Add question</Button>
          </AdminFormCard>
        ),
      },
    ];

    function updateSocial(i: number, s: SocialLink) {
      if (!cur) return;
      setDraft({ ...cur, socials: cur.socials.map((x, idx) => (idx === i ? s : x)) });
    }
    function updateFaq(i: number, f: ContactInfo["faq"][number]) {
      if (!cur) return;
      setDraft({ ...cur, faq: cur.faq.map((x, idx) => (idx === i ? f : x)) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  if (status === "loading") return <PageLoader />;

  return (
    <div>
      <AdminPageHeader
        title="Contact page"
        description="Address, phones, emails, map, hours, social links and FAQ."
        actions={
          <Button onClick={() => void save()} loading={saving}>
            <Save className="h-4 w-4" /> Save contact page
          </Button>
        }
      />
      <Tabs tabs={tabs} defaultId="details" />
    </div>
  );
}
