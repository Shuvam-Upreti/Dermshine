import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import { homeService } from "@/services/content";
import type { HomeContent } from "@/types";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { Tabs } from "@/components/ui/Tabs";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";
import { logError } from "@/lib/logger";

const EMPTY: HomeContent = {
  id: DOC_IDS.home,
  companyOverview: {
    badgeValue: "20+",
    badgeLabel: "Years of excellence",
    eyebrow: "",
    heading: "",
    paragraphs: [""],
    points: [""],
    ctaText: "Discover our story",
  },
  statsSection: {
    eyebrow: "FAQ",
    title: "Frequently asked questions",
    description: "Quick answers to the questions we hear most often. Don't see yours? Reach out anytime.",
    items: [
      { value: "24/7", label: "Support" },
      { value: "30+", label: "Countries" },
      { value: "100%", label: "GMP compliant" },
    ],
  },
};

export function HomeAdminPage() {
  const { data, status } = useDocument<HomeContent>(FIREBASE_COLLECTIONS.home, DOC_IDS.home);
  const { toast } = useToast();
  const [draft, setDraft] = useState<HomeContent | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setDraft(data);
  }, [data]);

  const set = <K extends keyof HomeContent>(key: K, value: HomeContent[K]) => {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await homeService.save(draft);
      toast("Home page content saved", "success");
    } catch (err) {
      logError("Failed to save home page", err);
      toast("Failed to save", "error");
    } finally {
      setSaving(false);
    }
  };

  const tabs = useMemo(() => {
    const d = draft ?? EMPTY;
    const co = d.companyOverview;
    const ss = d.statsSection;

    return [
      {
        id: "overview",
        label: "Company overview",
        content: (
          <div className="space-y-6">
            <AdminFormCard title="Company overview section" description="The image + text section with the floating badge and checklist. Leave a field blank to keep the site default.">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Badge value"><Input value={co.badgeValue} onChange={(e) => set("companyOverview", { ...co, badgeValue: e.target.value })} placeholder="20+" /></Field>
                <Field label="Badge label"><Input value={co.badgeLabel} onChange={(e) => set("companyOverview", { ...co, badgeLabel: e.target.value })} placeholder="Years of excellence" /></Field>
              </div>
              <div className="mt-5 grid gap-5">
                <Field label="Eyebrow" hint="Small pill above the heading. Leave empty to use 'About [brand name]'.">
                  <Input value={co.eyebrow} onChange={(e) => set("companyOverview", { ...co, eyebrow: e.target.value })} placeholder="About Derm Shine Pharmaceuticals" />
                </Field>
                <Field label="Heading"><Input value={co.heading} onChange={(e) => set("companyOverview", { ...co, heading: e.target.value })} placeholder="Where science meets care" /></Field>
                <Field label="Paragraphs" hint="Each line becomes a paragraph. Only the first two are shown.">
                  <StringListEditor items={co.paragraphs.length ? co.paragraphs : [""]} onChange={(paragraphs) => set("companyOverview", { ...co, paragraphs })} placeholder="Write a paragraph…" addLabel="Add paragraph" />
                </Field>
                <Field label="Checklist points" hint="The check-marked highlights under the paragraphs.">
                  <StringListEditor items={co.points.length ? co.points : [""]} onChange={(points) => set("companyOverview", { ...co, points })} placeholder="e.g. WHO-GMP certified manufacturing facilities" addLabel="Add point" />
                </Field>
                <Field label="Button text"><Input value={co.ctaText} onChange={(e) => set("companyOverview", { ...co, ctaText: e.target.value })} placeholder="Discover our story" /></Field>
              </div>
            </AdminFormCard>
          </div>
        ),
      },
      {
        id: "stats",
        label: "Stats & FAQ heading",
        content: (
          <div className="space-y-6">
            <AdminFormCard title="Stats band + FAQ heading" description="The heading above the FAQ accordion and the small stat cards beside it.">
              <div className="grid gap-5">
                <Field label="Eyebrow"><Input value={ss.eyebrow} onChange={(e) => set("statsSection", { ...ss, eyebrow: e.target.value })} placeholder="FAQ" /></Field>
                <Field label="Title"><Input value={ss.title} onChange={(e) => set("statsSection", { ...ss, title: e.target.value })} placeholder="Frequently asked questions" /></Field>
                <Field label="Description"><Textarea rows={3} value={ss.description} onChange={(e) => set("statsSection", { ...ss, description: e.target.value })} placeholder="Quick answers to the questions we hear most often." /></Field>
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Stat cards</p>
                  <div className="space-y-2">
                    {(ss.items.length ? ss.items : [{ value: "", label: "" }]).map((s, i) => (
                      <div key={i} className="grid grid-cols-3 gap-3">
                        <Input placeholder="Value (e.g. 24/7)" value={s.value} onChange={(e) => {
                          const items = [...ss.items];
                          items[i] = { ...items[i], value: e.target.value };
                          set("statsSection", { ...ss, items });
                        }} />
                        <Input placeholder="Label (e.g. Support)" value={s.label} onChange={(e) => {
                          const items = [...ss.items];
                          items[i] = { ...items[i], label: e.target.value };
                          set("statsSection", { ...ss, items });
                        }} />
                        <button type="button" onClick={() => set("statsSection", { ...ss, items: ss.items.filter((_, idx) => idx !== i) })} className="rounded-lg p-2 text-slate-400 hover:text-red-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => set("statsSection", { ...ss, items: [...ss.items, { value: "", label: "" }] })}>
                      <Plus className="h-4 w-4" /> Add stat card
                    </Button>
                  </div>
                </div>
              </div>
            </AdminFormCard>
            <p className="text-sm text-slate-400 dark:text-slate-500">FAQ questions and answers are edited under Contact → FAQ on the Contact admin page.</p>
          </div>
        ),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  if (status === "loading") return <PageLoader />;

  return (
    <div>
      <AdminPageHeader
        title="Home page content"
        description="Edit the company overview and stats sections shown on the home page."
        actions={
          <Button onClick={() => void save()} loading={saving}>
            <Save className="h-4 w-4" /> Save home content
          </Button>
        }
      />
      <Tabs tabs={tabs} defaultId="overview" />
    </div>
  );
}
