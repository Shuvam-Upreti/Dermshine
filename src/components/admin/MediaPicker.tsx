import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Film, FileText, Search } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { MediaAsset } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  /** Restrict the picker to a media type. "any" shows everything. */
  accept?: "image" | "video" | "pdf" | "any";
};

/**
 * Browse the media library and reuse an existing asset — no re-upload,
 * so the same file keeps its single copy in storage.
 */
export function MediaPicker({ open, onClose, onSelect, accept = "any" }: Props) {
  const { data: assets, status } = useCollection<MediaAsset>(FIREBASE_COLLECTIONS.media);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | MediaAsset["type"]>("all");

  const types: ("all" | MediaAsset["type"])[] =
    accept === "image" || accept === "video" || accept === "pdf"
      ? ["all", accept]
      : ["all", "image", "video", "pdf"];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...assets]
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter((a) => (accept === "any" ? true : a.type === accept))
      .filter((a) => typeFilter === "all" || a.type === typeFilter)
      .filter((a) => !q || a.fileName.toLowerCase().includes(q) || a.url.toLowerCase().includes(q));
  }, [assets, accept, query, typeFilter]);

  return (
    <Modal open={open} onClose={onClose} title="Media library" size="xl">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assets…"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
        <div className="flex gap-2">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition",
                typeFilter === t ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300",
              )}
            >
              {t === "all" ? "All" : `${t}s`}
            </button>
          ))}
        </div>
      </div>

      {status === "loading" ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="aspect-square w-full rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 py-14 text-center text-sm text-slate-400 dark:border-slate-700">
          <p>No matching assets in the media library.</p>
          <Link to="/admin/media" className="font-semibold text-primary-600 hover:text-primary-500" onClick={onClose}>
            Upload files in the Media library →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {filtered.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onSelect(a)}
              title={a.fileName}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-soft transition hover:-translate-y-0.5 hover:border-primary-400 hover:shadow-card dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
                {a.type === "image" ? (
                  <ResponsiveImage src={a.url} alt={a.fileName} ratio="aspect-square" sizes="(min-width: 1024px) 20vw, 33vw" />
                ) : a.type === "video" ? (
                  <video src={a.url} muted className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-slate-400">
                    <FileText className="h-6 w-6" />
                  </div>
                )}
                {a.type === "video" && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700"><Film className="h-3.5 w-3.5" /></span>
                  </span>
                )}
                <span className="absolute inset-0 flex items-end bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100">
                  <span className="px-2 pb-1.5 text-[10px] font-semibold text-white">Use this asset</span>
                </span>
              </div>
              <p className="truncate px-2 py-1.5 text-xs text-slate-500 dark:text-slate-400">{a.fileName}</p>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
