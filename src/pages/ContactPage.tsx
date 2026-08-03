import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  MapPin, Phone, Mail, Clock, Send, Facebook, Twitter, Instagram, Linkedin, Youtube, MessageCircle, Loader2, CheckCircle2,
} from "lucide-react";
import { inquirySchema } from "@/lib/validation";
import { inquiryService } from "@/services/site";
import { useDocument } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import type { ContactInfo } from "@/types";
import { PageHero } from "@/components/shared/PageHero";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { useSeo } from "@/hooks/useSeo";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/context/ToastContext";
import { logError } from "@/lib/logger";
import { useState } from "react";
import { cn } from "@/lib/cn";

type InquiryForm = z.infer<typeof inquirySchema>;

const SOCIAL_ICONS: Record<string, typeof Facebook> = {
  facebook: Facebook,
  twitter: Twitter,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
  whatsapp: MessageCircle,
};

export function ContactPage() {
  const { data: contact } = useDocument<ContactInfo>(FIREBASE_COLLECTIONS.contact, DOC_IDS.contact);
  const { settings, brandName, pageBanners } = useSettings();
  const { toast } = useToast();
  const [sent, setSent] = useState(false);

  const info = contact;

  useSeo({
    title: `Contact Us | ${brandName}`,
    description: "Get in touch with our team for product inquiries, distribution partnerships and support.",
    canonicalPath: "/contact",
    type: "website",
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryForm>({ resolver: zodResolver(inquirySchema) });

  const onSubmit = async (data: InquiryForm) => {
    try {
      await inquiryService.create({ ...data, status: "new", createdAt: Date.now() });
      setSent(true);
      reset();
      window.setTimeout(() => setSent(false), 6000);
      toast("Message sent! Our team will get back to you within 48 hours.", "success");
    } catch (err) {
      logError("Failed to submit contact form", err);
      toast("Could not send your message. Please try again.", "error");
    }
  };

  const phones = info?.phones?.length ? info.phones : (settings?.contact?.phone ? [settings.contact.phone] : ["+977 1 401 2345"]);
  const emails = info?.emails?.length ? info.emails : (settings?.contact?.email ? [settings.contact.email] : ["info@dermshine.com.np"]);
  const address = info?.address || settings?.contact?.address || "Kathmandu, Nepal";
  const mapEmbed = info?.mapEmbed || settings?.contact?.mapEmbed || "";
  const hours = info?.officeHours?.length ? info.officeHours : (settings?.contact?.officeHours?.length ? settings.contact.officeHours : [{ days: "Sun – Fri", time: "9:00 AM – 6:00 PM" }]);
  const socials = info?.socials?.length ? info.socials : (settings?.contact?.socials ?? []);
  const heading = info?.heading || "Let's talk";
  const subheading = info?.subheading || "Have a question, a partnership idea or need support? We're here to help.";

  return (
    <>
      <PageHero
        title={heading}
        subtitle={subheading}
        breadcrumb={[{ label: "Contact" }]}
        media={pageBanners["contact"]}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
            {/* Info */}
            <div className="space-y-5 lg:col-span-2">
              {[
                { icon: MapPin, title: "Address", lines: [address], href: undefined as string | undefined },
                { icon: Phone, title: "Phone", lines: phones, href: `tel:${phones[0]}` },
                { icon: Mail, title: "Email", lines: emails, href: `mailto:${emails[0]}` },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-teal-50 text-primary-600 ring-1 ring-primary-100 dark:from-primary-500/10 dark:to-teal-500/10 dark:ring-primary-500/20 dark:text-primary-300">
                    <item.icon className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.title}</h3>
                    {item.lines.map((line) =>
                      item.href ? (
                        <a key={line} href={item.href} className="mt-1 block text-sm font-semibold text-slate-800 transition hover:text-primary-600 dark:text-slate-100">
                          {line}
                        </a>
                      ) : (
                        <p key={line} className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{line}</p>
                      ),
                    )}
                  </div>
                </div>
              ))}

              {/* Hours */}
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-teal-50 text-primary-600 ring-1 ring-primary-100 dark:from-primary-500/10 dark:to-teal-500/10 dark:ring-primary-500/20 dark:text-primary-300">
                    <Clock className="h-6 w-6" />
                  </span>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Office hours</h3>
                </div>
                <ul className="mt-4 space-y-2">
                  {hours.map((h, i) => (
                    <li key={i} className="flex items-center justify-between border-b border-dashed border-slate-100 pb-2 text-sm dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">{h.days}</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {socials.length > 0 && (
                <div className="flex items-center gap-3">
                  {socials.map((s, i) => {
                    const Icon = SOCIAL_ICONS[s.icon ?? ""] ?? Facebook;
                    return (
                      <a
                        key={i}
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={s.label || s.icon}
                        className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-100 bg-white text-slate-500 shadow-soft transition hover:-translate-y-0.5 hover:border-primary-200 hover:text-primary-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                      >
                        <Icon className="h-5 w-5" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Form */}
            <div className="lg:col-span-3">
              <div className="rounded-[2rem] border border-slate-100 bg-white p-7 shadow-card sm:p-10 dark:border-slate-800 dark:bg-slate-900">
                {sent ? (
                  <div className="flex flex-col items-center py-14 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint-100 text-mint-700 dark:bg-mint-500/15 dark:text-mint-300">
                      <CheckCircle2 className="h-8 w-8" />
                    </span>
                    <h3 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">Thank you!</h3>
                    <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                      Your message has been received. Our team will respond within 48 hours.
                    </p>
                  </div>
                ) : (
                  <>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Send us an inquiry</h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Fill in the form and we'll get back to you shortly.</p>
                    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-5 sm:grid-cols-2">
                      <Field label="Full name" required error={errors.name?.message}>
                        <Input placeholder="Dr. A. Sharma" {...register("name")} error={!!errors.name} />
                      </Field>
                      <Field label="Email" required error={errors.email?.message}>
                        <Input type="email" placeholder="you@company.com" {...register("email")} error={!!errors.email} />
                      </Field>
                      <Field label="Phone" error={errors.phone?.message}>
                        <Input placeholder="+91 98765 43210" {...register("phone")} error={!!errors.phone} />
                      </Field>
                      <Field label="Subject" required error={errors.subject?.message}>
                        <Input placeholder="Product inquiry / Partnership" {...register("subject")} error={!!errors.subject} />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Message" required error={errors.message?.message}>
                          <Textarea placeholder="Tell us how we can help…" rows={6} {...register("message")} error={!!errors.message} />
                        </Field>
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className={cn(
                            "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60 sm:w-auto sm:px-8",
                          )}
                        >
                          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                          Send message
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Map */}
          {mapEmbed ? (
            <div className="mt-12 h-[420px] w-full overflow-hidden rounded-[2rem] border border-slate-100 shadow-soft dark:border-slate-800 [&_iframe]:h-full [&_iframe]:w-full [&_iframe]:border-0">
              <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: mapEmbed }} />
            </div>
          ) : (
            <div className="mt-12 flex h-64 items-center justify-center rounded-[2rem] border border-dashed border-slate-200 text-sm text-slate-400 dark:border-slate-700">
              Google Map will appear here once configured in the admin dashboard.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
