import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Save, ImagePlus } from "lucide-react";
import { productSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { productService } from "@/services/products";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { Product, Category } from "@/types";
import { AdminPageHeader, AdminFormCard } from "@/components/admin/AdminPageHeader";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import { Switch } from "@/components/ui/Switch";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/context/ToastContext";
import { useSettings } from "@/context/SettingsContext";
import { Tabs } from "@/components/ui/Tabs";
import type { ImageField } from "@/types";
import { logError } from "@/lib/logger";

type ProductForm = z.input<typeof productSchema>;

const EMPTY: ProductForm = {
  name: "",
  shortDescription: "",
  longDescription: "",
  categoryId: "",
  features: [],
  ingredients: [],
  usage: "",
  benefits: [],
  precautions: [],
  mainImage: { url: "" },
  gallery: [],
  brochure: undefined,
  video: undefined,
  status: "active",
  featured: false,
  order: 0,
  price: undefined,
  tags: [],
  metaTitle: "",
  metaDescription: "",
};

function convert(values: ProductForm, slug: string): Omit<Product, "id"> {
  return {
    name: values.name,
    slug,
    shortDescription: values.shortDescription,
    longDescription: values.longDescription,
    categoryId: values.categoryId,
    features: (values.features ?? []).filter(Boolean),
    ingredients: (values.ingredients ?? []).filter(Boolean),
    usage: values.usage ?? "",
    benefits: (values.benefits ?? []).filter(Boolean),
    precautions: (values.precautions ?? []).filter(Boolean),
    mainImage: values.mainImage as ImageField,
    gallery: (values.gallery ?? []).filter((g) => g?.url),
    brochure: values.brochure?.url ? values.brochure : undefined,
    video: values.video?.url ? values.video : undefined,
    status: values.status ?? "active",
    featured: values.featured ?? false,
    order: Number(values.order ?? 0),
    price: values.price ? Number(values.price) : undefined,
    metaTitle: values.metaTitle || undefined,
    metaDescription: values.metaDescription || undefined,
    tags: (values.tags ?? []).filter(Boolean),
  };
}

export function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currency } = useSettings();
  const { data: products, status } = useCollection<Product>(FIREBASE_COLLECTIONS.products);
  const { data: categories } = useCollection<Category>(FIREBASE_COLLECTIONS.categories);

  const editing = useMemo(() => (isNew ? null : products.find((p) => p.id === id)), [products, id, isNew]);
  const [gallery, setGallery] = useState<ImageField[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [features, setFeatures] = useState<string[]>([]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [benefits, setBenefits] = useState<string[]>([]);
  const [precautions, setPrecautions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: EMPTY,
  });

  const nameValue = useWatch({ control, name: "name" });
  const slug = slugify(nameValue || "product");

  // Hydrate form from the loaded product
  useEffect(() => {
    if (!editing) return;
    setValue("name", editing.name);
    setValue("shortDescription", editing.shortDescription);
    setValue("longDescription", editing.longDescription);
    setValue("categoryId", editing.categoryId);
    setValue("usage", editing.usage ?? "");
    setValue("status", editing.status);
    setValue("featured", editing.featured);
    setValue("order", editing.order ?? 0);
    setValue("price", editing.price ?? undefined);
    setValue("metaTitle", editing.metaTitle ?? "");
    setValue("metaDescription", editing.metaDescription ?? "");
    setValue("mainImage", editing.mainImage ?? { url: "" });
    setValue("brochure", editing.brochure);
    setValue("video", editing.video);
    setFeatures(editing.features ?? []);
    setIngredients(editing.ingredients ?? []);
    setBenefits(editing.benefits ?? []);
    setPrecautions(editing.precautions ?? []);
    setGallery(editing.gallery ?? []);
    setTags(editing.tags ?? []);
  }, [editing, setValue]);

  const onSubmit = async (values: ProductForm) => {
    setSaving(true);
    try {
      const data = convert(values, slug);
      const category = categories.find((c) => c.id === values.categoryId);
      const enriched = {
        ...data,
        categoryName: category?.name,
        categorySlug: category?.slug,
      };
      if (isNew) {
        await productService.create(enriched);
        toast("Product created", "success");
      } else {
        await productService.update(id!, enriched);
        toast("Product updated", "success");
      }
      navigate("/admin/products");
    } catch (err) {
      logError("Failed to save product", err);
      toast(err instanceof Error ? err.message : "Failed to save product", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!isNew && status === "loading") return <PageLoader />;
  if (!isNew && !editing) {
    return <p className="py-20 text-center text-sm text-slate-400">Product not found.</p>;
  }

  const categoryName = categories.find((c) => c.id === watch("categoryId"))?.name || "Uncategorised";

  return (
    <div>
      <AdminPageHeader
        title={isNew ? "Add product" : "Edit product"}
        description={isNew ? "Create a new product for your catalogue." : `Editing “${editing?.name}” · URL: /products/${slug}`}
        actions={
          <Link to="/admin/products" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300">
            <ArrowLeft className="h-4 w-4" /> Back to products
          </Link>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Tabs
          defaultId="basic"
          tabs={[
            {
              id: "basic",
              label: "Basic details",
              content: (
                <div className="space-y-6">
                  <AdminFormCard title="Core information" description="The essentials shown on cards and the product page.">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Product name" required error={errors.name?.message}>
                        <Input {...register("name")} placeholder="e.g. Dermaclear Anti-Acne Gel" error={!!errors.name} />
                      </Field>
                      <Field label="SEO URL" hint={`${slug || "will-be-generated"} · auto-generated`}>
                        <Input value={`/${slug}`} disabled className="bg-slate-50 text-slate-400 dark:bg-slate-800" />
                      </Field>
                      <Field label="Category" required error={errors.categoryId?.message}>
                        <Select {...register("categoryId")} error={!!errors.categoryId} defaultValue="">
                          <option value="" disabled>Select a category…</option>
                          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </Select>
                      </Field>
                      <Field label="Display order" hint="Lower numbers appear first.">
                        <Input type="number" {...register("order")} />
                      </Field>
                      <Field label="Price" hint={`Leave empty to hide the price. Currency is set under Settings → Products (currently ${currency.symbol} ${currency.code}).`}>
                        <Input type="number" min="0" step="0.01" placeholder={`e.g. 1250 (${currency.symbol}${currency.code})`} {...register("price")} />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Short description" required error={errors.shortDescription?.message}>
                          <Textarea rows={3} {...register("shortDescription")} placeholder="One or two lines used on cards and search results." error={!!errors.shortDescription} />
                        </Field>
                      </div>
                      <div className="sm:col-span-2">
                        <Field label="Long description" required error={errors.longDescription?.message}>
                          <Textarea rows={5} {...register("longDescription")} placeholder="Full product description shown on the product page." error={!!errors.longDescription} />
                        </Field>
                      </div>
                      <div className="sm:col-span-2">
                        <Field label="Tags" hint="Comma separated — used for search.">
                          <Input value={tags.join(", ")} onChange={(e) => setTags(e.target.value.split(",").map((t) => t.trim()).filter(Boolean))} placeholder="acne, gel, dermatology" />
                        </Field>
                      </div>
                    </div>
                  </AdminFormCard>

                  <AdminFormCard title="Publishing">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                      <Switch
                        checked={watch("status") === "active"}
                        onChange={(v) => setValue("status", v ? "active" : "inactive")}
                        label="Published"
                        description="Hidden products won't appear on the public site."
                      />
                      <Switch
                        checked={watch("featured") ?? false}
                        onChange={(v) => setValue("featured", v)}
                        label="Featured on home page"
                        description="Featured products are shown in the home section."
                      />
                    </div>
                  </AdminFormCard>
                </div>
              ),
            },
            {
              id: "media",
              label: "Images & media",
              content: (
                <div className="space-y-6">
                  <AdminFormCard title="Product media" description="Main image, gallery, brochure PDF and optional video. Images are optimized and stored on Cloudinary.">
                    <div className="grid gap-6 lg:grid-cols-2">
                      <Field label="Main image" required hint={categoryName ? `Product will appear under “${categoryName}”.` : "Select a category to preview."}>
                        <ImageUploader
                          value={watch("mainImage")}
                          onChange={(v) => setValue("mainImage", v)}
                          ratio="aspect-[4/3]"
                          accept="image"
                        />
                      </Field>
                      <div>
                        <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Image gallery</p>
                        <div className="grid grid-cols-3 gap-3">
                          {gallery.map((g, i) => (
                            <div key={i} className="group relative">
                              <ImageUploader
                                value={g}
                                onChange={(v) => setGallery((prev) => prev.map((item, idx) => (idx === i ? v : item)))}
                                ratio="aspect-square"
                                accept="image"
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => setGallery((prev) => [...prev, { url: "" }])}
                            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-primary-300 hover:text-primary-500 dark:border-slate-700"
                          >
                            <ImagePlus className="h-6 w-6" />
                            <span className="text-xs font-semibold">Add image</span>
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 grid gap-6 lg:grid-cols-2">
                      <Field label="PDF brochure" hint="Product brochure downloadable from the product page.">
                        <ImageUploader
                          value={watch("brochure")}
                          onChange={(v) => setValue("brochure", v as never)}
                          accept="pdf"
                          aspect="doc"
                          ratio="aspect-video"
                        />
                      </Field>
                      <Field label="Product video (optional)">
                        <ImageUploader
                          value={watch("video")}
                          onChange={(v) => setValue("video", v as never)}
                          accept="video"
                          aspect="video"
                          ratio="aspect-video"
                        />
                      </Field>
                    </div>
                  </AdminFormCard>
                </div>
              ),
            },
            {
              id: "details",
              label: "Features & details",
              content: (
                <AdminFormCard title="Product details" description="Structured sections rendered on the product page.">
                  <div className="grid gap-6 lg:grid-cols-2">
                    <div>
                      <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Features</p>
                      <StringListEditor items={features} onChange={setFeatures} placeholder="e.g. Clinically tested formula" />
                    </div>
                    <div>
                      <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Key ingredients</p>
                      <StringListEditor items={ingredients} onChange={setIngredients} placeholder="e.g. Niacinamide 2%" />
                    </div>
                    <div>
                      <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Benefits</p>
                      <StringListEditor items={benefits} onChange={setBenefits} placeholder="e.g. Reduces blemishes" />
                    </div>
                    <div>
                      <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Precautions</p>
                      <StringListEditor items={precautions} onChange={setPrecautions} placeholder="e.g. For external use only" />
                    </div>
                    <div className="lg:col-span-2">
                      <Field label="Usage instructions">
                        <Textarea rows={4} {...register("usage")} placeholder="How and when to use this product…" />
                      </Field>
                    </div>
                  </div>
                </AdminFormCard>
              ),
            },
            {
              id: "seo",
              label: "SEO",
              content: (
                <AdminFormCard title="Search engine optimization" description="Overrides the default page title and description.">
                  <div className="grid gap-5">
                    <Field label="Meta title" hint={`${70 - (watch("metaTitle")?.length ?? 0)} characters left · best under 60`}>
                      <Input {...register("metaTitle")} placeholder={`${watch("name") || "Product"} | Brand Name`} />
                    </Field>
                    <Field label="Meta description" hint={`${180 - (watch("metaDescription")?.length ?? 0)} characters left`}>
                      <Textarea rows={3} {...register("metaDescription")} placeholder="A compelling summary for search engines…" />
                    </Field>
                  </div>
                </AdminFormCard>
              ),
            },
          ]}
        />

        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-lift backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <p className="text-xs text-slate-400">
            {isNew ? "New product" : `Editing ${editing?.name}`} · URL slug: <code className="font-mono">/products/{slug}</code>
          </p>
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => navigate("/admin/products")}>Cancel</Button>
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" /> {isNew ? "Create product" : "Save changes"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
