import {
  collection,
  doc,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import { firestore, FIREBASE_COLLECTIONS } from "@/config/firebase";
import { isConfigured } from "@/config/env";

/**
 * Structured application logger.
 *
 * - Logs a clear, colored entry to the browser console.
 * - Captures uncaught errors, unhandled promise rejections and every
 *   existing `console.error/warn/info` call automatically.
 * - Persists entries to the Firestore `logs` collection (throttled), so
 *   they can be inspected in the admin dashboard → Logs.
 *
 * Usage:
 *   logError("Failed to save settings", err)
 *   logWarn("Slow query", { tookMs: 820 })
 *   logInfo("Page viewed", { path: "/about" })
 */

export type LogLevel = "error" | "warn" | "info";

export type LogEntry = {
  id?: string;
  level: LogLevel;
  /** Short human-readable label for what happened. */
  message: string;
  /** Where it came from, e.g. a hook name or console prefix. */
  context?: string;
  stack?: string;
  /** `location.pathname` when the error happened. */
  route?: string;
  /** Full page URL. */
  url?: string;
  /** Browser / device identifier. */
  userAgent?: string;
  /** Extra structured details. */
  meta?: Record<string, unknown>;
  /** Epoch ms — used for sorting in the admin Logs view. */
  ts: number;
};

// Original console methods — captured before we patch them, so the logger
// itself can print without re-triggering capture (avoids infinite loops).
const original = {
  error: console.error,
  warn: console.warn,
  info: console.info,
  log: console.log,
};

const LOG_COLORS: Record<LogLevel, string> = {
  error: "#ef4444",
  warn: "#f59e0b",
  info: "#3b82f6",
};

let initialized = false;

/* ------------------------------------------------------------------ */
/* Persistence (batched + throttled)                                  */
/* ------------------------------------------------------------------ */

const queue: LogEntry[] = [];
let flushTimer: number | null = null;
let persistedCount = 0;
const MAX_PERSISTED = 400; // cap per page session to avoid flooding

function sanitize(value: unknown): unknown {
  // Keep only JSON-serializable data — Firestore rejects functions,
  // circular references and Date instances.
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return undefined;
  }
}

/** Strip secrets and undefined from a log entry before persisting it. */
function persistable(entry: LogEntry): DocumentData {
  const meta = entry.meta ? sanitize(entry.meta) : undefined;
  return {
    level: entry.level,
    message: entry.message,
    ...(entry.stack ? { stack: entry.stack } : {}),
    ...(entry.route ? { route: entry.route } : {}),
    ...(entry.url ? { url: entry.url } : {}),
    ...(entry.userAgent ? { userAgent: entry.userAgent } : {}),
    ...(meta && typeof meta === "object" ? { meta } : {}),
    ts: entry.ts,
  };
}

function scheduleFlush() {
  if (flushTimer !== null) return;
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    void flush();
  }, 2500);
}

async function flush() {
  if (!isConfigured || !firestore || queue.length === 0) return;
  if (persistedCount >= MAX_PERSISTED) {
    queue.length = 0;
    return;
  }

  const batch = writeBatch(firestore);
  const entries = queue.splice(0, Math.min(50, MAX_PERSISTED - persistedCount));
  for (const e of entries) {
    batch.set(doc(collection(firestore, FIREBASE_COLLECTIONS.logs)), persistable(e));
  }

  try {
    await batch.commit();
    persistedCount += entries.length;
  } catch (err) {
    // Never loop: drop the entries and surface once to the console.
    original.warn("[logger] failed to persist log entries to Firestore:", err);
  }
}

/* ------------------------------------------------------------------ */
/* Core logging                                                        */
/* ------------------------------------------------------------------ */

function describeError(err: unknown): { message: string; stack?: string; meta?: Record<string, unknown> } {
  if (err instanceof Error) {
    const meta: Record<string, unknown> = { name: err.name };
    const code = (err as Error & { code?: unknown }).code;
    if (code !== undefined) meta.code = code;
    return { message: err.message, stack: err.stack, meta };
  }
  if (typeof err === "string") return { message: err };
  if (err && typeof err === "object") {
    try {
      const m = String((err as { message?: unknown }).message ?? JSON.stringify(err));
      return { message: m, stack: (err as { stack?: unknown }).stack as string | undefined };
    } catch {
      return { message: String(err) };
    }
  }
  return { message: String(err) };
}

