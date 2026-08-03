import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, GripVertical } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { categoryService } from "@/services/products";
import { slugify } from "@/lib/format";
import type { Category } from "@/types";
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

const EMPTY = { name: "", description: "", image: { url: "" }, active: true, order: 0, seo: { title: "", description: "" } };

export function CategoriesAdminPage() {
  const { data: categories } = useCollection<Category>(FIREBASE_COLLECTIONS.categories);
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<typeof EMPTY>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sorted = [...categories].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useEffect(() => {
    if (editingId) {
      const cat = categories.find((c) => c.id === editingId);
      if (cat) setDraft({ name: cat.name, description: cat.description ?? "", image: cat.image ?? { url: "" }, active: cat.active !== false, order: cat.order ?? 0, seo: cat.seo ?? { title: "", description: "" } });
    }
  }, [editingId, categories]);

  const reset = () => { setEditingId(null); setDraft(EMPTY); };

  const save = async () => {
    if (!draft.name.trim()) { toast("Category name is required", "error"); return; }
    setSaving(true);
    try {
      const slug = slugify(draft.name);
      if (editingId) {
        await categoryService.update(editingId, { ...draft, slug });
        toast("Category updated", "success");
      } else {
        await categoryService.create({ ...draft, slug, description: draft.description, order: Number(draft.order ?? 0), active: draft.active, seo: draft.seo });
        toast("Category created", "success");
      }
      reset();
    } catch (err) {
      logError("Failed to save category", err);
      toast("Failed to save category", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoryService.remove(deleteTarget.id);
      toast("Category deleted", "success");
    } catch (err) {
      logError("Failed to delete category", err);
      toast("Failed to delete category", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Categories"
        description="Organize your products into unlimited categories."
        actions={
          <Button onClick={reset} variant={editingId ? "outline" : "primary"}>
            <Plus className="h-4 w-4" /> {editingId ? "New category" : "Add category"}
          </Button>
        }
      />

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Form */}
        <div className="lg:col-span-2">
          <AdminFormCard title={editingId ? "Edit category" : "Add category"}>
            <div className="space-y-5">
              <Field label="Category name" required>
                <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Dermatology" />
              </Field>
              {editingId && (
                <Field label="Slug" hint="Auto-generated from the name on save.">
                  <Input value={slugify(draft.name)} disabled className="bg-slate-50 text-slate-400 dark:bg-slate-800" />
                </Field>
              )}
              <Field label="Description">
                <Textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Short description for the mega menu…" />
              </Field>
              <Field label="Display order">
                <Input type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} />
              </Field>
              <Field label="Category image">
                <ImageUploader value={draft.image} onChange={(v) => setDraft({ ...draft, image: v })} ratio="aspect-video" accept="image" />
              </Field>
              <Switch
                checked={draft.active}
                onChange={(v) => setDraft({ ...draft, active: v })}
                label="Active"
                description="Inactive categories are hidden from the public menu."
              />
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                {editingId && <Button variant="ghost" onClick={reset}>Cancel</Button>}
                <Button onClick={() => void save()} loading={saving}>
                  <Plus className="h-4 w-4" /> {editingId ? "Save changes" : "Create category"}
                </Button>
              </div>
            </div>
          </AdminFormCard>
        </div>

        {/* List */}
        <div className="lg:col-span-3">
          {sorted.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 p-14 text-center text-sm text-slate-400 dark:border-slate-700">
              No categories yet. Create your first one on the left.
            </div>
          ) : (
            <div className="space-y-3">
              {sorted.map((cat) => (
                <div key={cat.id} className={cn("flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft transition dark:border-slate-800 dark:bg-slate-900", editingId === cat.id && "border-primary-300 ring-4 ring-primary-500/10 dark:border-primary-500/40")}>
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    {cat.image?.url ? (
                      <ResponsiveImage src={cat.image.url} alt={cat.name} ratio="aspect-square" className="h-12 w-12" sizes="48px" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-primary-500">{cat.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{cat.name}</p>
                    <p className="truncate text-xs text-slate-400">/{cat.slug} · order {cat.order ?? 0}</p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", cat.active !== false ? "bg-mint-50 text-mint-700 dark:bg-mint-500/10 dark:text-mint-300" : "bg-slate-100 text-slate-400 dark:bg-slate-800")}>
                    {cat.active !== false ? "Active" : "Hidden"}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => setEditingId(cat.id)} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800" aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => setDeleteTarget(cat)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Delete category "${deleteTarget?.name}"? Products in this category will remain but lose their category.`}
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
