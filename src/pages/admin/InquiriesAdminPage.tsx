import { useMemo, useState } from "react";
import { Mail, Trash2, Search } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { useDebounce } from "@/hooks/useDebounce";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { inquiryService } from "@/services/site";
import type { Inquiry } from "@/types";
import { formatDateTime } from "@/lib/date";
import { logError } from "@/lib/logger";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";

export function InquiriesAdminPage() {
  const { data: inquiries, status } = useCollection<Inquiry>(FIREBASE_COLLECTIONS.inquiries);
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 250);
  const [filter, setFilter] = useState<"all" | Inquiry["status"]>("all");
  const [deleteTarget, setDeleteTarget] = useState<Inquiry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return [...inquiries]
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter((i) => filter === "all" || i.status === filter)
      .filter((i) => !q || [i.name, i.email, i.subject, i.message].join(" ").toLowerCase().includes(q));
  }, [inquiries, debounced, filter]);

  const markRead = async (inq: Inquiry) => {
    if (inq.status === "new") {
      await inquiryService.update(inq.id, { status: "read" });
    }
  };

  const markReplied = async (inq: Inquiry) => {
    await inquiryService.update(inq.id, { status: "replied" });
    toast("Marked as replied", "success");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await inquiryService.remove(deleteTarget.id);
      toast("Inquiry deleted", "success");
    } catch (err) {
      logError("Failed to delete inquiry", err);
      toast("Failed to delete", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Inquiries"
        description="Messages from the contact form."
        actions={
          <a href="mailto:?subject=Responding to customer inquiry" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300">
            <Mail className="h-4 w-4" /> Open mail app
          </a>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search inquiries…"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm shadow-soft outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "new", "read", "replied"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-semibold capitalize transition",
                filter === s ? "bg-primary-600 text-white shadow-glow" : "bg-white text-slate-600 shadow-soft hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {status === "loading" ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No inquiries" description="Messages from the contact form will appear here." />
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => (
            <div
              key={inq.id}
              onClick={() => { setActiveId(inq.id); void markRead(inq); }}
              className={cn(
                "cursor-pointer rounded-3xl border border-slate-200 bg-white p-5 shadow-soft transition hover:shadow-card dark:border-slate-800 dark:bg-slate-900",
                activeId === inq.id && "border-primary-300 ring-4 ring-primary-500/10 dark:border-primary-500/40",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{inq.subject}</h3>
                    <span className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                      inq.status === "new" && "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300",
                      inq.status === "read" && "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
                      inq.status === "replied" && "bg-mint-50 text-mint-700 dark:bg-mint-500/10 dark:text-mint-300",
                    )}>
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {inq.name} · <a href={`mailto:${inq.email}`} className="text-primary-600 hover:underline">{inq.email}</a>
                    {inq.phone && <> · {inq.phone}</>} · {formatDateTime(inq.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {inq.status !== "replied" && (
                    <button onClick={(e) => { e.stopPropagation(); void markReplied(inq); }} className="rounded-xl bg-mint-100 px-3 py-2 text-xs font-semibold text-mint-800 transition hover:bg-mint-200 dark:bg-mint-500/15 dark:text-mint-300">
                      Mark replied
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteTarget(inq); }}
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {activeId === inq.id && (
                <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  {inq.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        message="Delete this inquiry?"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
