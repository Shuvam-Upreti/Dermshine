import {
  collection,
  addDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  orderBy,
  where,
  limit,
  type QueryConstraint,
  type DocumentData,
  serverTimestamp,
} from "firebase/firestore";

import { firestore, FIREBASE_COLLECTIONS, DOC_IDS } from "@/config/firebase";
import { isConfigured } from "@/config/env";

/**
 * Generic, typed Firestore CRUD. Every content collection goes through
 * this factory so the whole admin behaves consistently.
 *
 * The `id` field is always the Firestore document id.
 */

type Stampable = { createdAt?: number; updatedAt?: number };

function stamp<T extends Stampable>(data: T, op: "create" | "update"): T {
  const ts = Date.now();
  return {
    ...data,
    ...(op === "create" ? { createdAt: ts } : {}),
    updatedAt: ts,
  } as T;
}

/** Recursively drop `undefined` values — Firestore rejects them. */
function sanitize<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .map((v) => (v && typeof v === "object" ? sanitize(v) : v))
      .filter((v) => v !== undefined) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = v && typeof v === "object" ? sanitize(v) : v;
    }
    return out as unknown as T;
  }
  return value;
}

export function createService<T extends { id: string }>(collectionName: string) {
  const colRef = () => collection(firestore!, collectionName);

  const ready = () => {
    if (!isConfigured || !firestore) {
      throw new Error("Firebase is not configured. Add the VITE_FIREBASE_* env vars.");
    }
  };

  return {
    async list(qc: QueryConstraint[] = []): Promise<T[]> {
      ready();
      const base = qc.length ? query(colRef(), ...qc) : query(colRef());
      const snap = await getDocs(base);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as T);
    },

    async get(id: string): Promise<T | null> {
      ready();
      const snap = await getDoc(doc(colRef(), id));
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() } as unknown as T;
    },

    async create(data: Omit<T, "id">): Promise<T> {
      ready();
      const ref = await addDoc(colRef(), sanitize(stamp(data as Stampable, "create")));
      return { id: ref.id, ...data } as unknown as T;
    },

    async update(id: string, data: Partial<T>): Promise<void> {
      ready();
      await updateDoc(doc(colRef(), id), sanitize(stamp(data as Stampable, "update")) as DocumentData);
    },

    async remove(id: string): Promise<void> {
      ready();
      await deleteDoc(doc(colRef(), id));
    },
  };
}

/** Service for single-document config collections (settings, about, contact). */
export function createDocService<T extends { id: string }>(collectionName: string, docId: string) {
  const ready = () => {
    if (!isConfigured || !firestore) {
      throw new Error("Firebase is not configured. Add the VITE_FIREBASE_* env vars.");
    }
  };

  const ref = () => doc(firestore!, collectionName, docId);

  return {
    async get(): Promise<T | null> {
      ready();
      const snap = await getDoc(ref());
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() } as unknown as T;
    },

    async save(data: Partial<T>): Promise<void> {
      ready();
      await setDoc(ref(), sanitize(stamp({ ...data } as Stampable, "update")) as DocumentData, {
        merge: true,
      });
    },
  };
}

export { collection, addDoc, doc, setDoc, updateDoc, deleteDoc, getDocs, getDoc, query, orderBy, where, limit, serverTimestamp, FIREBASE_COLLECTIONS, DOC_IDS };

export type { QueryConstraint, DocumentData };
