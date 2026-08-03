import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { cn } from "@/lib/cn";
import type { PageBannerMedia } from "@/types";

type Props = {
  title: string;
  subtitle?: string;
  breadcrumb?: { label: string; to?: string }[];
  /** Legacy low-opacity background image. Prefer `media` for full image/video banners. */
  image?: string;
  /** Full-bleed background image or video, configured from Settings → Banners. */
  media?: PageBannerMedia;
  compact?: boolean;
  children?: ReactNode;
};

export function PageHero({ title, subtitle, breadcrumb, image, media, compact, children }: Props) {
  const hasMedia = Boolean(media?.video?.url || media?.image?.url);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-teal-600 pt-28 lg:pt-36">
      {media?.video?.url ? (
        <video
          src={media.video.url}
          poster={media.image?.url}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : media?.image?.url ? (
        <img src={media.image.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      {hasMedia && (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-950/65 to-slate-900/45" />
      )}
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-mint-400/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_120%,rgba(255,255,255,0.16),transparent)]" />
      {image && (
        <img src={image} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-10" />
      )}
      <div className={cn("relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", compact ? "pb-12 pt-24 lg:pt-28" : "pb-16 pt-28 lg:pb-24 lg:pt-36")}>
        <Breadcrumb items={breadcrumb} className="[&_a]:text-primary-100 [&_span]:text-white [&_svg]:text-primary-100" />
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base leading-relaxed text-primary-50 sm:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
