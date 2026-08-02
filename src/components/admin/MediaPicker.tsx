import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { useCollection } from "@/hooks/useFirestore";
import { FIREBASE_COLLECTIONS } from "@/config/firebase";
import type { MediaAsset } from "@/types";
import { cn } from "@/lib/cn";
import { FileText, Film } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  type?: "image" | "video" | "pdf";
};

/** Reuse an already-uploaded asset from the media library. */
export function MediaPicker({ open, onClose, onSelect, type = "image" }: Props) {
  const { data: assets } = useCollection<MediaAsset>(FIREBASE_COLLECTIONS.media);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = assets
    .filter((a) => a.type === type)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <Modal open={open} onClose={onClose} title="Choose from media library" size="lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!selectedId}
            onClick={() => {
              const asset = filtered.find((a) => a.id === selectedId);
              if (asset) onSelect(asset);
              onClose();
            }}
          >
            Use this asset
          </Button>
        </div>
      }
    >
      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-400">No {type}s in the library yet. Upload one first.</p>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {filtered.map((a) => (
            <button
              key={a.id}
              onClick={() => setSelectedId(a.id)}
              className={cn(
                "group relative overflow-hidden rounded-xl border-2 transition",
                selectedId === a.id ? "border-primary-500" : "border-transparent hover:border-slate-200 dark:hover:border-slate-700",
              )}
            >
              {a.type === "image" ? (
                <ResponsiveImage src={a.url} alt={a.fileName} ratio="aspect-square" sizes="128px" />
              ) : a.type === "video" ? (
                <div className="relative flex aspect-square items-center justify-center bg-slate-800">
                  <video src={a.url} muted className="absolute inset-0 h-full w-full object-cover" />
                  <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700">
                    <Film className="h-4 w-4" />
                  </span>
                </div>
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center gap-1 bg-slate-100 text-slate-400 dark:bg-slate-800">
                  <FileText className="h-6 w-6" />
                  <span className="px-2 text-[10px]">{a.fileName.slice(0, 18)}</span>
                </div>
              )}
              {selectedId === a.id && (
                <span className="absolute inset-0 ring-2 ring-inset ring-primary-500" />
              )}
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
