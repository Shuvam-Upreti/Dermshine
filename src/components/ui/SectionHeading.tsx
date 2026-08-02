import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2" | "h3";
};

export function SectionHeading({ eyebrow, title, description, align = "center", className, as = "h2" }: Props) {
  const Tag = as;
  return (
    <div className={cn("max-w-3xl", align === "center" ? "mx-auto text-center" : "text-left", className)}>
      {eyebrow && (
        <Badge tone="teal" className="mb-4">
          {eyebrow}
        </Badge>
      )}
      <Tag className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        {title}
      </Tag>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg dark:text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}

export function SectionShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </section>
  );
}
