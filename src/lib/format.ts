/** Slugify any string into a URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Truncate a string to `max` characters, keeping whole words. */
export function truncate(text: string, max = 120): string {
  if (!text || text.length <= max) return text ?? "";
  return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

export function stripHtml(html: string): string {
  return (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/** Format an amount with a currency symbol, e.g. "Rs. 1,250". Returns null when no amount is set. */
export function formatPrice(amount: number | null | undefined, symbol: string): string | null {
  if (amount == null || Number.isNaN(Number(amount))) return null;
  return `${symbol}${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Number(amount))}`;
}
