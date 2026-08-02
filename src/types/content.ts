// Central domain types for the whole application.
// These mirror the Firestore collections 1:1 so admin and public pages
// share a single source of truth.

export type EntityBase = {
  id: string;
  createdAt?: number;
  updatedAt?: number;
};

/** Editable collection docs use a numeric sort key + archived flag. */
export type ContentBase = EntityBase & {
  order?: number;
  active?: boolean;
  featured?: boolean;
};

export type ImageField = {
  url: string;
  alt?: string;
  /** Cloudinary public id — lets us delete/replace the asset later. */
  publicId?: string;
};

/** Cloudinary-compatible media reference. */
export type MediaRef = {
  url: string;
  publicId?: string;
  secureUrl?: string;
};

export type SocialLink = {
  id: string;
  label: string;
  url: string;
  /** lucide icon name */
  icon?: "facebook" | "twitter" | "instagram" | "linkedin" | "youtube" | "whatsapp";
};

export type OfficeHours = {
  days: string;
  time: string;
};

export type SiteSettings = EntityBase & {
  brandName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  /** Firebase UIDs allowed to write content. */
  admins: string[];
  defaultSeo: {
    title: string;
    description: string;
    image: string;
  };
  contact: {
    address: string;
    phone: string;
    mobile: string;
    email: string;
    website: string;
    mapEmbed: string;
    officeHours: OfficeHours[];
    socials: SocialLink[];
  };
  theme: {
    primaryColor: string;
    accentColor: string;
  };
  footer: {
    about: string;
    showNewsletter: boolean;
    copyrightText: string;
  };
};

export type HeroSlide = ContentBase & {
  heading: string;
  subheading?: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  ctaSecondaryText?: string;
  ctaSecondaryLink?: string;
  image: ImageField;
  /** Optional. If set it is used on < 768px screens instead of `image`. */
  mobileImage?: ImageField;
  video?: MediaRef;
  badge?: string;
  overlayOpacity: number;
};

export type Category = ContentBase & {
  name: string;
  slug: string;
  description: string;
  image: ImageField;
  seo: SeoFields;
};

export type SeoFields = {
  title: string;
  description: string;
};

export type Product = EntityBase & {
  name: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  features: string[];
  ingredients: string[];
  usage: string;
  benefits: string[];
  precautions: string[];
  mainImage: ImageField;
  gallery: ImageField[];
  brochure?: MediaRef;
  video?: MediaRef;
  status: "active" | "inactive";
  featured: boolean;
  order: number;
  metaTitle?: string;
  metaDescription?: string;
  tags: string[];
  createdAt?: number;
  updatedAt?: number;
};

export type AnnouncementType =
  | "new-product"
  | "event"
  | "offer"
  | "news"
  | "general";

export type Announcement = EntityBase & {
  title: string;
  slug: string;
  type: AnnouncementType;
  banner: ImageField;
  video?: MediaRef;
  shortDescription: string;
  description: string;
  buttonText?: string;
  buttonLink?: string;
  date: number;
  expiryDate?: number;
  priority: number;
  featured: boolean;
  showAsPopup: boolean;
  active: boolean;
  metaTitle?: string;
  metaDescription?: string;
};

export type Testimonial = ContentBase & {
  name: string;
  designation: string;
  company: string;
  content: string;
  rating: number;
  avatar?: ImageField;
};

export type Certificate = ContentBase & {
  title: string;
  issuer: string;
  year: string;
  description: string;
  image: ImageField;
};

export type Client = ContentBase & {
  name: string;
  logo: ImageField;
  website?: string;
};

export type GalleryItem = ContentBase & {
  title: string;
  image: ImageField;
  caption?: string;
};

export type TimelineEvent = {
  id: string;
  year: string;
  title: string;
  description: string;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  photo: ImageField;
  bio: string;
};

export type Award = {
  id: string;
  title: string;
  year: string;
  description: string;
};

export type AboutContent = EntityBase & {
  story: {
    heading: string;
    paragraphs: string[];
    image: ImageField;
    stats: { label: string; value: number; suffix: string }[];
  };
  mission: string;
  vision: string;
  values: { icon: string; title: string; description: string }[];
  /** Company strengths / numbers shown in the "Our Strength" band. */
  strengths: { label: string; value: string }[];
  /** Additional strength highlights shown under the strength numbers. */
  strengthPoints: string[];
  /** Product categories/portfolio shown as a chip grid. */
  portfolio: string[];
  /** Reasons a customer should choose the company. */
  whyChooseUs: string[];
  /** Long-form commitment paragraph. */
  commitment: string;
  chairman: {
    name: string;
    role: string;
    photo: ImageField;
    message: string;
    signature: string;
  };
  managingDirector: {
    name: string;
    role: string;
    photo: ImageField;
    message: string;
    signature: string;
  };
  timeline: TimelineEvent[];
  awards: Award[];
  manufacturing: {
    heading: string;
    description: string;
    image: ImageField;
    points: string[];
  };
  research: {
    heading: string;
    description: string;
    image: ImageField;
    points: string[];
  };
  quality: {
    heading: string;
    description: string;
    image: ImageField;
    points: string[];
  };
  team: TeamMember[];
};

export type ContactInfo = EntityBase & {
  heading: string;
  subheading: string;
  address: string;
  phones: string[];
  emails: string[];
  mapEmbed: string;
  officeHours: OfficeHours[];
  socials: SocialLink[];
  faq: { id: string; question: string; answer: string }[];
};

export type Inquiry = EntityBase & {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "new" | "read" | "replied";
  createdAt: number;
};

export type NewsletterSubscriber = EntityBase & {
  email: string;
  subscribedAt: number;
  active: boolean;
};

export type MediaAsset = EntityBase & {
  type: "image" | "video" | "pdf";
  url: string;
  publicId?: string;
  fileName: string;
  size?: number;
  width?: number;
  height?: number;
  mimeType?: string;
  tags: string[];
  createdAt: number;
};
