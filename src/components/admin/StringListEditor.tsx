import { useState } from "react";
import { Plus, X, GripVertical } from "lucide-react";
import { Input } from "@/components/ui/Field";

/** Editable list of strings with add / remove / inline editing. */
export function StringListEditor({
  items,
  onChange,
  placeholder = "Add an item…",
  addLabel = "Add",
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  addLabel?: string;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    onChange([...items, value]);
    setDraft("");
  };

  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));
  const update = (index: number, value: string) => onChange(items.map((item, i) => (i === index ? value : item)));

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
          <Input value={item} onChange={(e) => update(i, e.target.value)} className="flex-1" />
          <button type="button" onClick={() => remove(i)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Remove">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <div className="w-4 shrink-0" />
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className="flex-1"
        />
        <button type="button" onClick={add} className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-primary-100 hover:text-primary-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">
          <Plus className="h-4 w-4" /> {addLabel}
        </button>
      </div>
    </div>
  );
}
