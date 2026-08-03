import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Megaphone } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { announcementService } from "@/services/content";
import { slugify } from "@/lib/format";
import { formatDate, isExpired } from "@/lib/date";
import type { Announcement, AnnouncementType } from "@/types";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import { Switch } from "@/components/ui/Switch";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Button } from "@/components/ui/Button";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";
import { logError } from "@/lib/logger";

const TYPE_OPTIONS: { value: AnnouncementType; label: string }[] = [
  { value: "new-product", label: "New product launch" },
  { value: "event", label: "Event" },
  { value: "offer", label: "Offer" },
  { value: "news", label: "Company news" },
  { value: "general", label: "General" },
];

type Draft = {
  title: string;
  type: AnnouncementType;
  shortDescription: string;
  description: string;
  banner: { url: string };
  video?: { url: string };
  buttonText: string;
  buttonLink: string;
  date: number;
  expiryDate?: number;
  priority: number;
  featured: boolean;
  showAsPopup: boolean;
  active: boolean;
  metaTitle: string;
  metaDescription: string;
};

const EMPTY: Draft = {
  title: "",
  type: "news",
  shortDescription: "",
  description: "",
  banner: { url: "" },
  video: undefined,
  buttonText: "",
  buttonLink: "",
  date: Date.now(),
  expiryDate: undefined,
  priority: 0,
  featured: false,
  showAsPopup: false,
  active: true,
  metaTitle: "",
  metaDescription: "",
};

