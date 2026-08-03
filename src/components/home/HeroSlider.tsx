import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Play, ArrowRight, Pause } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { HeroSlide } from "@/types";
import { cloudinaryImage } from "@/lib/cloudinary";
import { cn } from "@/lib/cn";
import { useSettings } from "@/context/SettingsContext";

function FallbackHero() {
  const { brandName, tagline, sections, pageBanners } = useSettings();
  const copy = sections["home.hero"];
  const banner = pageBanners["home"];
  const hasMedia = Boolean(banner?.video?.url || banner?.image?.url);
  return (
    <section className="relative h-[86vh] min-h-[540px] w-full overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-teal-600">
      {banner?.video?.url ? (
        <video src={banner.video.url} poster={banner.image?.url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
      ) : banner?.image?.url ? (
        <img src={banner.image.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      {hasMedia && <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-900/40" />}
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-[28rem] w-[28rem] rounded-full bg-mint-400/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_120%,rgba(255,255,255,0.16),transparent)]" />
      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 pt-28 sm:px-6 lg:px-8 lg:pt-36">
        <div className="max-w-2xl">
          {copy.eyebrow && (
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
              {copy.eyebrow}
            </span>
          )}
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-teal-300">{tagline}</p>
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            {copy.title}
          </h1>
          {copy.description && (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {copy.description}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-400 to-mint-400 px-7 py-3.5 font-semibold text-slate-900 shadow-glow transition hover:brightness-110"
            >
              Explore products <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              About us
            </Link>
          </div>
          <p className="mt-6 text-xs uppercase tracking-wider text-primary-100/70">{brandName}</p>
        </div>
      </div>
    </section>
  );
}

export function HeroSlider() {
  const { data: slides } = useCollection<HeroSlide>(FIREBASE_COLLECTIONS.heroSlides);
  const active = slides.filter((s) => s.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  const count = active.length;

  const goTo = useCallback((i: number) => {
    setIndex(((i % count) + count) % count);
  }, [count]);

  const next = useCallback(() => goTo(index + 1), [index, goTo]);
  const prev = useCallback(() => goTo(index - 1), [index, goTo]);

  // Auto-advance
  useEffect(() => {
    if (count <= 1 || paused) return;
    timerRef.current = window.setInterval(next, 7000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [next, count, paused]);

  if (count === 0) return <FallbackHero />;
  const slide = active[index];

  const hasVideo = Boolean(slide.video?.url);

  return (
    <section className="relative h-[86vh] min-h-[540px] w-full overflow-hidden bg-slate-900">
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          className="absolute inset-0"
        >
          {/* Responsive media: mobile image for small screens, desktop otherwise */}
          <picture>
            {slide.mobileImage?.url && <source media="(max-width: 767px)" srcSet={cloudinaryImage(slide.mobileImage.url, { w: 900 })} />}
            {slide.image?.url && <source media="(min-width: 768px)" srcSet={cloudinaryImage(slide.image.url, { w: 1920 })} />}
            {slide.image?.url && <img src={cloudinaryImage(slide.image.url, { w: 1920 })} alt={slide.heading} className="absolute inset-0 h-full w-full object-cover object-center" />}
          </picture>

          {hasVideo && (
            <video
              className="absolute inset-0 hidden h-full w-full object-cover md:block"
              src={slide.video?.url}
              poster={slide.image?.url}
              autoPlay
              muted
              loop
              playsInline
            />
          )}

          <div
            className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent"
            style={{ opacity: (slide.overlayOpacity ?? 45) / 100 }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 pt-28 sm:px-6 lg:px-8 lg:pt-36">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              {slide.badge && (
                <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
                  {slide.badge}
                </span>
              )}
              {slide.subheading && (
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-teal-300">{slide.subheading}</p>
              )}
              <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                {slide.heading}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">{slide.description}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {slide.ctaText && (
                  <Link
                    to={slide.ctaLink || "/contact"}
                    className="group inline-flex h-13 items-center gap-2 rounded-2xl bg-gradient-to-r from-primary-500 to-teal-500 px-7 py-3.5 font-semibold text-white shadow-glow transition hover:brightness-110"
                  >
                    {slide.ctaText}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
                {slide.ctaSecondaryText && (
                  <Link
                    to={slide.ctaSecondaryLink || "/products"}
                    className="inline-flex h-13 items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white/20"
                  >
                    {slide.ctaSecondaryText}
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      {count > 1 && (
        <>
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            className="absolute bottom-6 right-24 z-10 hidden h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20 md:flex"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute bottom-6 right-16 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute bottom-6 right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
            {active.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  i === index ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70",
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