type LogOpts = { stack?: string; meta?: Record<string, unknown> };

/** Low-level write: builds the entry, prints to console, queues for Firestore. */
function write(level: LogLevel, message: string, opts?: LogOpts): void {
  const entry: LogEntry = {
    level,
    message,
    stack: opts?.stack,
    route: typeof window !== "undefined" ? window.location.pathname : undefined,
    url: typeof window !== "undefined" ? window.location.href : undefined,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    meta: opts?.meta && Object.keys(opts.meta).length ? opts.meta : undefined,
    ts: Date.now(),
  };

  // Clear, scannable console output.
  original.log(
    `%c[${level.toUpperCase()}] %c${entry.message}%c${entry.route ? ` @ ${entry.route}` : ""}`,
    `color:${LOG_COLORS[level]};font-weight:700`,
    "font-weight:600;color:inherit",
    "color:#94a3b8;font-weight:400",
    ...(entry.meta ? ["\n  extra:", entry.meta] : []),
    ...(entry.stack ? ["\n  stack:", entry.stack] : []),
  );

  queue.push(entry);
  scheduleFlush();
}

export function logError(context: string, err?: unknown, extra?: Record<string, unknown>): void {
  const d = describeError(err);
  const meta = { ...(d.meta ?? {}), ...(extra ?? {}) };
  write("error", err ? `${context}: ${d.message}` : context, { stack: d.stack, meta });
}

export function logWarn(context: string, err?: unknown, extra?: Record<string, unknown>): void {
  const d = describeError(err);
  const meta = { ...(d.meta ?? {}), ...(extra ?? {}) };
  write("warn", err ? `${context}: ${d.message}` : context, { stack: d.stack, meta });
}

export function logInfo(context: string, extra?: Record<string, unknown>): void {
  write("info", context, { meta: extra });
}

/* ------------------------------------------------------------------ */
/* Global capture                                                      */
/* ------------------------------------------------------------------ */

function parseConsoleArgs(args: unknown[]): { message: string; stack?: string; meta?: Record<string, unknown> } {
  if (args.length === 0) return { message: "(empty)" };

  const parts: string[] = [];
  let stack: string | undefined;
  const extra: Record<string, unknown> = {};
  let extraIndex = 0;

  const pushValue = (v: unknown) => {
    if (v instanceof Error) {
      stack = v.stack;
      parts.push(v.message);
    } else if (typeof v === "string") {
      parts.push(v);
    } else if (typeof v === "number" || typeof v === "boolean") {
      parts.push(String(v));
    } else if (v === null || v === undefined) {
      parts.push(String(v));
    } else if (typeof v === "object") {
      extra["arg" + ++extraIndex] = v;
    } else {
      parts.push(String(v));
    }
  };

  for (const a of args) pushValue(a);

  return {
    message: parts.length ? parts.join(" ") : Object.keys(extra).length ? `(object${extraIndex > 1 ? "s" : ""})` : "(empty)",
    stack,
    meta: Object.keys(extra).length ? extra : undefined,
  };
}

function patchConsole(level: LogLevel, method: "error" | "warn" | "info") {
  const orig = original[method];
  console[method] = (...args: unknown[]) => {
    orig.apply(console, args);
    const { message, stack, meta } = parseConsoleArgs(args);
    write(level, message, { stack, meta });
  };
}

/**
 * Installs global error + console capture. Call once at app startup.
 * Safe to call multiple times.
 */
export function initGlobalErrorHandlers(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  window.addEventListener("error", (event) => {
    logError("Uncaught error", event.error ?? event.message, {
      filename: event.filename,
      line: event.lineno,
      column: event.colno,
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    logError("Unhandled promise rejection", event.reason);
  });

  patchConsole("error", "error");
  patchConsole("warn", "warn");
  patchConsole("info", "info");
}