export function AnnouncementsAdminPage() {
  const { data: announcements } = useCollection<Announcement>(FIREBASE_COLLECTIONS.announcements);
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sorted = [...announcements].sort((a, b) => b.priority - a.priority || (b.date ?? 0) - (a.date ?? 0));

  useEffect(() => {
    if (!editingId) return;
    const a = announcements.find((x) => x.id === editingId);
    if (!a) return;
    setDraft({
      title: a.title,
      type: a.type,
      shortDescription: a.shortDescription,
      description: a.description,
      banner: a.banner ?? { url: "" },
      video: a.video,
      buttonText: a.buttonText ?? "",
      buttonLink: a.buttonLink ?? "",
      date: a.date ?? Date.now(),
      expiryDate: a.expiryDate,
      priority: a.priority ?? 0,
      featured: a.featured ?? false,
      showAsPopup: a.showAsPopup ?? false,
      active: a.active !== false,
      metaTitle: a.metaTitle ?? "",
      metaDescription: a.metaDescription ?? "",
    });
  }, [editingId, announcements]);

  const reset = () => { setEditingId(null); setDraft(EMPTY); };

  const save = async () => {
    if (!draft.title.trim() || !draft.shortDescription.trim() || !draft.description.trim()) {
      toast("Title, short description and description are required", "error");
      return;
    }
    if (!draft.banner.url) {
      toast("A banner image is required", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: draft.title,
        slug: slugify(draft.title),
        type: draft.type,
        shortDescription: draft.shortDescription,
        description: draft.description,
        banner: draft.banner,
        video: draft.video?.url ? draft.video : undefined,
        buttonText: draft.buttonText,
        buttonLink: draft.buttonLink,
        date: draft.date,
        expiryDate: draft.expiryDate,
        priority: Number(draft.priority ?? 0),
        featured: draft.featured,
        showAsPopup: draft.showAsPopup,
        active: draft.active,
        metaTitle: draft.metaTitle || undefined,
        metaDescription: draft.metaDescription || undefined,
      };
      if (editingId) {
        await announcementService.update(editingId, payload);
        toast("Announcement updated", "success");
      } else {
        await announcementService.create(payload);
        toast("Announcement created", "success");
      }
      reset();
    } catch (err) {
      logError("Failed to save announcement", err);
      toast("Failed to save announcement", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await announcementService.remove(deleteTarget.id);
      toast("Announcement deleted", "success");
    } catch (err) {
      logError("Failed to delete announcement", err);
      toast("Failed to delete announcement", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const toggleActive = async (a: Announcement) => {
    await announcementService.update(a.id, { active: !(a.active !== false) });
    toast((a.active !== false) ? "Announcement hidden" : "Announcement published", "success");
  };

  return (
    <div>
      <AdminPageHeader
        title="Announcements"
        description="New launches, events, offers and news — with optional popup display."
        actions={
          <Button onClick={reset} variant={editingId ? "outline" : "primary"}>
            <Plus className="h-4 w-4" /> {editingId ? "New announcement" : "Add announcement"}
          </Button>
        }
      />

      <div className="grid gap-8 xl:grid-cols-2">
        {/* Editor */}
        {editingId && (
          <AdminFormCard title="Edit announcement" description={`Editing: ${draft.title}`}>
            <AnnouncementForm draft={draft} setDraft={setDraft} />
            <div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
              <Button variant="ghost" onClick={reset}>Cancel</Button>
              <Button onClick={() => void save()} loading={saving}>Save changes</Button>
            </div>
          </AdminFormCard>
        )}
        {!editingId && (
          <AdminFormCard title="New announcement">
            <AnnouncementForm draft={draft} setDraft={setDraft} />
            <div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
              <Button onClick={() => void save()} loading={saving}>
                <Plus className="h-4 w-4" /> Publish announcement
              </Button>
            </div>
          </AdminFormCard>
        )}

        {/* List */}
        <div className={cn(editingId && "xl:col-span-1")}>
          {sorted.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 p-14 text-center text-sm text-slate-400 dark:border-slate-700">
              No announcements yet.
            </div>
          ) : (
            <div className="space-y-3">
              {sorted.map((a) => (
                <div key={a.id} className={cn("flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900", editingId === a.id && "border-primary-300 ring-4 ring-primary-500/10 dark:border-primary-500/40")}>
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    {a.banner?.url ? <ResponsiveImage src={a.banner.url} alt={a.title} ratio="aspect-square" className="h-14 w-14" sizes="56px" /> : <Megaphone className="m-4 h-6 w-6 text-slate-300" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{a.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                      {formatDate(a.date)}
                      {isExpired(a.expiryDate) && <Badge tone="red" dot>Expired</Badge>}
                      {a.featured && <Badge tone="amber">Featured</Badge>}
                      {a.showAsPopup && <Badge tone="primary" dot>Popup</Badge>}
                    </p>
                  </div>
                  <button onClick={() => void toggleActive(a)} title="Toggle visibility">
                    <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", a.active !== false ? "bg-mint-50 text-mint-700 dark:bg-mint-500/10 dark:text-mint-300" : "bg-slate-100 text-slate-400 dark:bg-slate-800")}>
                      {a.active !== false ? "Live" : "Hidden"}
                    </span>
                  </button>
                  <div className="flex gap-1">
                    <button onClick={() => setEditingId(a.id)} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => setDeleteTarget(a)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Delete announcement "${deleteTarget?.title}"?`}
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function AnnouncementForm({ draft, setDraft }: { draft: Draft; setDraft: (d: Draft) => void }) {
  return (
    <div className="grid gap-5">
      <Field label="Title" required>
        <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Launch of Dermaclear Pro range" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Type" required>
          <Select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as AnnouncementType })}>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Priority" hint="Higher numbers appear first.">
          <Input type="number" value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: Number(e.target.value) })} />
        </Field>
        <Field label="Publish date">
          <Input type="date" value={draft.date ? new Date(draft.date).toISOString().slice(0, 10) : ""} onChange={(e) => setDraft({ ...draft, date: e.target.value ? new Date(e.target.value).getTime() : Date.now() })} />
        </Field>
        <Field label="Expiry date" hint="Optional — announcement hides automatically after this date.">
          <Input type="date" value={draft.expiryDate ? new Date(draft.expiryDate).toISOString().slice(0, 10) : ""} onChange={(e) => setDraft({ ...draft, expiryDate: e.target.value ? new Date(e.target.value).getTime() : undefined })} />
        </Field>
      </div>
      <Field label="Short description" required>
        <Textarea rows={2} value={draft.shortDescription} onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })} placeholder="One or two lines for cards…" />
      </Field>
      <Field label="Full description" required>
        <Textarea rows={5} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Full announcement text. Blank lines create paragraphs." />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Banner image" required>
          <ImageUploader value={draft.banner} onChange={(v) => setDraft({ ...draft, banner: v })} ratio="aspect-[16/10]" accept="image" />
        </Field>
        <div className="space-y-5">
          <Field label="Video (optional)">
            <ImageUploader value={draft.video} onChange={(v) => setDraft({ ...draft, video: v.url ? v : undefined })} accept="video" aspect="video" ratio="aspect-video" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Button text">
              <Input value={draft.buttonText} onChange={(e) => setDraft({ ...draft, buttonText: e.target.value })} placeholder="e.g. Learn more" />
            </Field>
            <Field label="Button link">
              <Input value={draft.buttonLink} onChange={(e) => setDraft({ ...draft, buttonLink: e.target.value })} placeholder="/products or https://…" />
            </Field>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Switch checked={draft.active} onChange={(v) => setDraft({ ...draft, active: v })} label="Published" description="Visible on the public site." />
        <Switch checked={draft.featured} onChange={(v) => setDraft({ ...draft, featured: v })} label="Featured" description="Highlighted at the top of the list." />
        <Switch checked={draft.showAsPopup} onChange={(v) => setDraft({ ...draft, showAsPopup: v })} label="Show as popup" description="Appears as a one-time popup for visitors." />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Meta title (optional)">
          <Input value={draft.metaTitle} onChange={(e) => setDraft({ ...draft, metaTitle: e.target.value })} />
        </Field>
        <Field label="Meta description (optional)">
          <Input value={draft.metaDescription} onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })} />
        </Field>
      </div>
    </div>
  );
}
