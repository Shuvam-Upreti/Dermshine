import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import { aboutService } from "@/services/content";
import type { AboutContent, TimelineEvent, TeamMember, Award } from "@/types";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { Tabs } from "@/components/ui/Tabs";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";
import { logError } from "@/lib/logger";

const uid = () => Math.random().toString(36).slice(2, 10);

export function AboutAdminPage() {
  const { data, status } = useDocument<AboutContent>(FIREBASE_COLLECTIONS.about, DOC_IDS.about);
  const { toast } = useToast();
  const [draft, setDraft] = useState<AboutContent | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setDraft(data);
  }, [data]);

  const set = <K extends keyof AboutContent>(key: K, value: AboutContent[K]) => {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await aboutService.save(draft);
      toast("About page saved", "success");
    } catch (err) {
      logError("Failed to save about page", err);
      toast("Failed to save", "error");
    } finally {
      setSaving(false);
    }
  };

  const tabs = useMemo(() => {
    const empty: AboutContent = {
      id: DOC_IDS.about,
      story: { heading: "", paragraphs: [""], image: { url: "" }, stats: [] },
      mission: "",
      vision: "",
      values: [],
      strengths: [],
      strengthPoints: [],
      portfolio: [],
      whyChooseUs: [],
      commitment: "",
      chairman: { name: "", role: "Chairman", photo: { url: "" }, message: "", signature: "" },
      managingDirector: { name: "", role: "Managing Director", photo: { url: "" }, message: "", signature: "" },
      timeline: [],
      awards: [],
      manufacturing: { heading: "", description: "", image: { url: "" }, points: [] },
      research: { heading: "", description: "", image: { url: "" }, points: [] },
      quality: { heading: "", description: "", image: { url: "" }, points: [] },
      team: [],
    };
    const d = draft ?? empty;

    return [
      {
        id: "story",
        label: "Story & mission",
        content: (
          <div className="space-y-6">
            <AdminFormCard title="Company story">
              <div className="grid gap-5">
                <Field label="Heading">
                  <Input value={d.story.heading} onChange={(e) => set("story", { ...d.story, heading: e.target.value })} />
                </Field>
                <Field label="Story paragraphs" hint="Each line becomes a paragraph.">
                  <StringListEditor
                    items={d.story.paragraphs.length ? d.story.paragraphs : [""]}
                    onChange={(paragraphs) => set("story", { ...d.story, paragraphs })}
                    placeholder="Write a paragraph…"
                    addLabel="Add paragraph"
                  />
                </Field>
                <Field label="Story image">
                  <ImageUploader value={d.story.image} onChange={(v) => set("story", { ...d.story, image: v })} ratio="aspect-[4/3]" accept="image" />
                </Field>
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Statistics (used in animated counters)</p>
                  <div className="space-y-2">
                    {(d.story.stats.length ? d.story.stats : [{ label: "", value: 0, suffix: "" }]).map((s, i) => (
                      <div key={i} className="grid grid-cols-3 gap-3">
                        <Input placeholder="Label" value={s.label} onChange={(e) => {
                          const stats = [...d.story.stats];
                          stats[i] = { ...stats[i], label: e.target.value };
                          set("story", { ...d.story, stats });
                        }} />
                        <Input type="number" placeholder="Value" value={s.value} onChange={(e) => {
                          const stats = [...d.story.stats];
                          stats[i] = { ...stats[i], value: Number(e.target.value) };
                          set("story", { ...d.story, stats });
                        }} />
                        <div className="flex gap-2">
                          <Input placeholder="Suffix" value={s.suffix} onChange={(e) => {
                            const stats = [...d.story.stats];
                            stats[i] = { ...stats[i], suffix: e.target.value };
                            set("story", { ...d.story, stats });
                          }} />
                          <button type="button" onClick={() => set("story", { ...d.story, stats: d.story.stats.filter((_, idx) => idx !== i) })} className="rounded-lg p-2 text-slate-400 hover:text-red-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => set("story", { ...d.story, stats: [...d.story.stats, { label: "", value: 0, suffix: "" }] })}>
                      <Plus className="h-4 w-4" /> Add statistic
                    </Button>
                  </div>
                </div>
              </div>
            </AdminFormCard>
            <div className="grid gap-6 lg:grid-cols-2">
              <AdminFormCard title="Mission">
                <Textarea rows={4} value={d.mission} onChange={(e) => set("mission", e.target.value)} />
              </AdminFormCard>
              <AdminFormCard title="Vision">
                <Textarea rows={4} value={d.vision} onChange={(e) => set("vision", e.target.value)} />
              </AdminFormCard>
            </div>
          </div>
        ),
      },
      {
        id: "profile",
        label: "Strength & portfolio",
        content: (
          <div className="space-y-6">
            <AdminFormCard title="Our strength" description="Numbers shown in the 'Our Strength' band on the About page.">
              <div className="space-y-2">
                {(d.strengths.length ? d.strengths : [{ label: "", value: "" }]).map((s, i) => (
                  <div key={i} className="grid grid-cols-2 gap-3">
                    <Input placeholder="Label (e.g. Products)" value={s.label} onChange={(e) => {
                      const strengths = [...d.strengths];
                      strengths[i] = { ...strengths[i], label: e.target.value };
                      set("strengths", strengths);
                    }} />
                    <div className="flex gap-2">
                      <Input placeholder="Value (e.g. 35+)" value={s.value} onChange={(e) => {
                        const strengths = [...d.strengths];
                        strengths[i] = { ...strengths[i], value: e.target.value };
                        set("strengths", strengths);
                      }} />
                      <button type="button" onClick={() => set("strengths", d.strengths.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-slate-400 hover:text-red-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => set("strengths", [...d.strengths, { label: "", value: "" }])}>
                  <Plus className="h-4 w-4" /> Add strength
                </Button>
              </div>
            </AdminFormCard>
            <AdminFormCard title="Strength highlights" description="Additional detail points shown under the strength numbers.">
              <StringListEditor items={d.strengthPoints} onChange={(strengthPoints) => set("strengthPoints", strengthPoints)} placeholder="e.g. Strong coverage in Kathmandu, Pokhara, Chitwan…" addLabel="Add point" />
            </AdminFormCard>
            <AdminFormCard title="Product portfolio" description="Product categories shown on the About page.">
              <StringListEditor items={d.portfolio} onChange={(portfolio) => set("portfolio", portfolio)} placeholder="e.g. Antiseptics & Disinfectants" addLabel="Add category" />
            </AdminFormCard>
            <AdminFormCard title="Why choose us" description="Short reasons shown as a checklist on the About page.">
              <StringListEditor items={d.whyChooseUs} onChange={(whyChooseUs) => set("whyChooseUs", whyChooseUs)} placeholder="e.g. WHO-GMP compliant manufacturing" addLabel="Add reason" />
            </AdminFormCard>
            <AdminFormCard title="Our commitment" description="Long-form paragraph shown on the About page.">
              <Textarea rows={4} value={d.commitment} onChange={(e) => set("commitment", e.target.value)} />
            </AdminFormCard>
          </div>
        ),
      },
      {
        id: "values",
        label: "Core values",
        content: (
          <AdminFormCard title="Core values">
            <div className="space-y-4">
              {d.values.map((v, i) => (
                <div key={i} className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                  <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                    <select
                      value={v.icon}
                      onChange={(e) => {
                        const values = [...d.values];
                        values[i] = { ...values[i], icon: e.target.value };
                        set("values", values);
                      }}
                      className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {["shield", "heart", "leaf", "star", "flask", "target", "award", "users", "sun", "droplet"].map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                    </select>
                    <div className="flex gap-2">
                      <Input placeholder="Title" value={v.title} onChange={(e) => {
                        const values = [...d.values];
                        values[i] = { ...values[i], title: e.target.value };
                        set("values", values);
                      }} />
                      <button type="button" onClick={() => set("values", d.values.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-slate-400 hover:text-red-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <Textarea rows={2} className="mt-3" placeholder="Description" value={v.description} onChange={(e) => {
                    const values = [...d.values];
                    values[i] = { ...values[i], description: e.target.value };
                    set("values", values);
                  }} />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => set("values", [...d.values, { icon: "shield", title: "", description: "" }])}>
                <Plus className="h-4 w-4" /> Add core value
              </Button>
            </div>
          </AdminFormCard>
        ),
      },
      {
        id: "leadership",
        label: "Leadership",
        content: (
          <div className="grid gap-6 lg:grid-cols-2">
            <AdminFormCard title={`${d.chairman.role || "Chairman"}'s message`}>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name"><Input value={d.chairman.name} onChange={(e) => set("chairman", { ...d.chairman, name: e.target.value })} /></Field>
                  <Field label="Role"><Input value={d.chairman.role} onChange={(e) => set("chairman", { ...d.chairman, role: e.target.value })} /></Field>
                </div>
                <Field label="Photo"><ImageUploader value={d.chairman.photo} onChange={(v) => set("chairman", { ...d.chairman, photo: v })} ratio="aspect-square" accept="image" /></Field>
                <Field label="Message"><Textarea rows={6} value={d.chairman.message} onChange={(e) => set("chairman", { ...d.chairman, message: e.target.value })} /></Field>
                <Field label="Signature"><Input value={d.chairman.signature} onChange={(e) => set("chairman", { ...d.chairman, signature: e.target.value })} placeholder="e.g. Rajesh Mehta" /></Field>
              </div>
            </AdminFormCard>
            <AdminFormCard title={`${d.managingDirector.role || "Managing Director"}'s message`}>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name"><Input value={d.managingDirector.name} onChange={(e) => set("managingDirector", { ...d.managingDirector, name: e.target.value })} /></Field>
                  <Field label="Role"><Input value={d.managingDirector.role} onChange={(e) => set("managingDirector", { ...d.managingDirector, role: e.target.value })} /></Field>
                </div>
                <Field label="Photo"><ImageUploader value={d.managingDirector.photo} onChange={(v) => set("managingDirector", { ...d.managingDirector, photo: v })} ratio="aspect-square" accept="image" /></Field>
                <Field label="Message"><Textarea rows={6} value={d.managingDirector.message} onChange={(e) => set("managingDirector", { ...d.managingDirector, message: e.target.value })} /></Field>
                <Field label="Signature"><Input value={d.managingDirector.signature} onChange={(e) => set("managingDirector", { ...d.managingDirector, signature: e.target.value })} placeholder="e.g. Ananya Mehta" /></Field>
              </div>
            </AdminFormCard>
          </div>
        ),
      },
      {
        id: "timeline",
        label: "Timeline & awards",
        content: (
          <div className="grid gap-6 lg:grid-cols-2">
            <AdminFormCard title="Company timeline">
              <div className="space-y-4">
                {d.timeline.map((t: TimelineEvent, i: number) => (
                  <div key={t.id} className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <Input placeholder="Year" value={t.year} onChange={(e) => {
                        const timeline = [...d.timeline]; timeline[i] = { ...timeline[i], year: e.target.value }; set("timeline", timeline);
                      }} className="w-28" />
                      <button type="button" onClick={() => set("timeline", d.timeline.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-slate-400 hover:text-red-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <Input className="mt-2" placeholder="Title" value={t.title} onChange={(e) => {
                      const timeline = [...d.timeline]; timeline[i] = { ...timeline[i], title: e.target.value }; set("timeline", timeline);
                    }} />
                    <Textarea rows={2} className="mt-2" placeholder="Description" value={t.description} onChange={(e) => {
                      const timeline = [...d.timeline]; timeline[i] = { ...timeline[i], description: e.target.value }; set("timeline", timeline);
                    }} />
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => set("timeline", [...d.timeline, { id: uid(), year: "", title: "", description: "" }])}>
                  <Plus className="h-4 w-4" /> Add milestone
                </Button>
              </div>
            </AdminFormCard>
            <AdminFormCard title="Awards & recognition">
              <div className="space-y-4">
                {d.awards.map((a: Award, i: number) => (
                  <div key={a.id} className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                    <div className="grid grid-cols-3 gap-2">
                      <Input placeholder="Title" value={a.title} onChange={(e) => {
                        const awards = [...d.awards]; awards[i] = { ...awards[i], title: e.target.value }; set("awards", awards);
                      }} className="col-span-2" />
                      <div className="flex gap-2">
                        <Input placeholder="Year" value={a.year} onChange={(e) => {
                          const awards = [...d.awards]; awards[i] = { ...awards[i], year: e.target.value }; set("awards", awards);
                        }} />
                        <button type="button" onClick={() => set("awards", d.awards.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-slate-400 hover:text-red-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    <Textarea rows={2} className="mt-2" placeholder="Description" value={a.description} onChange={(e) => {
                      const awards = [...d.awards]; awards[i] = { ...awards[i], description: e.target.value }; set("awards", awards);
                    }} />
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => set("awards", [...d.awards, { id: uid(), title: "", year: "", description: "" }])}>
                  <Plus className="h-4 w-4" /> Add award
                </Button>
              </div>
            </AdminFormCard>
          </div>
        ),
      },
      {
        id: "pillars",
        label: "Manufacturing · R&D · QC",
        content: (
          <div className="space-y-6">
            {(["manufacturing", "research", "quality"] as const).map((key) => {
              const block = d[key];
              return (
                <AdminFormCard key={key} title={block.heading || key.charAt(0).toUpperCase() + key.slice(1)}>
                  <div className="grid gap-5">
                    <Field label="Heading"><Input value={block.heading} onChange={(e) => set(key, { ...block, heading: e.target.value })} /></Field>
                    <Field label="Description"><Textarea rows={4} value={block.description} onChange={(e) => set(key, { ...block, description: e.target.value })} /></Field>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Image"><ImageUploader value={block.image} onChange={(v) => set(key, { ...block, image: v })} ratio="aspect-[4/3]" accept="image" /></Field>
                      <div>
                        <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Key points</p>
                        <StringListEditor items={block.points} onChange={(points) => set(key, { ...block, points })} placeholder="Add a point…" />
                      </div>
                    </div>
                  </div>
                </AdminFormCard>
              );
            })}
          </div>
        ),
      },
      {
        id: "team",
        label: "Team",
        content: (
          <AdminFormCard title="Team members">
            <div className="space-y-4">
              {d.team.map((m: TeamMember, i: number) => (
                <div key={m.id} className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="w-full sm:w-40">
                      <ImageUploader value={m.photo} onChange={(v) => {
                        const team = [...d.team]; team[i] = { ...team[i], photo: v }; set("team", team);
                      }} ratio="aspect-square" accept="image" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="grid flex-1 gap-3 sm:grid-cols-2">
                          <Input placeholder="Name" value={m.name} onChange={(e) => {
                            const team = [...d.team]; team[i] = { ...team[i], name: e.target.value }; set("team", team);
                          }} />
                          <Input placeholder="Role" value={m.role} onChange={(e) => {
                            const team = [...d.team]; team[i] = { ...team[i], role: e.target.value }; set("team", team);
                          }} />
                        </div>
                        <button type="button" onClick={() => set("team", d.team.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-slate-400 hover:text-red-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <Textarea rows={2} placeholder="Short bio" value={m.bio} onChange={(e) => {
                        const team = [...d.team]; team[i] = { ...team[i], bio: e.target.value }; set("team", team);
                      }} />
                    </div>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => set("team", [...d.team, { id: uid(), name: "", role: "", photo: { url: "" }, bio: "" }])}>
                <Plus className="h-4 w-4" /> Add team member
              </Button>
            </div>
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
        title="About page"
        description="Edit the story, mission, strength, portfolio, values, leadership, timeline, pillars and team — all shown on the About page."
        actions={
          <Button onClick={() => void save()} loading={saving}>
            <Save className="h-4 w-4" /> Save about page
          </Button>
        }
      />
      <Tabs tabs={tabs} defaultId="story" />
    </div>
  );
}
