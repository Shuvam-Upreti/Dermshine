import { useEffect, useState, type ReactNode } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { testimonialService, certificateService, clientService, galleryService } from "@/services/content";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { useCollection } from "@/hooks/useFirestore";
import type { Testimonial, Certificate, Client, GalleryItem } from "@/types";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Switch } from "@/components/ui/Switch";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Button } from "@/components/ui/Button";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Star } from "lucide-react";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";
import type { ContentBase } from "@/types";
import { logError } from "@/lib/logger";

type Service<T> = {
  create: (data: Omit<T, "id">) => Promise<T>;
  update: (id: string, data: Partial<T>) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

type ItemFormProps<T> = { value: Partial<T>; onChange: (v: Partial<T>) => void };
type RowProps<T> = { item: T; onEdit: () => void };

function ContentManager<T extends ContentBase>({
  collection,
  service,
  empty,
  renderForm,
  renderRow,
  placeholder,
}: {
  collection: string;
  service: Service<T>;
  empty: Omit<T, "id">;
  renderForm: (props: ItemFormProps<T>) => ReactNode;
  renderRow: (props: RowProps<T>) => ReactNode;
  placeholder: string;
}) {
  const { data } = useCollection<T>(collection);
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<T>>(empty as Partial<T>);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sorted = [...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useEffect(() => {
    if (!editingId) return;
    const item = data.find((x) => x.id === editingId);
    if (item) setDraft({ ...item });
  }, [editingId, data]);

  const reset = () => { setEditingId(null); setDraft(empty as Partial<T>); };

  const save = async () => {
    setSaving(true);
    try {
      if (editingId) {
        await service.update(editingId, draft as Partial<T>);
        toast("Updated", "success");
      } else {
        await service.create(draft as Omit<T, "id">);
        toast("Created", "success");
      }
      reset();
    } catch (err) {
      logError("Failed to save content item", err);
      toast("Failed to save", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await service.remove(deleteTarget.id);
      toast("Deleted", "success");
    } catch (err) {
      logError("Failed to delete content item", err);
      toast("Failed to delete", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-2">
      <AdminFormCard title={editingId ? "Edit item" : "Add item"}>
        {renderForm({
          value: draft,
          onChange: (v) => setDraft((d) => ({ ...d, ...v })),
        })}
        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          {editingId && <Button variant="ghost" onClick={reset}>Cancel</Button>}
          <Button onClick={() => void save()} loading={saving}>
            <Plus className="h-4 w-4" /> {editingId ? "Save changes" : "Add item"}
          </Button>
        </div>
      </AdminFormCard>

      <div>
        {sorted.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 p-14 text-center text-sm text-slate-400 dark:border-slate-700">{placeholder}</div>
        ) : (
          <div className="space-y-3">
            {sorted.map((item) => (
              <div key={item.id} className={cn("flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900", editingId === item.id && "border-primary-300 ring-4 ring-primary-500/10 dark:border-primary-500/40")}>
                <div className="min-w-0 flex-1">{renderRow({ item, onEdit: () => setEditingId(item.id) })}</div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => setEditingId(item.id)} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => setDeleteTarget(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        message="Delete this item?"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function ActiveField({ value, onChange }: { value?: boolean; onChange: (v: boolean) => void }) {
  return <Switch checked={value !== false} onChange={onChange} label="Active" description="Visible on the public site." />;
}

const emptyTestimonial = { name: "", designation: "", company: "", content: "", rating: 5, avatar: { url: "" }, active: true };
const emptyCertificate = { title: "", issuer: "", year: "", description: "", image: { url: "" }, active: true };
const emptyClient = { name: "", logo: { url: "" }, website: "", active: true };
const emptyGallery = { title: "", image: { url: "" }, caption: "", active: true };

export function ContentAdminPage() {
  return (
    <div>
      <AdminPageHeader title="Content" description="Testimonials, certificates, clients and gallery images." />
      <Tabs
        defaultId="testimonials"
        tabs={[
          {
            id: "testimonials",
            label: "Testimonials",
            content: (
              <ContentManager<Testimonial>
                collection={FIREBASE_COLLECTIONS.testimonials}
                service={testimonialService}
                empty={emptyTestimonial}
                placeholder="No testimonials yet."
                renderForm={({ value, onChange }) => (
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Name"><Input value={value.name ?? ""} onChange={(e) => onChange({ name: e.target.value })} /></Field>
                      <Field label="Designation"><Input value={value.designation ?? ""} onChange={(e) => onChange({ designation: e.target.value })} placeholder="e.g. Purchasing Head" /></Field>
                    </div>
                    <Field label="Company"><Input value={value.company ?? ""} onChange={(e) => onChange({ company: e.target.value })} /></Field>
                    <Field label="Content"><Textarea rows={4} value={value.content ?? ""} onChange={(e) => onChange({ content: e.target.value })} /></Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Rating (1–5)">
                        <Input type="number" min={1} max={5} value={value.rating ?? 5} onChange={(e) => onChange({ rating: Number(e.target.value) })} />
                      </Field>
                      <Field label="Avatar (optional)"><ImageUploader value={value.avatar} onChange={(v) => onChange({ avatar: v })} ratio="aspect-square" accept="image" /></Field>
                    </div>
                    <ActiveField value={value.active} onChange={(v) => onChange({ active: v })} />
                  </div>
                )}
                renderRow={({ item }) => (
                  <div className="flex items-center gap-4">
                    {item.avatar?.url ? (
                      <ResponsiveImage src={item.avatar.url} alt={item.name} ratio="aspect-square" className="h-11 w-11 shrink-0 rounded-full" sizes="44px" />
                    ) : (
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-teal-500 font-display text-sm font-bold text-white">{item.name.charAt(0)}</span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{item.name}</p>
                      <p className="flex items-center gap-1 text-xs text-slate-400"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {item.rating} · {item.company || item.designation || "—"}</p>
                    </div>
                  </div>
                )}
              />
            ),
          },
          {
            id: "certificates",
            label: "Certificates",
            content: (
              <ContentManager<Certificate>
                collection={FIREBASE_COLLECTIONS.certificates}
                service={certificateService}
                empty={emptyCertificate}
                placeholder="No certificates yet."
                renderForm={({ value, onChange }) => (
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Title"><Input value={value.title ?? ""} onChange={(e) => onChange({ title: e.target.value })} /></Field>
                      <Field label="Year"><Input value={value.year ?? ""} onChange={(e) => onChange({ year: e.target.value })} placeholder="2024" /></Field>
                    </div>
                    <Field label="Issuer"><Input value={value.issuer ?? ""} onChange={(e) => onChange({ issuer: e.target.value })} placeholder="e.g. WHO-GMP" /></Field>
                    <Field label="Description"><Textarea rows={3} value={value.description ?? ""} onChange={(e) => onChange({ description: e.target.value })} /></Field>
                    <Field label="Certificate image"><ImageUploader value={value.image} onChange={(v) => onChange({ image: v })} ratio="aspect-square" accept="image" /></Field>
                    <ActiveField value={value.active} onChange={(v) => onChange({ active: v })} />
                  </div>
                )}
                renderRow={({ item }) => (
                  <div className="flex items-center gap-4">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                      {item.image?.url ? <ResponsiveImage src={item.image.url} alt={item.title} ratio="aspect-square" className="h-11 w-11" sizes="44px" /> : <span className="flex h-full items-center justify-center text-xs font-bold text-primary-500">{item.title.charAt(0)}</span>}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{item.title}</p>
                      <p className="text-xs text-slate-400">{item.issuer} · {item.year}</p>
                    </div>
                  </div>
                )}
              />
            ),
          },
          {
            id: "clients",
            label: "Clients",
            content: (
              <ContentManager<Client>
                collection={FIREBASE_COLLECTIONS.clients}
                service={clientService}
                empty={emptyClient}
                placeholder="No clients yet."
                renderForm={({ value, onChange }) => (
                  <div className="space-y-4">
                    <Field label="Client name"><Input value={value.name ?? ""} onChange={(e) => onChange({ name: e.target.value })} /></Field>
                    <Field label="Website (optional)"><Input value={value.website ?? ""} onChange={(e) => onChange({ website: e.target.value })} placeholder="https://…" /></Field>
                    <Field label="Logo"><ImageUploader value={value.logo} onChange={(v) => onChange({ logo: v })} ratio="aspect-[5/2]" accept="image" /></Field>
                    <ActiveField value={value.active} onChange={(v) => onChange({ active: v })} />
                  </div>
                )}
                renderRow={({ item }) => (
                  <div className="flex items-center gap-4">
                    <div className="h-11 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                      {item.logo?.url ? <ResponsiveImage src={item.logo.url} alt={item.name} ratio="aspect-[5/2]" className="h-11 w-20" sizes="80px" /> : <span className="flex h-full items-center justify-center text-xs font-bold text-primary-500">{item.name.charAt(0)}</span>}
                    </div>
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{item.name}</p>
                  </div>
                )}
              />
            ),
          },
          {
            id: "gallery",
            label: "Gallery",
            content: (
              <ContentManager<GalleryItem>
                collection={FIREBASE_COLLECTIONS.gallery}
                service={galleryService}
                empty={emptyGallery}
                placeholder="No gallery images yet."
                renderForm={({ value, onChange }) => (
                  <div className="space-y-4">
                    <Field label="Title"><Input value={value.title ?? ""} onChange={(e) => onChange({ title: e.target.value })} /></Field>
                    <Field label="Caption (optional)"><Input value={value.caption ?? ""} onChange={(e) => onChange({ caption: e.target.value })} /></Field>
                    <Field label="Image"><ImageUploader value={value.image} onChange={(v) => onChange({ image: v })} ratio="aspect-[4/3]" accept="image" /></Field>
                    <ActiveField value={value.active} onChange={(v) => onChange({ active: v })} />
                  </div>
                )}
                renderRow={({ item }) => (
                  <div className="flex items-center gap-4">
                    <ResponsiveImage src={item.image?.url} alt={item.title} ratio="aspect-square" className="h-11 w-11 shrink-0 rounded-xl" sizes="44px" />
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{item.title}</p>
                  </div>
                )}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
