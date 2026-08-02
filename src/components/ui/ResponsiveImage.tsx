import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { cloudinaryImage, responsiveSrcSet } from "@/lib/cloudinary";

type Props = {
  src?: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  /** aspect-ratio class for the container to prevent layout shift */
  ratio?: string;
  loading?: "lazy" | "eager";
  objectPosition?: string;
  sizes?: string;
  onErrorFallback?: string;
};

/**
 * Responsive image with:
 * - Cloudinary auto-optimized srcSet (webp + resized widths)
 * - container-based aspect ratio (no stretching / no layout shift)
 * - graceful offline / broken-image fallback
 */
export function ResponsiveImage({
  src,
  alt = "",
  className,
  imgClassName,
  ratio = "aspect-[4/3]",
  loading = "lazy",
  objectPosition = "center",
  sizes = "100vw",
  onErrorFallback,
}: Props) {
  const [failed, setFailed] = useState(false);

  const source = failed && onErrorFallback ? onErrorFallback : src;

  if (!source) {
    return (
      <div className={cn("relative flex items-center justify-center bg-slate-100 dark:bg-slate-800", ratio, className)} role="img" aria-label={alt}>
        <ImageOff className="h-8 w-8 text-slate-300 dark:text-slate-600" />
      </div>
    );
  }

  const isCloud = source.includes("cloudinary");

  return (
    <div className={cn("relative overflow-hidden", ratio, className)}>
      <img
        src={isCloud ? cloudinaryImage(source, { q: "auto" }) : source}
        srcSet={isCloud ? responsiveSrcSet(source) : undefined}
        sizes={isCloud ? sizes : undefined}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={() => setFailed(true)}
        className={cn("absolute inset-0 h-full w-full object-cover", imgClassName)}
        style={{ objectPosition }}
      />
    </div>
  );
}
