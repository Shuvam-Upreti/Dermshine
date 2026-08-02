import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const baseField = cn(
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-soft transition",
  "placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-500/10",
  "dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500",
  "dark:focus:border-primary-500 dark:focus:ring-primary-500/15",
);

type ErrorTextProps = { error?: string };

function ErrorText({ error }: ErrorTextProps) {
  if (!error) return null;
  return <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>;
}

export interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({ label, hint, error, required, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
      <ErrorText error={error} />
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { error?: boolean }>(
  function Input({ className, error, ...props }, ref) {
    return <input ref={ref} className={cn(baseField, error && "border-red-400 focus:ring-red-500/10", className)} {...props} />;
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }>(
  function Textarea({ className, error, ...props }, ref) {
    return <textarea ref={ref} className={cn(baseField, "min-h-28 resize-y", error && "border-red-400", className)} {...props} />;
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }>(
  function Select({ className, error, children, ...props }, ref) {
    return (
      <select ref={ref} className={cn(baseField, "cursor-pointer", error && "border-red-400", className)} {...props}>
        {children}
      </select>
    );
  },
);

export function Checkbox({ label, checked, onChange, ...props }: { label?: string; checked?: boolean; onChange?: (v: boolean) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "type">) {
  const id = useId();
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer select-none items-center gap-2.5">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        className="h-4.5 w-4.5 h-[18px] w-[18px] rounded-md border-slate-300 text-primary-600 accent-primary-600 focus:ring-primary-500"
        {...props}
      />
      {label && <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>}
    </label>
  );
}
