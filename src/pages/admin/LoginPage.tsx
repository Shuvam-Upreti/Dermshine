import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, Mail, Loader2, ArrowLeft, ShieldCheck } from "lucide-react";
import { loginSchema } from "@/lib/validation";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useSeo } from "@/hooks/useSeo";
import { Field, Input } from "@/components/ui/Field";
import { isConfigured } from "@/config/env";

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const { brandName } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  useSeo({ title: `Admin Login | ${brandName}` });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    setServerError(null);
    try {
      await login(data.email, data.password);
      const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
      navigate(from || "/admin", { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? "Invalid email or password." : "Login failed. Please try again.");
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-teal-700 px-4">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-mint-400/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="rounded-[2rem] border border-white/20 bg-white/95 p-8 shadow-lift backdrop-blur sm:p-10 dark:bg-slate-900/95">
          <div className="text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-teal-600 text-white shadow-glow">
              <ShieldCheck className="h-7 w-7" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Sign in to manage {brandName} content</p>
          </div>

          {!isConfigured && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              Firebase is not configured yet. Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env.local</code> and add your credentials.
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {serverError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                {serverError}
              </div>
            )}
            <Field label="Email" required error={errors.email?.message}>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input type="email" placeholder="admin@example.com" className="pl-10" {...register("email")} error={!!errors.email} />
              </div>
            </Field>
            <Field label="Password" required error={errors.password?.message}>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input type="password" placeholder="••••••••" className="pl-10" {...register("password")} error={!!errors.password} />
              </div>
            </Field>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-teal-600 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Only authorized administrators can access this area. No public registration.
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
