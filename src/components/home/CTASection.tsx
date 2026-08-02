import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useSettings } from "@/context/SettingsContext";

export function CTASection() {
  const { settings, brandName } = useSettings();
  const phone = settings?.contact?.phone || "+91 98765 43210";

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary-700 via-primary-600 to-teal-600 px-6 py-16 text-center shadow-lift sm:px-12 lg:py-20">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-mint-400/20 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_110%,rgba(255,255,255,0.18),transparent)]" />

            <div className="relative">
              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
                Let's work together
              </span>
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Partner with {brandName} for quality healthcare products
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-primary-50 sm:text-lg">
                Whether you are a distributor, hospital or retail chain — our team is ready to support you with world-class products and service.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-3.5 font-semibold text-primary-700 shadow-soft transition hover:shadow-card"
                >
                  Start a conversation
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <Phone className="h-4 w-4" /> {phone}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
