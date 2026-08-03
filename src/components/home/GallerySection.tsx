import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { GalleryItem } from "@/types";
import { SectionHeading, SectionShell } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { useSettings } from "@/context/SettingsContext";

export function GallerySection() {
  const { data: gallery } = useCollection<GalleryItem>(FIREBASE_COLLECTIONS.gallery);
  const { sections } = useSettings();
  const items = gallery.filter((g) => g.active !== false).slice(0, 6);

  if (items.length === 0) return null;

  const copy = sections["home.gallery"];

  return (
    <section className="py-20 lg:py-28">
      <SectionShell>
        <Reveal>
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-5">
          {items.map((g, i) => (
            <Reveal key={g.id} delay={i * 0.06} className={i === 0 ? "col-span-2 row-span-2" : ""}>
              <div className={`group relative overflow-hidden rounded-2xl ${i === 0 ? "aspect-[4/3]" : "aspect-[4/3]"}`}>
                <ResponsiveImage
                  src={g.image?.url}
                  alt={g.image?.alt || g.title}
                  ratio="aspect-[4/3]"
                  className="transition-transform duration-500 group-hover:scale-105"
                  sizes="(min-width: 1024px) 33vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <p className="absolute bottom-4 left-4 right-4 translate-y-2 text-sm font-semibold text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {g.title}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionShell>
    </section>
  );
}
