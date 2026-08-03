import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Search, Star, Eye, EyeOff } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { useDebounce } from "@/hooks/useDebounce";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { productService } from "@/services/products";
import type { Product } from "@/types";
import { useSettings } from "@/context/SettingsContext";
import { formatPrice } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";
import { logError } from "@/lib/logger";

export function ProductsAdminPage() {
  const { data: products, status } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const { currency } = useSettings();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 250);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return products
      .filter((p) => statusFilter === "all" || p.status === statusFilter)
      .filter((p) => !q || [p.name, p.categoryName, p.shortDescription].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [products, debounced, statusFilter]);

  const toggleStatus = async (p: Product) => {
    await productService.update(p.id, { status: p.status === "active" ? "inactive" : "active" });
    toast(p.status === "active" ? "Product hidden from site" : "Product published", "success");
  };

  const toggleFeatured = async (p: Product) => {
    await productService.update(p.id, { featured: !p.featured });
    toast(p.featured ? "Removed from featured" : "Marked as featured", "success");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productService.remove(deleteTarget.id);
      toast("Product deleted", "success");
    } catch (err) {
      logError("Failed to delete product", err);
      toast("Failed to delete product", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Products"
        description="Add, edit, hide or feature products. Everything updates the live site instantly."
        actions={
          <Link to="/admin/products/new" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm shadow-soft outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "active", "inactive"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-semibold capitalize transition",
                statusFilter === s ? "bg-primary-600 text-white shadow-glow" : "bg-white text-slate-600 shadow-soft hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {status === "loading" ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Add your first product to start building your catalogue."
          action={
            <Link to="/admin/products/new" className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-500">
              <Plus className="h-4 w-4" /> Add product
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-4 py-4 font-semibold">Category</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Featured</th>
                  <th className="px-4 py-4 font-semibold">Price</th>
                  <th className="px-4 py-4 font-semibold">Order</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((p) => (
                  <tr key={p.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <ResponsiveImage src={p.mainImage?.url} alt={p.name} ratio="aspect-square" className="h-11 w-11 shrink-0 rounded-xl" sizes="44px" />
                        <div className="min-w-0">
                          <Link to={`/admin/products/${p.id}`} className="block truncate font-semibold text-slate-800 hover:text-primary-600 dark:text-slate-100">
                            {p.name}
                          </Link>
                          <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer" className="text-xs text-slate-400 hover:text-primary-500">/{p.slug}</a>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-500 dark:text-slate-400">{p.categoryName || "—"}</td>
                    <td className="px-4 py-4">
                      <button onClick={() => void toggleStatus(p)} title="Toggle visibility">
                        {p.status === "active" ? <Badge tone="green" dot>Active</Badge> : <Badge tone="slate" dot>Hidden</Badge>}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <button onClick={() => void toggleFeatured(p)} aria-label="Toggle featured">
                        <Star className={cn("h-5 w-5 transition", p.featured ? "fill-amber-400 text-amber-400" : "text-slate-300 hover:text-amber-400 dark:text-slate-600")} />
                      </button>
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-600 dark:text-slate-300">
                      {formatPrice(p.price, currency.symbol) ?? <span className="text-slate-300 dark:text-slate-600">—</span>}
                    </td>
                    <td className="px-4 py-4 text-slate-500 dark:text-slate-400">{p.order ?? 0}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/admin/products/${p.id}`} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800" aria-label="Edit" title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800" aria-label="Preview" title="View on site">
                          {p.status === "active" ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </a>
                        <button onClick={() => setDeleteTarget(p)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Delete" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
