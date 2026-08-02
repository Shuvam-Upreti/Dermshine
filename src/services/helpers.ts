import { z, type ZodObject, type ZodRawShape } from "zod";
import { safeUrl } from "@/lib/cloudinary";
import { slugify } from "@/lib/format";

/** Minimal entity shape stored in Firestore. */
type FirestoreRecord = Record<string, unknown> & { id: string };

/** Map a Firestore doc into a typed entity. */
export function fromFirestore<T extends FirestoreRecord>(
  id: string,
  data: Record<string, unknown>,
  schema?: ZodObject<ZodRawShape>,
): T {
  const merged = { id, ...data } as unknown as T;
  if (!schema) return merged;
  const parsed = schema.passthrough().safeParse(merged);
  return parsed.success ? (parsed.data as T) : merged;
}

export type { FirestoreRecord };
export { safeUrl, slugify, z };
