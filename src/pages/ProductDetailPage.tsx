import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, Download, Share2, Printer, Play, CheckCircle2, AlertTriangle,
  ChevronRight, FlaskConical,
} from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Product, Category } from "@/types";
import { ProductCard } from "@/components/shared/ProductCard";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { Modal } from "@/components/ui/Modal";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { useSeo } from "@/hooks/useSeo";
import { useToast } from "@/context/ToastContext";
import { useSettings } from "@/context/SettingsContext";
import { formatPrice } from "@/lib/format";
import { highlightIcon } from "@/lib/highlights";
import { cn } from "@/lib/cn";

function FeatureList({ icon: Icon, title, items, tone }: { icon: typeof CheckCircle2; title: string; items: string[]; tone: "green" | "red" | "slate" | "primary" }) {
  if (!items.length) return null;
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
        <Icon className={cn("h-4 w-4", tone === "green" ? "text-teal-500" : tone === "red" ? "text-amber-500" : "text-primary-500")} />
        {title}
      </h3>
      <ul className="mt-3 space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
            <CheckCircle2 className={cn("mt-0.5 h-4 w-4 shrink-0", tone === "green" ? "text-teal-500" : "text-primary-400")} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const { currency, productHighlights } = useSettings();
  const { data: products, status } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const { data: categories } = useCollection<Category>(FIREBASE_COLLECTIONS.categories);

  const product = useMemo(() => products.find((p) => p.slug === slug && p.status === "active"), [products, slug]);
  const [activeImage, setActiveImage] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);

  const gallery = useMemo(() => (product ? [product.mainImage, ...product.gallery].filter((i) => i?.url) : []), [product]);

  useSeo({
    title: product?.metaTitle || product?.name || "Product",
    description: product?.metaDescription || product?.shortDescription,
    image: product?.mainImage?.url,
    canonicalPath: product ? `/products/${product.slug}` : undefined,
    type: "product",
    jsonLd: product
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.shortDescription,
          image: product.mainImage?.url,
          category: product.categoryName,
          brand: { "@type": "Brand", name: product.categoryName ?? "" },
          ...(product.price
            ? { offers: { "@type": "Offer", price: product.price, priceCurrency: currency.code, availability: "https://schema.org/InStock" } }
            : {}),
        }
      : undefined,
  });

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.status === "active" && (p.categoryId === product.categoryId || p.categorySlug === product.categorySlug))
      .slice(0, 4);
  }, [products, product]);

  const share = async () => {
    const url = window.location.href;
    const data = { title: product?.name ?? "Product", url };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(url);
        toast("Link copied to clipboard", "success");
      }
    } catch {
      /* user cancelled */
    }
  };

  const print = () => window.print();

  if (status === "loading") return <PageLoader />;

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24">
        <EmptyState
          title="Product not found"
          description="This product may be unavailable or the link is incorrect."
          action={
            <Link to="/products" className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-500">
              <ArrowLeft className="h-4 w-4" /> Back to products
            </Link>
          }
        />
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId || c.slug === product.categorySlug);

  return (
    <>
      <div className="bg-gradient-to-b from-slate-50 to-white pt-28 lg:pt-36 dark:from-slate-900 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Breadcrumb
              items={[
                { label: "Products", to: "/products" },
                ...(category ? [{ label: category.name, to: `/products?category=${category.slug}` }] : []),
                { label: product.name },
              ]}
            />
            <div className="flex items-center gap-2">
              <button onClick={share} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <Share2 className="h-4 w-4" /> Share
              </button>
              <button onClick={print} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <Printer className="h-4 w-4" /> Print
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Gallery */}
            <div>
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-100 bg-slate-50 shadow-soft dark:border-slate-800 dark:bg-slate-800">
                <ResponsiveImage
                  src={gallery[activeImage]?.url}
                  alt={gallery[activeImage]?.alt || product.name}
                  ratio="aspect-[4/3]"
                  loading="eager"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
                {product.video?.url && (
                  <button
                    onClick={() => setVideoOpen(true)}
                    className="absolute inset-0 flex items-center justify-center bg-slate-950/20 transition hover:bg-slate-950/30"
                    aria-label="Play product video"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-primary-600 shadow-lift backdrop-blur transition hover:scale-110">
                      <Play className="h-7 w-7 translate-x-0.5" />
                    </span>
                  </button>
                )}
              </div>
              {gallery.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                  {gallery.map((g, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={cn(
                        "relative w-24 shrink-0 overflow-hidden rounded-xl border-2 transition",
                        i === activeImage ? "border-primary-500" : "border-transparent opacity-70 hover:opacity-100",
                      )}
                    >
                      <ResponsiveImage src={g.url} alt={g.alt || `Image ${i + 1}`} ratio="aspect-square" sizes="96px" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {category && <Badge tone="teal">{category.name}</Badge>}
                {product.featured && <Badge tone="amber">Featured</Badge>}
                <Badge tone="green" dot>Available</Badge>
              </div>
              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {product.name}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-500 dark:text-slate-400">{product.shortDescription}</p>

              {product.price ? (
                <div className="mt-6 flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {formatPrice(product.price, currency.symbol)}
                  </span>
                  <span className="text-sm font-semibold uppercase tracking-wide text-slate-400">{currency.code}</span>
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-3">
                {product.brochure?.url && (
                  <a
                    href={product.brochure.url}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
                  >
                    <Download className="h-4 w-4" /> Download brochure
                  </a>
                )}
                <Link to="/contact" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300">
                  Enquire about this product <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4">
                {productHighlights.map((s) => {
                  const Icon = highlightIcon(s.icon);
                  return (
                    <div key={`${s.label}-${s.sub}`} className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
                      <Icon className="mx-auto h-5 w-5 text-primary-500" />
                      <p className="mt-1.5 text-sm font-bold text-slate-800 dark:text-slate-100">{s.label}</p>
                      <p className="text-xs text-slate-400">{s.sub}</p>
                    </div>
                  );
                })}
              </div>

              {product.longDescription && (
                <div className="mt-8">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">About this product</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{product.longDescription}</p>
                </div>
              )}
            </div>
          </div>

          {/* Feature grids */}
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <FeatureList icon={Sparkles} title="Features" items={product.features} tone="primary" />
            <FeatureList icon={FlaskConical} title="Key ingredients" items={product.ingredients} tone="slate" />
            <FeatureList icon={CheckCircle2} title="Benefits" items={product.benefits} tone="green" />
          </div>
          {(product.usage || product.precautions.length > 0) && (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {product.usage && (
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    <FlaskConical className="h-4 w-4 text-teal-500" /> How to use
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{product.usage}</p>
                </div>
              )}
              <FeatureList icon={AlertTriangle} title="Precautions" items={product.precautions} tone="red" />
            </div>
          )}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-slate-100 bg-slate-50 py-16 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Related products</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Modal open={videoOpen} onClose={() => setVideoOpen(false)} title={product.name} size="lg">
        <div className="overflow-hidden rounded-2xl bg-slate-950">
          <video src={product.video?.url} controls autoPlay playsInline className="aspect-video w-full" />
        </div>
      </Modal>
    </>
  );
}

// local alias so the icon list stays tidy
import { Sparkles } from "lucide-react";
