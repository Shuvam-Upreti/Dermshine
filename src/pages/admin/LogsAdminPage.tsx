import { useMemo, useState } from "react";
import { Search, Trash2, Eraser, ChevronDown, ChevronUp } from "lucide-react";
import { collection, doc, writeBatch } from "firebase/firestore";
import { useCollection } from "@/hooks/useFirestore";
import { useDebounce } from "@/hooks/useDebounce";
import { firestore, FIREBASE_COLLECTIONS } from "@/config/firebase";
import { logService } from "@/services/site";
import { orderBy, limit } from "@/services/firestore";
import type { AppLog } from "@/types";
import { formatDateTime } from "@/lib/date";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";

const LEVEL_STYLES: Record<AppLog["level"], string> = {
  error: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300",
  warn: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
  info: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300",
};

const LEVEL_DOT: Record<AppLog["level"], string> = {
  error: "bg-red-500",
  warn: "bg-amber-500",
  info: "bg-sky-500",
};

export function LogsAdminPage() {
  const { data: logs, status } = useCollection<AppLog>(
    FIREBASE_COLLECTIONS.logs,
    [orderBy("ts", "desc"), limit(500)],
  );
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 250);
  const [filter, setFilter] = useState<"all" | AppLog["level"]>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<AppLog | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return logs.filter((l) => filter === "all" || l.level === filter).filter(
      (l) => !q || [l.level, l.message, l.route, l.url, JSON.stringify(l.meta ?? {})].join(" ").toLowerCase().includes(q),
    );
  }, [logs, debounced, filter]);

  const counts = useMemo(
    () => ({
      all: logs.length,
      error: logs.filter((l) => l.level === "error").length,
      warn: logs.filter((l) => l.level === "warn").length,
      info: logs.filter((l) => l.level === "info").length,
    }),
    [logs],
  );

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await logService.remove(deleteTarget.id);
      toast("Log entry deleted", "success");
    } catch (err) {
      toast("Failed to delete", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const clearAll = async () => {
    if (!logs.length || !firestore) return;
    setDeleting(true);
    try {
      const col = collection(firestore, FIREBASE_COLLECTIONS.logs);
      for (let i = 0; i < logs.length; i += 400) {
        const batch = writeBatch(firestore);
        logs.slice(i, i + 400).forEach((l) => batch.delete(doc(col, l.id)));
        await batch.commit();
      }
      toast("All logs cleared", "success");
    } catch (err) {
      toast("Failed to clear logs", "error");
    } finally {
      setDeleting(false);
      setClearOpen(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Logs"
        description="Errors, warnings and info captured from the app — check here first when something breaks."
        actions={
          logs.length > 0 && (
            <button
              onClick={() => setClearOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-400 hover:text-red-600 dark:border-slate-700 dark:text-slate-300"
            >
              <Eraser className="h-4 w-4" /> Clear all
            </button>
          )
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search logs…"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm shadow-soft outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", "error", "warn", "info"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-semibold capitalize transition",
                filter === s
                  ? "bg-primary-600 text-white shadow-glow"
                  : "bg-white text-slate-600 shadow-soft hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              {s === "all" ? `All (${counts.all})` : `${s} (${counts[s]})`}
            </button>
          ))}
        </div>
      </div>

      {status === "loading" ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No logs" description={logs.length ? "No entries match the current filter." : "Errors and warnings will appear here automatically once the app starts logging."} />
      ) : (
        <div className="space-y-3">
          {filtered.map((log) => (
            <div key={log.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft transition hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-3 p-5">
                <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", LEVEL_DOT[log.level])} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase", LEVEL_STYLES[log.level])}>{log.level}</span>
                    <span className="text-xs text-slate-400">{formatDateTime(log.ts)}</span>
                  </div>
                  <p className="mt-1.5 font-mono text-sm font-medium text-slate-900 dark:text-white">{log.message}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    {log.route && <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-mono dark:bg-slate-800">route: {log.route}</span>}
                    {log.userAgent && <span className="truncate">{log.userAgent.split(" ").slice(0, 6).join(" ")}</span>}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {(log.stack || log.meta || log.url) && (
                    <button
                      onClick={() => toggle(log.id)}
                      className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      aria-label={expanded.has(log.id) ? "Collapse details" : "Expand details"}
                    >
                      {expanded.has(log.id) ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  )}
                  <button
                    onClick={() => setDeleteTarget(log)}
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {expanded.has(log.id) && (
                <div className="space-y-3 border-t border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/40">
                  {log.url && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">URL</p>
                      <p className="mt-0.5 break-all font-mono text-xs text-slate-600 dark:text-slate-300">{log.url}</p>
                    </div>
                  )}
                  {log.stack && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Stack trace</p>
                      <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-200">{log.stack}</pre>
                    </div>
                  )}
                  {log.meta && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Extra details</p>
                      <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-100 p-3 font-mono text-xs leading-relaxed text-slate-600 dark:bg-slate-800 dark:text-slate-300">{JSON.stringify(log.meta, null, 2)}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        message="Delete this log entry?"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={clearOpen}
        message={`Delete all ${logs.length} log entries? This cannot be undone.`}
        loading={deleting}
        onConfirm={() => void clearAll()}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  );
}
