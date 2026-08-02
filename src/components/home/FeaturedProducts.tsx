import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Product } from "@/types";
import { ProductCard } from "@/components/shared/ProductCard";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { GridSkeleton } from "@/components/ui/Skeleton";
import { useSettings } from "@/context/SettingsContext";

export function FeaturedProducts() {
  const { data: products, status } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const { settings } = useSettings();

  const featured = products
    .filter((p) => p.featured && p.status === "active")
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .slice(0, 8);

  const title = settings?.defaultSeo?.title ? `${settings.brandName || "Our"} Featured Products` : "Featured Products";

  return (
    <section className="py-20 lg:py-28">
      <SectionShell>
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              align="left"
              eyebrow="Our range"
              title={title}
              description="A curated selection of our most trusted medicines, skincare and healthcare solutions."
            />
            <Link
              to="/products"
              className="group inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-primary-500 dark:hover:text-primary-400"
            >
              View all products
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
        <div className="mt-12">
          {status === "loading" ? (
            <GridSkeleton count={4} />
          ) : featured.length === 0 ? (
            <p className="text-center text-sm text-slate-400">Featured products will appear here.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </SectionShell>
    </section>
  );
}
