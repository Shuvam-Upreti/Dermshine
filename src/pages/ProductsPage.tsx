import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, Package, X } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { useDebounce } from "@/hooks/useDebounce";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Product, Category } from "@/types";
import { PageHero } from "@/components/shared/PageHero";
import { ProductCard } from "@/components/shared/ProductCard";
import { GridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { useSeo } from "@/hooks/useSeo";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/cn";

type SortKey = "featured" | "name" | "newest";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured first" },
  { value: "name", label: "Name A–Z" },
  { value: "newest", label: "Newest" },
];

export function ProductsPage() {
  const { data: products, status } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const { data: categories } = useCollection<Category>(FIREBASE_COLLECTIONS.categories);
  const { brandName, sections, pageBanners } = useSettings();

  const [params, setParams] = useSearchParams();
  const activeCategory = params.get("category") || "all";
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);
  const [sort, setSort] = useState<SortKey>("featured");

  useSeo({
    title: `Products | ${brandName}`,
    description: "Browse our full range of medicines, skincare and healthcare products across every category.",
    canonicalPath: "/products",
    type: "website",
  });

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [categories],
  );

  const filtered = useMemo(() => {
    let rows = products.filter((p) => p.status === "active");
    if (activeCategory !== "all") {
      rows = rows.filter((p) => p.categorySlug === activeCategory || p.categoryId === activeCategory);
    }
    const q = debouncedQuery.trim().toLowerCase();
    if (q) {
      rows = rows.filter((p) =>
        [p.name, p.shortDescription, p.longDescription, p.categoryName, ...(p.tags ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    }
    switch (sort) {
      case "featured":
        rows = [...rows].sort((a, b) => Number(b.featured) - Number(a.featured) || (a.order ?? 0) - (b.order ?? 0));
        break;
      case "name":
        rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        rows = [...rows].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        break;
    }
    return rows;
  }, [products, activeCategory, debouncedQuery, sort]);

  const categoryName = activeCategory === "all" ? "All Products" : (activeCategories.find((c) => c.slug === activeCategory)?.name ?? "All Products");

  const setCategory = (slug: string) => {
    if (slug === "all") params.delete("category");
    else params.set("category", slug);
    setParams(params, { replace: true });
  };

  return (
    <>
      <PageHero title={sections["pages.products"].title} subtitle={sections["pages.products"].description} breadcrumb={[{ label: "Products" }]} media={pageBanners["products"]} />

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Category filter */}
          <Reveal>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setCategory("all")}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition",
                  activeCategory === "all"
                    ? "bg-gradient-to-r from-primary-600 to-teal-600 text-white shadow-glow"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
                )}
              >
                All
              </button>
              {activeCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.slug)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-semibold transition",
                    activeCategory === c.slug
                      ? "bg-gradient-to-r from-primary-600 to-teal-600 text-white shadow-glow"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </Reveal>

          {/* Search + sort */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 text-sm text-slate-900 shadow-soft outline-none transition placeholder:text-slate-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Clear search">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 text-sm text-slate-400 sm:inline-flex">
                <SlidersHorizontal className="h-4 w-4" /> Sort:
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-12 cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-soft outline-none focus:border-primary-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results */}
          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-slate-400">
              <Package className="mr-1.5 inline h-4 w-4" />
              {filtered.length} product{filtered.length === 1 ? "" : "s"} in <span className="font-semibold text-slate-600 dark:text-slate-300">{categoryName}</span>
            </p>
          </div>

          <div className="mt-4">
            {status === "loading" ? (
              <GridSkeleton count={8} />
            ) : filtered.length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try a different search term or category, or check back soon — new products are added regularly."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 4) * 0.05}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
