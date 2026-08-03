import { createService, createDocService, FIREBASE_COLLECTIONS, DOC_IDS } from "@/services/firestore";
import type { SiteSettings, Inquiry, NewsletterSubscriber, MediaAsset, AppLog } from "@/types";

export const settingsService = createDocService<SiteSettings>(FIREBASE_COLLECTIONS.settings, DOC_IDS.settings);
export const inquiryService = createService<Inquiry>(FIREBASE_COLLECTIONS.inquiries);
export const subscriberService = createService<NewsletterSubscriber>(FIREBASE_COLLECTIONS.newsletterSubscribers);
export const mediaService = createService<MediaAsset>(FIREBASE_COLLECTIONS.media);
export const logService = createService<AppLog>(FIREBASE_COLLECTIONS.logs);

export { FIREBASE_COLLECTIONS, DOC_IDS };
