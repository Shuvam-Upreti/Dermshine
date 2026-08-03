import { useState, type DragEvent } from "react";
import { UploadCloud, Trash2, Image as ImageIcon, Film, FileText, Link2, Loader2 } from "lucide-react";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import { mediaService } from "@/services/site";
import { uploadToCloudinary, cloudinaryReady } from "@/lib/cloudinary";
import type { MediaAsset } from "@/types";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";
import { logError } from "@/lib/logger";

export function MediaAdminPage() {
  const { data: assets } = useCollection<MediaAsset>(FIREBASE_COLLECTIONS.media);
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [typeFilter, setTypeFilter] = useState<"all" | MediaAsset["type"]>("all");
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const sorted = [...assets].sort((a, b) => b.createdAt - a.createdAt);
  const filtered = sorted.filter((a) => typeFilter === "all" || a.type === typeFilter);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    if (!cloudinaryReady) {
      toast("Cloudinary not configured. Add VITE_CLOUDINARY_* env vars.", "error");
      return;
    }
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const isImage = file.type.startsWith("image/");
        const result = await uploadToCloudinary(file, { folder: "pharma_media", compress: isImage });
        await mediaService.create({
          type: result.resourceType === "video" ? "video" : result.resourceType === "raw" ? "pdf" : "image",
          url: result.secureUrl,
          publicId: result.publicId,
          fileName: file.name,
          size: result.bytes,
          width: result.width,
          height: result.height,
          mimeType: file.type,
          tags: ["pharma_media"],
          createdAt: Date.now(),
        });
      }
      toast(`${files.length} file${files.length > 1 ? "s" : ""} uploaded`, "success");
    } catch (err) {
      logError("Media upload failed", err);
      toast("One or more uploads failed", "error");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void uploadFiles(e.dataTransfer.files);
  };

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopied(asset.id);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      toast("Could not copy", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await mediaService.remove(deleteTarget.id);
      toast("Asset removed from library", "success");
    } catch (err) {
      logError("Failed to delete media asset", err);
      toast("Failed to delete", "error");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Media library"
        description="Every image, video and PDF uploaded to the site. Reuse them anywhere with the media picker."
      />

      {/* Upload dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => document.getElementById("media-file-input")?.click()}
        className={cn(
          "mb-8 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-12 text-center transition",
          dragging
            ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10"
            : "border-slate-200 bg-white hover:border-primary-300 hover:bg-primary-50/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-primary-500/40",
        )}
      >
        {uploading ? (
          <Loader2 className="h-10 w-10 animate-spin text-primary-500" />
        ) : (
          <UploadCloud className="h-10 w-10 text-slate-300 dark:text-slate-500" />
        )}
        <div>
          <p className="font-display text-base font-bold text-slate-700 dark:text-slate-200">
            {uploading ? "Uploading to Cloudinary…" : "Drag & drop images, videos or PDFs here"}
          </p>
          <p className="mt-1 text-sm text-slate-400">Or click to browse · images are compressed automatically</p>
        </div>
        <input
          id="media-file-input"
          type="file"
          multiple
          accept="image/*,video/*,application/pdf,.pdf"
          className="hidden"
          onChange={(e) => { void uploadFiles(e.target.files); e.target.value = ""; }}
        />
      </div>

      {/* Filter */}
      <div className="mb-6 flex gap-2">
        {(["all", "image", "video", "pdf"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-semibold capitalize transition",
              typeFilter === t ? "bg-primary-600 text-white shadow-glow" : "bg-white text-slate-600 shadow-soft hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
            )}
          >
            {t === "all" ? "All" : `${t}s`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 p-14 text-center text-sm text-slate-400 dark:border-slate-700">
          No {typeFilter === "all" ? "" : typeFilter} assets yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((a) => (
            <div key={a.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="relative">
                {a.type === "image" ? (
                  <ResponsiveImage src={a.url} alt={a.fileName} ratio="aspect-square" sizes="(min-width: 1280px) 20vw, 33vw" />
                ) : a.type === "video" ? (
                  <div className="relative flex aspect-square items-center justify-center bg-slate-800">
                    <video src={a.url} muted className="absolute inset-0 h-full w-full object-cover" />
                    <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-700"><Film className="h-4 w-4" /></span>
                  </div>
                ) : (
                  <div className="flex aspect-square flex-col items-center justify-center gap-1 bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <FileText className="h-7 w-7" />
                    <span className="px-3 text-center text-[10px]">{a.fileName}</span>
                  </div>
                )}
                <div className="absolute right-2 top-2">
                  <button
                    onClick={() => setDeleteTarget(a)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 opacity-0 shadow transition group-hover:opacity-100 hover:text-red-500 dark:bg-slate-900/90"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5">
                <span className="min-w-0 flex-1 truncate text-xs text-slate-500 dark:text-slate-400" title={a.fileName}>{a.fileName}</span>
                <button
                  onClick={() => void copyUrl(a)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800"
                  aria-label="Copy URL"
                  title={copied === a.id ? "Copied!" : "Copy URL"}
                >
                  {copied === a.id ? <ImageIcon className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Remove "${deleteTarget?.fileName}" from the media library?`}
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
