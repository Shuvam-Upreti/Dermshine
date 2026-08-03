import { useCallback, useRef, useState, type DragEvent } from "react";
import { UploadCloud, X, Image as ImageIcon, FileText, Film, Loader2, Link2 } from "lucide-react";
import { uploadToCloudinary, cloudinaryReady } from "@/lib/cloudinary";
import { mediaService } from "@/services/site";
import { useToast } from "@/context/ToastContext";
import { logError } from "@/lib/logger";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { cn } from "@/lib/cn";
import type { ImageField, MediaRef, MediaAsset } from "@/types";

type Props = {
  value?: ImageField | MediaRef | null;
  onChange: (value: ImageField) => void;
  label?: string;
  folder?: string;
  accept?: "image" | "video" | "pdf" | "any";
  ratio?: string;
  aspect?: "image" | "video" | "doc";
};

const ACCEPT_TYPES: Record<NonNullable<Props["accept"]>, string> = {
  image: "image/*",
  video: "video/*",
  pdf: "application/pdf,.pdf",
  any: "image/*,video/*,application/pdf,.pdf",
};

/**
 * Drag & drop uploader that pushes media to Cloudinary (free) and records
 * the asset in Firestore so it can be reused in the media library.
 *
 * You can also reuse existing media instead of uploading again:
 *  - "Paste URL" — paste any copied media URL (no new storage used), or
 *  - "Media library" — pick an asset that is already uploaded.
 */
export function ImageUploader({ value, onChange, label, folder = "pharma_media", accept = "image", ratio, aspect }: Props) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!cloudinaryReady) {
        toast("Cloudinary is not configured. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.", "error");
        return;
      }
      setUploading(true);
      try {
        const result = await uploadToCloudinary(file, { folder, compress: accept === "image" });
        const imageField: ImageField = { url: result.secureUrl, publicId: result.publicId, alt: label ?? "" };
        onChange(imageField);
        await mediaService.create({
          type: result.resourceType === "video" ? "video" : result.resourceType === "raw" ? "pdf" : "image",
          url: result.secureUrl,
          publicId: result.publicId,
          fileName: file.name,
          size: result.bytes,
          width: result.width,
          height: result.height,
          mimeType: file.type,
          tags: [folder],
          createdAt: Date.now(),
        }).catch(() => undefined);
        toast("Uploaded successfully", "success");
      } catch (err) {
        logError("Image upload failed", err);
        toast(err instanceof Error ? err.message : "Upload failed", "error");
      } finally {
        setUploading(false);
      }
    },
    [onChange, folder, accept, label, toast],
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const applyUrl = () => {
    const url = urlInput.trim();
    if (!url) {
      toast("Paste a media URL first", "error");
      return;
    }
    if (!/^(https?:\/\/|\/|data:)/i.test(url)) {
      toast("That doesn't look like a valid URL", "error");
      return;
    }
    onChange({ url, alt: label ?? "" });
    setShowUrl(false);
    setUrlInput("");
    toast("Media linked — nothing new uploaded", "success");
  };

  const handlePick = (asset: MediaAsset) => {
    onChange({ url: asset.url, publicId: asset.publicId, alt: label ?? "" });
    setPickerOpen(false);
    toast("Asset reused from the media library", "success");
  };

  const Icon = aspect === "video" ? Film : aspect === "doc" ? FileText : ImageIcon;

  return (
    <div>
      {label && <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</p>}
      {value?.url ? (
        <div className="relative">
          {aspect === "video" ? (
            <video src={value.url} className={cn("w-full rounded-2xl border border-slate-200 bg-slate-50 object-cover dark:border-slate-700", ratio ?? "aspect-video")} muted />
          ) : aspect === "doc" ? (
            <div className={cn("flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700", ratio ?? "aspect-video")}>
              <a href={value.url} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-500">
                <FileText className="h-10 w-10" /> Open document
              </a>
            </div>
          ) : (
            <ResponsiveImage src={value.url} alt={label} ratio={ratio ?? "aspect-video"} className="rounded-2xl" sizes="(min-width: 768px) 33vw, 100vw" />
          )}
          <div className="absolute right-3 top-3 flex gap-2">
            <button
              onClick={() => inputRef.current?.click()}
              className="rounded-full bg-white/90 p-2 text-slate-600 shadow transition hover:text-primary-600 dark:bg-slate-900/90"
              aria-label="Replace"
            >
              <UploadCloud className="h-4 w-4" />
            </button>
            <button
              onClick={() => onChange({ url: "" })}
              className="rounded-full bg-white/90 p-2 text-slate-600 shadow transition hover:text-red-500 dark:bg-slate-900/90"
              aria-label="Remove"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition",
            ratio ?? "aspect-video",
            dragging
              ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10"
              : "border-slate-200 bg-slate-50 hover:border-primary-300 hover:bg-primary-50/50 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-primary-500/50",
          )}
        >
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          ) : (
            <Icon className="h-8 w-8 text-slate-300 dark:text-slate-500" />
          )}
          <div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {uploading ? "Uploading & optimizing…" : "Drag & drop or click to upload"}
            </p>
            <p className="mt-1 text-xs text-slate-400">Images are compressed · stored on Cloudinary CDN</p>
          </div>
        </div>
      )}

      {/* Reuse actions — paste an existing URL or pick from the media library */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowUrl((s) => !s)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
            showUrl
              ? "border-primary-300 bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300"
              : "border-slate-200 text-slate-500 hover:border-primary-300 hover:text-primary-600 dark:border-slate-700 dark:text-slate-400",
          )}
        >
          <Link2 className="h-3.5 w-3.5" /> {showUrl ? "Hide URL" : "Paste URL"}
        </button>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:border-primary-300 hover:text-primary-600 dark:border-slate-700 dark:text-slate-400"
        >
          <ImageIcon className="h-3.5 w-3.5" /> Media library
        </button>
        <span className="text-[11px] text-slate-400">Reuse existing media — no extra storage</span>
      </div>

      {showUrl && (
        <div className="mt-2 flex gap-2">
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyUrl(); } }}
            placeholder="Paste the copied media URL here…"
            autoFocus
            className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={applyUrl}
            className="rounded-xl bg-primary-600 px-4 text-sm font-semibold text-white shadow-glow transition hover:bg-primary-500"
          >
            Use
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_TYPES[accept]}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      <MediaPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={handlePick} accept={accept} />
    </div>
  );
}
