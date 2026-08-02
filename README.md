# Derm Shine Pharmaceuticals — Corporate Website & Admin Dashboard

A premium corporate website for a pharmaceutical / skincare / healthcare company, with a full **admin dashboard** to manage every piece of content — all hosted for **zero cost** using Firebase (Spark plan) + Cloudinary (Free tier).

![Stack](https://img.shields.io/badge/React%2018-TS%20strict-blue) ![Stack](https://img.shields.io/badge/Firebase%20Spark-Zero%20cost-orange) ![Stack](https://img.shields.io/badge/Cloudinary%20Free-File-orange)

---

## Highlights

- **Public site**: Home, About, Products (search/filter/sort), Product detail, Announcements, Contact, 404.
- **Admin dashboard** (login at `/admin`): Dashboard, Products, Categories, Announcements, Hero sliders, About page, Content (testimonials / certificates / clients / gallery), Contact page, Media library, Inquiries, Newsletter subscribers, Settings.
- **Everything is editable** from the admin — no hardcoded content beyond layout.
- **Public read / admin-only write** enforced by Firestore security rules.
- **Dark mode**, mega menu, search overlay, breadcrumbs, toasts, optimistic UI.
- **SEO**: per-page meta via `useSeo`, JSON-LD on products, sitemap, robots.txt, PWA manifest.
- **Performance**: Cloudinary `f_auto`/`q_auto`/srcSet responsive images, route-level code splitting, lazy-loaded admin routes, cached static assets.
- **Offline-ready**: Firestore IndexedDB persistence + Cloudinary CDN.

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18, Vite 5, TypeScript (strict) |
| Styling | Tailwind CSS, framer-motion |
| Data | Firebase Firestore (live listeners), Firebase Auth (email/password) |
| Media | Cloudinary (unsigned upload preset, free) |
| Forms | react-hook-form + zod |
| State | React Context (Theme, Auth, Toast, Settings) |

## Getting started

Prerequisites: **Node 18+** (developed on Node 23), npm.

```bash
npm install
cp .env.example .env.local      # fill in your Firebase + Cloudinary values
npm run dev
```

### 1. Create a Firebase project (free)

1. Go to <https://console.firebase.google.com> → **Add project**.
2. Project settings → General → **Your apps → Add web app** → copy the config into `.env.local`:

   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

3. **Authentication** → Sign-in method → enable **Email/Password** → **Add user** (this is your admin account).
4. **Firestore Database** → Create database → start in *production mode*. Upload the rules:

   ```
   npx firebase deploy --only firestore:rules
   ```

   (or paste `firebase/firestore.rules` into the console rules editor).

### 2. Create a Cloudinary account (free)

1. <https://cloudinary.com> → dashboard shows your **Cloud Name**.
2. Settings → Upload → **Add unsigned upload preset** (Signing mode: *Unsigned*, folder `pharma_media`).
3. Add to `.env.local`:

   ```
   VITE_CLOUDINARY_CLOUD_NAME=
   VITE_CLOUDINARY_UPLOAD_PRESET=
   ```

### 3. Seed the initial content

Download a **service-account key** (Project settings → Service accounts → *Generate new private key*), then:

```bash
FIREBASE_SERVICE_ACCOUNT=C:\path\to\key.json   # set in your shell or .env.local
FIREBASE_ADMIN_UID=your-auth-uid               # from Firebase Auth → your user
npm run seed
```

The seed creates the site settings (with your admin UID), contact page, about page, categories, sample products, hero slide, testimonials, certificates, clients and gallery — so the dashboard is usable immediately.

> No UID set? Add it manually: Firestore → `settings/site` → add your UID to the `admins` array.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run typecheck` | Type-check `src` and `vite.config.ts` |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run seed` | Seed Firestore with demo content (Admin SDK) |
| `npm run lint` | ESLint (config not committed — see below) |

> The repo intentionally does **not** include an ESLint config. Run `npm run lint` only after you add one, or rely on `npm run typecheck`.

## Project structure

```
public/                  # favicon, manifest, robots.txt, sitemap.xml
src/
  components/
    ui/                  # Button, Card, Modal, Tabs, Field, ResponsiveImage…
    layout/              # Navbar, Footer, SearchOverlay, Breadcrumb…
    home/                # Home page sections
    admin/               # Shared admin UI (ImageUploader, MediaPicker…)
    shared/              # PageHero, ProductCard
  pages/                 # Public pages
  pages/admin/           # Admin pages (lazy loaded)
  config/                # firebase.ts, env.ts
  context/               # Theme, Auth, Toast, Settings providers
  hooks/                 # useCollection, useDocument, useSeo…
  lib/                   # cloudinary, validation (zod), format, date, cn
  services/              # typed Firestore CRUD + services per collection
  types/                 # central entity types (mirror Firestore 1:1)
  scripts/seed.ts        # one-time data seeding (Admin SDK)
firebase/                # firestore.rules + firestore.indexes.json
firebase.json            # hosting + firestore config
```

## Security

- **Public** can read content collections and *create* inquiries / newsletter subscribers.
- **Admin-only** (Firebase UID listed in `settings/site.admins`) can write content and read inquiries/subscribers.
- Never commit `.env*` files; API keys in the browser are public by design — Cloudinary uploads use an **unsigned preset** and Firestore is locked down by rules. See `docs/DEPLOYMENT.md` for the full production checklist.

## Deployment

Full guide in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — covers Firebase Hosting and Cloudflare Pages (both free), custom domains, cache headers, sitemap replacement and Lighthouse checks.

## License

Private project. Content and branding are for demonstration.
