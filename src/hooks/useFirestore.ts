import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  query as firestoreQuery,
  onSnapshot,
  where,
  orderBy as fbOrderBy,
  limit as fbLimit,
  type QueryConstraint,
  type DocumentData,
} from "firebase/firestore";
import { firestore } from "@/config/firebase";
import { isConfigured } from "@/config/env";
import { logError } from "@/lib/logger";

type LoadState = "loading" | "ready" | "error";

/** Live-listening hook for a Firestore collection with optional constraints. */
export function useCollection<T extends { id: string }>(
  collectionName: string | null,
  constraints: QueryConstraint[] = [],
  enabled = true,
): { data: T[]; status: LoadState; error: string | null } {
  const [data, setData] = useState<T[]>([]);
  const [status, setStatus] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!collectionName || !enabled || !isConfigured || !firestore) {
      setData([]);
      setStatus(isConfigured ? "ready" : "error");
      setError(isConfigured ? null : "Firebase is not configured");
      return;
    }

    const q = constraints.length ? firestoreQuery(collection(firestore, collectionName), ...constraints) : collection(firestore, collectionName);
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as T);
        setData(rows);
        setStatus("ready");
        setError(null);
      },
      (err) => {
        logError(`useCollection("${collectionName}") snapshot error`, err);
        setStatus("error");
        setError(err.message);
      },
    );
    return unsub;
  }, [collectionName, enabled, JSON.stringify(constraints.map((c) => String(c)))]);

  return useMemo(() => ({ data, status, error }), [data, status, error]);
}

/** Live-listening hook for a single Firestore document. */
export function useDocument<T extends { id: string }>(
  collectionName: string | null,
  docId: string | null,
  enabled = true,
): { data: T | null; status: LoadState; error: string | null } {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!collectionName || !docId || !enabled || !isConfigured || !firestore) {
      setData(null);
      setStatus(isConfigured ? "ready" : "error");
      setError(isConfigured ? null : "Firebase is not configured");
      return;
    }
    const docRef = doc(firestore, collectionName, docId);
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        setData(snap.exists() ? ({ id: snap.id, ...snap.data() } as unknown as T) : null);
        setStatus("ready");
        setError(null);
      },
      (err) => {
        logError(`useDocument("${collectionName}/${docId}") snapshot error`, err);
        setStatus("error");
        setError(err.message);
      },
    );
    return unsub;
  }, [collectionName, docId, enabled]);

  return useMemo(() => ({ data, status, error }), [data, status, error]);
}

export { where, fbOrderBy as orderBy, fbLimit as limit };

export type { QueryConstraint, DocumentData };
