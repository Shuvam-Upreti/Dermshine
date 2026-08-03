import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { newsletterSchema } from "@/lib/validation";
import { subscriberService } from "@/services/site";
import { useToast } from "@/context/ToastContext";
import { useSettings } from "@/context/SettingsContext";
import { logError } from "@/lib/logger";

type NewsletterForm = z.infer<typeof newsletterSchema>;

export function NewsletterSection() {
  const { toast } = useToast();
  const { sections } = useSettings();
  const copy = sections["home.newsletter"];
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterForm>({ resolver: zodResolver(newsletterSchema) });

  const onSubmit = async (data: NewsletterForm) => {
    try {
      await subscriberService.create({ email: data.email, subscribedAt: Date.now(), active: true });
      setDone(true);
      reset();
      window.setTimeout(() => setDone(false), 4000);
      toast("Subscribed! You'll hear from us soon.", "success");
    } catch (err) {
      logError("Failed to subscribe to newsletter", err);
      toast("Could not subscribe right now. Please try again.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-r from-primary-50 via-teal-50 to-mint-50 p-8 text-center shadow-soft sm:p-12 dark:border-slate-800 dark:from-primary-500/10 dark:via-teal-500/10 dark:to-mint-500/10">
        <div className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-primary-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-mint-300/40 blur-3xl" />
        <div className="relative">
          <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{copy.title}</h3>
          {copy.description && (
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {copy.description}
            </p>
          )}
          {done ? (
            <div className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 rounded-2xl bg-mint-100 px-6 py-4 text-sm font-semibold text-mint-800 dark:bg-mint-500/15 dark:text-mint-300">
              <CheckCircle2 className="h-5 w-5" /> Thanks for subscribing!
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="email"
                placeholder="Enter your email address"
                {...register("email")}
                className="h-12 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-soft outline-none transition placeholder:text-slate-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 px-6 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Subscribe
              </button>
            </form>
          )}
          {errors.email && <p className="mt-2 text-xs font-medium text-red-500">{errors.email.message}</p>}
        </div>
      </div>
    </div>
  );
}
