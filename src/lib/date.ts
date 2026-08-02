import { useCallback } from "react";

/** Format a Firestore timestamp / epoch millis into a locale date. */
export function formatDate(epoch: number | { seconds: number } | undefined | null, locale = "en-IN"): string {
  if (epoch == null) return "";
  const ms = typeof epoch === "number" ? epoch : epoch.seconds * 1000;
  if (!Number.isFinite(ms) || ms <= 0) return "";
  return new Date(ms).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(epoch: number | { seconds: number } | undefined | null, locale = "en-IN"): string {
  if (epoch == null) return "";
  const ms = typeof epoch === "number" ? epoch : epoch.seconds * 1000;
  if (!Number.isFinite(ms) || ms <= 0) return "";
  return new Date(ms).toLocaleString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "x days ago" style relative dates. */
export function relativeTime(epoch: number | { seconds: number } | undefined | null): string {
  if (epoch == null) return "";
  const ms = typeof epoch === "number" ? epoch : epoch.seconds * 1000;
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(ms);
}

export function isExpired(epoch: number | { seconds: number } | undefined | null): boolean {
  if (epoch == null) return false;
  const ms = typeof epoch === "number" ? epoch : epoch.seconds * 1000;
  return Date.now() > ms;
}

/** Stable hook-friendly version. */
export function useRelativeTime() {
  return useCallback(relativeTime, []);
}
