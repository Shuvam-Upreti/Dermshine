import { Link } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import type { Product } from "@/types";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Badge } from "@/components/ui/Badge";
import { useSettings } from "@/context/SettingsContext";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const { currency } = useSettings();
  const price = formatPrice(product.price, currency.symbol);
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-lift dark:border-slate-800 dark:bg-slate-900 dark:hover:border-primary-500/40"
    >
      <div className="relative">
        <ResponsiveImage
          src={product.mainImage?.url}
          alt={product.mainImage?.alt || product.name}
          ratio="aspect-[4/3]"
          className="bg-slate-50 dark:bg-slate-800"
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {product.status === "inactive" ? (
            <Badge tone="red">Hidden</Badge>
          ) : product.featured ? (
            <Badge tone="amber">Featured</Badge>
          ) : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {product.categoryName && (
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">{product.categoryName}</span>
        )}
        <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-slate-900 transition group-hover:text-primary-700 dark:text-white dark:group-hover:text-primary-300">
          {product.name}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{product.shortDescription}</p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {price ? (
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {price} <span className="text-xs font-medium text-slate-400">{currency.code}</span>
            </span>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400">
            {product.brochure?.url ? <FileText className="h-4 w-4" /> : <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
            {product.brochure?.url ? "Brochure" : "View details"}
          </span>
        </div>
      </div>
    </Link>
  );
}
