import { useMemo, useState } from "react";
import { Users, Download, Trash2, Search } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { useDebounce } from "@/hooks/useDebounce";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { subscriberService } from "@/services/site";
import type { NewsletterSubscriber } from "@/types";
import { logError } from "@/lib/logger";
import { formatDate } from "@/lib/date";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";

export function SubscribersAdminPage() {
  const { data: subscribers, status } = useCollection<NewsletterSubscriber>(FIREBASE_COLLECTIONS.newsletterSubscribers);
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 250);
  const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscriber | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return [...subscribers]
      .sort((a, b) => b.subscribedAt - a.subscribedAt)
      .filter((s) => !q || s.email.toLowerCase().includes(q));
  }, [subscribers, debounced]);

  const activeCount = subscribers.filter((s) => s.active !== false).length;

  const exportCsv = () => {
    const rows = filtered.map((s) => [s.email, s.active !== false ? "active" : "unsubscribed", new Date(s.subscribedAt).toISOString()]);
    const csv = ["email,status,subscribedAt", ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await subscriberService.remove(deleteTarget.id);
      toast("Subscriber removed", "success");
    } catch (err) {
      logError("Failed to remove subscriber", err);
      toast("Failed to remove", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Newsletter subscribers"
        description="Emails collected from the newsletter form on the website."
        actions={
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:text-slate-300"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <Users className="h-5 w-5 text-primary-500" />
          <span className="text-sm text-slate-500 dark:text-slate-400">{activeCount} active · {subscribers.length} total</span>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search emails…"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm shadow-soft outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {status === "loading" ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 p-14 text-center text-sm text-slate-400 dark:border-slate-700">
          No subscribers yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Subscribed</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((s) => (
                  <tr key={s.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-100">{s.email}</td>
                    <td className="px-4 py-4">
                      <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", s.active !== false ? "bg-mint-50 text-mint-700 dark:bg-mint-500/10 dark:text-mint-300" : "bg-slate-100 text-slate-400 dark:bg-slate-800")}>
                        {s.active !== false ? "Active" : "Removed"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-500 dark:text-slate-400">{formatDate(s.subscribedAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => setDeleteTarget(s)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Remove "${deleteTarget?.email}" from the subscriber list?`}
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
