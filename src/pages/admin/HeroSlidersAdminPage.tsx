import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { heroSlideService } from "@/services/content";
import type { HeroSlide } from "@/types";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Switch } from "@/components/ui/Switch";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Button } from "@/components/ui/Button";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";
import { logError } from "@/lib/logger";

type Draft = {
  heading: string;
  subheading: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  ctaSecondaryText: string;
  ctaSecondaryLink: string;
  image: { url: string };
  mobileImage?: { url: string };
  video?: { url: string };
  badge: string;
  overlayOpacity: number;
  active: boolean;
  order: number;
};

const EMPTY: Draft = {
  heading: "",
  subheading: "",
  description: "",
  ctaText: "",
  ctaLink: "",
  ctaSecondaryText: "",
  ctaSecondaryLink: "",
  image: { url: "" },
  mobileImage: undefined,
  video: undefined,
  badge: "",
  overlayOpacity: 45,
  active: true,
  order: 0,
};

export function HeroSlidersAdminPage() {
  const { data: slides } = useCollection<HeroSlide>(FIREBASE_COLLECTIONS.heroSlides);
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HeroSlide | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sorted = [...slides].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useEffect(() => {
    if (!editingId) return;
    const s = slides.find((x) => x.id === editingId);
    if (!s) return;
    setDraft({
      heading: s.heading,
      subheading: s.subheading ?? "",
      description: s.description,
      ctaText: s.ctaText,
      ctaLink: s.ctaLink ?? "",
      ctaSecondaryText: s.ctaSecondaryText ?? "",
      ctaSecondaryLink: s.ctaSecondaryLink ?? "",
      image: s.image ?? { url: "" },
      mobileImage: s.mobileImage,
      video: s.video,
      badge: s.badge ?? "",
      overlayOpacity: s.overlayOpacity ?? 45,
      active: s.active !== false,
      order: s.order ?? 0,
    });
  }, [editingId, slides]);

  const reset = () => { setEditingId(null); setDraft(EMPTY); };

  const save = async () => {
    if (!draft.heading.trim() || !draft.description.trim()) {
      toast("Heading and description are required", "error");
      return;
    }
    if (!draft.image.url) {
      toast("A desktop image is required", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        heading: draft.heading,
        subheading: draft.subheading,
        description: draft.description,
        ctaText: draft.ctaText,
        ctaLink: draft.ctaLink,
        ctaSecondaryText: draft.ctaSecondaryText,
        ctaSecondaryLink: draft.ctaSecondaryLink,
        image: draft.image,
        mobileImage: draft.mobileImage?.url ? draft.mobileImage : undefined,
        video: draft.video?.url ? draft.video : undefined,
        badge: draft.badge,
        overlayOpacity: Number(draft.overlayOpacity ?? 45),
        active: draft.active,
        order: Number(draft.order ?? 0),
      };
      if (editingId) {
        await heroSlideService.update(editingId, payload);
        toast("Slide updated", "success");
      } else {
        await heroSlideService.create(payload);
        toast("Slide created", "success");
      }
      reset();
    } catch (err) {
      logError("Failed to save hero slide", err);
      toast("Failed to save slide", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await heroSlideService.remove(deleteTarget.id);
      toast("Slide deleted", "success");
    } catch (err) {
      logError("Failed to delete hero slide", err);
      toast("Failed to delete slide", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const toggleActive = async (s: HeroSlide) => {
    await heroSlideService.update(s.id, { active: !(s.active !== false) });
    toast((s.active !== false) ? "Slide hidden" : "Slide enabled", "success");
  };

  return (
    <div>
      <AdminPageHeader
        title="Hero slider"
        description="Manage the home page slideshow — up to unlimited slides with image, video, mobile image and CTAs."
        actions={
          <Button onClick={reset} variant={editingId ? "outline" : "primary"}>
            <Plus className="h-4 w-4" /> {editingId ? "New slide" : "Add slide"}
          </Button>
        }
      />

      <div className="grid gap-8 xl:grid-cols-2">
        <AdminFormCard title={editingId ? "Edit slide" : "New slide"}>
          <div className="grid gap-5">
            <Field label="Heading" required>
              <Input value={draft.heading} onChange={(e) => setDraft({ ...draft, heading: e.target.value })} placeholder="e.g. Science meets skincare" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Subheading">
                <Input value={draft.subheading} onChange={(e) => setDraft({ ...draft, subheading: e.target.value })} placeholder="e.g. Made in Nepal" />
              </Field>
              <Field label="Badge">
                <Input value={draft.badge} onChange={(e) => setDraft({ ...draft, badge: e.target.value })} placeholder="e.g. New launch" />
              </Field>
            </div>
            <Field label="Description" required>
              <Textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Primary button text">
                <Input value={draft.ctaText} onChange={(e) => setDraft({ ...draft, ctaText: e.target.value })} placeholder="e.g. Explore products" />
              </Field>
              <Field label="Primary button link">
                <Input value={draft.ctaLink} onChange={(e) => setDraft({ ...draft, ctaLink: e.target.value })} placeholder="/products" />
              </Field>
              <Field label="Secondary button text">
                <Input value={draft.ctaSecondaryText} onChange={(e) => setDraft({ ...draft, ctaSecondaryText: e.target.value })} placeholder="e.g. About us" />
              </Field>
              <Field label="Secondary button link">
                <Input value={draft.ctaSecondaryLink} onChange={(e) => setDraft({ ...draft, ctaSecondaryLink: e.target.value })} placeholder="/about" />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Desktop image (1920px)" required>
                <ImageUploader value={draft.image} onChange={(v) => setDraft({ ...draft, image: v })} ratio="aspect-video" accept="image" />
              </Field>
              <Field label="Mobile image (optional)" hint="Recommended 900×1200 for phones. If omitted the desktop image is auto-cropped.">
                <ImageUploader value={draft.mobileImage} onChange={(v) => setDraft({ ...draft, mobileImage: v.url ? v : undefined })} ratio="aspect-[9/16]" accept="image" />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Background video (optional)">
                <ImageUploader value={draft.video} onChange={(v) => setDraft({ ...draft, video: v.url ? v : undefined })} accept="video" aspect="video" ratio="aspect-video" />
              </Field>
              <div className="space-y-4">
                <Field label={`Overlay darkness: ${draft.overlayOpacity}%`}>
                  <input
                    type="range" min={0} max={100} value={draft.overlayOpacity}
                    onChange={(e) => setDraft({ ...draft, overlayOpacity: Number(e.target.value) })}
                    className="w-full accent-primary-600"
                  />
                </Field>
                <Field label="Display order">
                  <Input type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} />
                </Field>
                <Switch checked={draft.active} onChange={(v) => setDraft({ ...draft, active: v })} label="Active" description="Shown in the home slider." />
              </div>
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
            {editingId && <Button variant="ghost" onClick={reset}>Cancel</Button>}
            <Button onClick={() => void save()} loading={saving}>
              <Plus className="h-4 w-4" /> {editingId ? "Save slide" : "Create slide"}
            </Button>
          </div>
        </AdminFormCard>

        <div>
          {sorted.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 p-14 text-center text-sm text-slate-400 dark:border-slate-700">
              No slides yet. Add your first slide to power the home hero.
            </div>
          ) : (
            <div className="space-y-3">
              {sorted.map((s) => (
                <div key={s.id} className={cn("overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900", editingId === s.id && "border-primary-300 ring-4 ring-primary-500/10 dark:border-primary-500/40")}>
                  <div className="relative">
                    <ResponsiveImage src={s.image?.url} alt={s.heading} ratio="aspect-[16/6]" sizes="(min-width: 1280px) 50vw, 100vw" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4">
                      <p className="font-display text-sm font-bold text-white">{s.heading}</p>
                      <p className="text-xs text-slate-300">{s.ctaText} → · order {s.order ?? 0}</p>
                    </div>
                    <div className="absolute right-3 top-3 flex gap-2">
                      <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", s.active !== false ? "bg-mint-500/90 text-white" : "bg-slate-500/90 text-white")}>
                        {s.active !== false ? "Active" : "Hidden"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1 p-2">
                    <button onClick={() => void toggleActive(s)} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800" title="Toggle visibility">
                      {s.active !== false ? "Hide" : "Show"}
                    </button>
                    <button onClick={() => setEditingId(s.id)} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => setDeleteTarget(s)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Delete this hero slide?`}
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
