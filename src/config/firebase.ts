import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getFirestore, enableMultiTabIndexedDbPersistence, type Firestore } from "firebase/firestore";
import { getAuth, type Auth } from "firebase/auth";

import { isConfigured } from "@/config/env";
import { logWarn } from "@/lib/logger";

export const firebaseApp: FirebaseApp | undefined = isConfigured
  ? initializeApp({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    })
  : undefined;

export const firestore: Firestore | null = firebaseApp ? getFirestore(firebaseApp) : null;
export const auth: Auth | null = firebaseApp ? getAuth(firebaseApp) : null;

// Offline support: the site keeps working on flaky networks.
// Data is cached locally and synced when the connection returns.
if (firestore && !getApps().length) {
  enableMultiTabIndexedDbPersistence(firestore).catch((err) => {
    if (err.code !== "already-exists") logWarn("Firestore offline persistence failed", err);
  });
}

export const FIREBASE_COLLECTIONS = {
  settings: "settings",
  heroSlides: "heroSlides",
  products: "products",
  categories: "categories",
  announcements: "announcements",
  about: "about",
  testimonials: "testimonials",
  certificates: "certificates",
  clients: "clients",
  gallery: "gallery",
  contact: "contact",
  home: "home",
  inquiries: "inquiries",
  newsletterSubscribers: "newsletterSubscribers",
  media: "media",
  logs: "logs",
} as const;

export const DOC_IDS = {
  settings: "site",
  about: "content",
  contact: "info",
  home: "content",
} as const;
