/** Reads typed environment variables and reports whether the app is ready to run. */
const required = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_APP_ID",
] as const;

const present = (key: string) => {
  const v = import.meta.env[key as keyof ImportMetaEnv];
  return typeof v === "string" && v.trim().length > 0;
};

export const isConfigured = required.every(present);

export const isCloudinaryConfigured = Boolean(
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME &&
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
);

export const env = {
  siteUrl: (import.meta.env.VITE_SITE_URL || "http://localhost:5173").replace(/\/$/, ""),
  cloudinaryCloud: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "",
  cloudinaryPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "",
};

export function configErrorList(): string[] {
  return required.filter((k) => !present(k));
}
