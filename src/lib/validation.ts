import { z } from "zod";
import { slugify } from "@/lib/format";

/** Shared validators used by admin forms and API-facing services. */

export const requiredText = (label = "This field") =>
  z.string().trim().min(1, `${label} is required`);

export const optionalText = z.string().trim().optional();

export const imageSchema = z.object({
  url: requiredText("Image"),
  alt: z.string().trim().optional(),
  publicId: z.string().optional(),
});

export const mediaRefSchema = z.object({
  url: requiredText("Media URL"),
  publicId: z.string().optional(),
  secureUrl: z.string().optional(),
});

const urlLike = (label: string) =>
  z.string().trim().refine((v) => !v || /^(https?:\/\/|tel:|mailto:|#|\/)/i.test(v), {
    message: `${label} must be a valid URL`,
  });

export const seoFieldsSchema = z.object({
  title: z.string().trim().max(70).optional().or(z.literal("")),
  description: z.string().trim().max(180).optional().or(z.literal("")),
});

export const productSchema = z.object({
  name: requiredText("Name"),
  shortDescription: requiredText("Short description"),
  longDescription: requiredText("Long description"),
  categoryId: requiredText("Category"),
  features: z.array(z.string()).default([]),
  ingredients: z.array(z.string()).default([]),
  usage: z.string().trim().optional(),
  benefits: z.array(z.string()).default([]),
  precautions: z.array(z.string()).default([]),
  mainImage: imageSchema,
  gallery: z.array(imageSchema).default([]),
  brochure: mediaRefSchema.optional(),
  video: mediaRefSchema.optional(),
  status: z.enum(["active", "inactive"]).default("active"),
  featured: z.boolean().default(false),
  order: z.coerce.number().default(0),
  price: z.coerce.number().nonnegative().max(100_000_000).optional(),
  tags: z.array(z.string()).default([]),
  metaTitle: z.string().trim().max(70).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(180).optional().or(z.literal("")),
}).superRefine((data) => {
  // slug is derived from name — flag duplicates at the service layer.
  void slugify(data.name);
});

export const categorySchema = z.object({
  name: requiredText("Name"),
  description: z.string().trim().optional(),
  image: imageSchema,
  active: z.boolean().default(true),
  order: z.coerce.number().default(0),
});

export const announcementSchema = z.object({
  title: requiredText("Title"),
  type: z.enum(["new-product", "event", "offer", "news", "general"]).default("news"),
  shortDescription: requiredText("Short description"),
  description: requiredText("Description"),
  banner: imageSchema,
  video: mediaRefSchema.optional(),
  buttonText: z.string().trim().optional(),
  buttonLink: urlLike("Button link").optional().or(z.literal("")),
  date: z.coerce.number().default(() => Date.now()),
  expiryDate: z.coerce.number().optional(),
  priority: z.coerce.number().default(0),
  featured: z.boolean().default(false),
  showAsPopup: z.boolean().default(false),
  active: z.boolean().default(true),
  metaTitle: z.string().trim().max(70).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(180).optional().or(z.literal("")),
});

export const heroSlideSchema = z.object({
  heading: requiredText("Heading"),
  subheading: z.string().trim().optional(),
  description: requiredText("Description"),
  ctaText: requiredText("Button text"),
  ctaLink: urlLike("Button link").optional().or(z.literal("")),
  ctaSecondaryText: z.string().trim().optional(),
  ctaSecondaryLink: urlLike("Secondary link").optional().or(z.literal("")),
  image: imageSchema,
  mobileImage: imageSchema.optional(),
  video: mediaRefSchema.optional(),
  badge: z.string().trim().optional(),
  overlayOpacity: z.coerce.number().min(0).max(100).default(45),
  active: z.boolean().default(true),
  order: z.coerce.number().default(0),
});

export const testimonialSchema = z.object({
  name: requiredText("Name"),
  designation: z.string().trim().optional(),
  company: z.string().trim().optional(),
  content: requiredText("Content"),
  rating: z.coerce.number().min(0).max(5).default(5),
  avatar: imageSchema.optional(),
  active: z.boolean().default(true),
});

export const contactInfoSchema = z.object({
  heading: requiredText("Heading"),
  subheading: z.string().trim().optional(),
  address: requiredText("Address"),
  phones: z.array(z.string()).default([]),
  emails: z.array(z.string()).default([]),
  mapEmbed: z.string().trim().optional(),
  officeHours: z.array(z.object({ days: z.string(), time: z.string() })).default([]),
  socials: z.array(z.object({ id: z.string(), label: z.string(), url: z.string(), icon: z.string().optional() })).default([]),
  faq: z.array(z.object({ id: z.string(), question: z.string(), answer: z.string() })).default([]),
});

export const settingsSchema = z.object({
  brandName: requiredText("Brand name"),
  tagline: z.string().trim().optional(),
  logoUrl: z.string().trim().optional(),
  faviconUrl: z.string().trim().optional(),
  admins: z.array(z.string()).default([]),
  defaultSeo: seoFieldsSchema,
  contact: z.object({
    address: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    mobile: z.string().trim().optional(),
    email: z.string().trim().optional(),
    website: z.string().trim().optional(),
    mapEmbed: z.string().trim().optional(),
    officeHours: z.array(z.object({ days: z.string(), time: z.string() })).default([]),
    socials: z.array(z.object({ id: z.string(), label: z.string(), url: z.string(), icon: z.string().optional() })).default([]),
  }),
  theme: z.object({ primaryColor: z.string(), accentColor: z.string() }).optional(),
  footer: z.object({ about: z.string().optional(), showNewsletter: z.boolean().default(true), copyrightText: z.string().optional() }),
});

export const inquirySchema = z.object({
  name: requiredText("Name").max(120),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().optional(),
  subject: requiredText("Subject").max(160),
  message: requiredText("Message").min(10, "Message must be at least 10 characters").max(5000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
