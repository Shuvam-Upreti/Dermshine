import { createService, createDocService, FIREBASE_COLLECTIONS, DOC_IDS } from "@/services/firestore";
import type {
  HeroSlide,
  Announcement,
  Testimonial,
  Certificate,
  Client,
  GalleryItem,
  AboutContent,
  ContactInfo,
  HomeContent,
} from "@/types";

export const heroSlideService = createService<HeroSlide>(FIREBASE_COLLECTIONS.heroSlides);
export const announcementService = createService<Announcement>(FIREBASE_COLLECTIONS.announcements);
export const testimonialService = createService<Testimonial>(FIREBASE_COLLECTIONS.testimonials);
export const certificateService = createService<Certificate>(FIREBASE_COLLECTIONS.certificates);
export const clientService = createService<Client>(FIREBASE_COLLECTIONS.clients);
export const galleryService = createService<GalleryItem>(FIREBASE_COLLECTIONS.gallery);

export const aboutService = createDocService<AboutContent>(FIREBASE_COLLECTIONS.about, DOC_IDS.about);
export const contactService = createDocService<ContactInfo>(FIREBASE_COLLECTIONS.contact, DOC_IDS.contact);
export const homeService = createDocService<HomeContent>(FIREBASE_COLLECTIONS.home, DOC_IDS.home);

export { FIREBASE_COLLECTIONS, DOC_IDS };
