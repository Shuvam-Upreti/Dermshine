# Deployment Guide

This app is a static React build (`dist/`) backed by Firebase Firestore + Auth and Cloudinary. It deploys to any static host for free. Two recommended options below.

## Before you deploy

1. Add the production env values (same keys as `.env.example`). `VITE_SITE_URL` must be your final domain — it is used for canonical tags.

   ```
   VITE_FIREBASE_API_KEY=…
   VITE_FIREBASE_AUTH_DOMAIN=…
   VITE_FIREBASE_PROJECT_ID=…
   VITE_FIREBASE_STORAGE_BUCKET=…
   VITE_FIREBASE_MESSAGING_SENDER_ID=…
   VITE_FIREBASE_APP_ID=…
   VITE_CLOUDINARY_CLOUD_NAME=…
   VITE_CLOUDINARY_UPLOAD_PRESET=…
   VITE_SITE_URL=https://www.your-domain.com
   ```

2. Build:

   ```bash
   npm run build
   ```

3. Replace the placeholder domain in `public/sitemap.xml` and `public/robots.txt`.

---

## Option A — Firebase Hosting (recommended if you already use Firebase)

### 1. Install the CLI once

```bash
npm install -g firebase-tools
firebase login
```

### 2. First-time setup

```bash
firebase init hosting
```

- Public directory: `dist`
- Single-page app: **Yes** (adds the `/` → `index.html` rewrite; already in `firebase.json`)
- Do not overwrite existing files.

### 3. Deploy

```bash
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes
```

### 4. Custom domain

Firebase console → Hosting → your site → **Add custom domain**. Free SSL is automatic.

---

## Option B — Cloudflare Pages (free tier)

### 1. Push the repo to GitHub/GitLab.

### 2. Create a Pages project

Cloudflare Dashboard → Workers & Pages → Create → **Pages** → connect the repo:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Build output | `dist` |
| Node version | 18+ (22 recommended) |

### 3. Add production env vars

Pages → your project → Settings → Environment variables (production):

`VITE_FIREBASE_*`, `VITE_CLOUDINARY_*`, `VITE_SITE_URL`.

### 4. SPA rewrite

Create `public/_redirects` (deployed automatically since it lives in `public/`):

```
/*    /index.html   200
```

### 5. Custom domain

Pages → project → Custom domains. Free SSL via Cloudflare.

---

## Post-deploy checklist

- [ ] `https://<domain>/` loads and Lighthouse ≥ 95 on Performance/Accessibility/SEO (run on an incognito tab).
- [ ] `/admin` login works with your seeded admin account.
- [ ] Create/edit a product, upload an image (Cloudinary), publish — check it appears on `/products`.
- [ ] Submit the contact form → verify the inquiry appears in Admin → Inquiries.
- [ ] Newsletter signup appears in Admin → Subscribers.
- [ ] `sitemap.xml` and `robots.txt` use the real domain. Submit both in Google Search Console.
- [ ] Enable **App Check** (Firebase console) with your hosting domain if you want extra protection on free tier.
- [ ] Re-run `firebase deploy --only firestore:rules,firestore:indexes` whenever you edit rules.

## Zero-cost budget notes

| Service | Free tier |
| --- | --- |
| Firebase Firestore | Spark: 1 GiB storage, 50K reads/day |
| Firebase Auth | 50K monthly active users |
| Cloudinary | 25 free credits/month (uploads/transformations) |
| Hosting | Either free option above |

Optimizations already included to stay under these limits: images are compressed client-side before upload, served with `f_auto`/`q_auto`/srcSet, assets are cached aggressively, and admin routes are code-split.
