import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { useMemo } from "react";

export type Crumb = { label: string; to?: string };

function normalize(label: string): string {
  return label.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Simple client-side breadcrumb built from the current pathname. */
export function Breadcrumb({ items, className }: { items?: Crumb[]; className?: string }) {
  const crumbs = useMemo<Crumb[]>(() => {
    if (items) return items;
    const parts = window.location.pathname.split("/").filter(Boolean);
    const list: Crumb[] = [];
    let acc = "";
    parts.forEach((p, i) => {
      acc += `/${p}`;
      list.push({ label: normalize(p), to: i === parts.length - 1 ? undefined : acc });
    });
    return list;
  }, [items, window.location.pathname]);

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        <li>
          <Link to="/" className="inline-flex items-center gap-1 text-slate-400 transition hover:text-primary-600">
            <Home className="h-3.5 w-3.5" />
            Home
          </Link>
        </li>
        {crumbs.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
            {c.to ? (
              <Link to={c.to} className="text-slate-500 transition hover:text-primary-600 dark:text-slate-400">
                {c.label}
              </Link>
            ) : (
              <span className="font-semibold text-primary-700 dark:text-primary-300">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
