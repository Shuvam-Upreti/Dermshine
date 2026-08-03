/**
 * One-time seed script — populates Firestore with the initial site
 * structure and demo content so the dashboard is usable immediately.
 *
 * Uses the Firebase Admin SDK, which bypasses security rules, so it can
 * bootstrap the `settings/site` document (including your admin UID).
 *
 * Usage:
 *   1. Create a Firebase project and a web app (see README).
 *   2. Download a service-account key:
 *      Firebase Console -> Project settings -> Service accounts ->
 *      "Generate new private key" (free).
 *   3. Set FIREBASE_SERVICE_ACCOUNT to that JSON file's path, plus
 *      VITE_FIREBASE_PROJECT_ID and FIREBASE_ADMIN_UID (your Auth user UID).
 *   4. npm run seed
 *
 * You can also omit FIREBASE_SERVICE_ACCOUNT and rely on
 * GOOGLE_APPLICATION_CREDENTIALS (application default credentials).
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { initializeApp, cert, getApps, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { DEFAULT_SECTIONS, DEFAULT_FOOTER_BADGES } from "@/lib/sections";

function loadEnvFile(path: string) {
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const key = m[1];
    if (!(key in process.env)) {
      process.env[key] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

function setupApp(): { db: Firestore; app: App } {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("VITE_FIREBASE_PROJECT_ID is required (add it to .env.local)");

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT || process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const credential = serviceAccountPath
    ? cert(JSON.parse(readFileSync(resolve(serviceAccountPath), "utf8")))
    : undefined;

  const app =
    getApps()[0] ??
    initializeApp({ projectId, ...(credential ? { credential } : {}) });

  return { db: getFirestore(app), app };
}

async function docExists(db: Firestore, col: string, docId: string): Promise<boolean> {
  return (await db.collection(col).doc(docId).get()).exists;
}

async function collectionHasDocs(db: Firestore, col: string): Promise<boolean> {
  const snap = await db.collection(col).limit(1).get();
  return !snap.empty;
}

async function main() {
  loadEnvFile(resolve(process.cwd(), ".env.local"));
  loadEnvFile(resolve(process.cwd(), ".env"));

  const { db } = setupApp();
  const adminUid = process.env.FIREBASE_ADMIN_UID || "";

  const stamp = { createdAt: Date.now(), updatedAt: Date.now() };

  console.log("Seeding Firestore…");

  // ---- Settings (brand + admin access) ------------------------------
  if (await docExists(db, "settings", "site")) {
    console.log("  = settings/site exists — skipping (keep your admin UID & edits)");
  } else {
    await db.collection("settings").doc("site").set({
    brandName: "Derm Shine Pharmaceuticals",
    tagline: "Innovation · Quality · Trust · Better Healthcare",
    topBarText: "Trusted by 4,000+ pharmacies across Nepal",
    logoUrl: "",
    faviconUrl: "",
    admins: adminUid ? [adminUid] : [],
    defaultSeo: {
      title: "Derm Shine Pharmaceuticals Pvt. Ltd. — Innovation · Quality · Trust · Better Healthcare",
      description:
        "A Nepal-based pharmaceutical and dermaceutical company delivering innovative, high-quality, safe and affordable healthcare solutions — trusted by doctors, distributors and 4,000+ pharmacies across Nepal.",
      image: "",
    },
    contact: {
      address: "Kathmandu, Nepal",
      phone: "+977 1 401 2345",
      mobile: "+977 98 4000 0000",
      email: "info@dermshine.com.np",
      website: "https://www.dermshine.com.np",
      mapEmbed: "",
      officeHours: [{ days: "Sun – Fri", time: "9:00 AM – 6:00 PM" }],
      socials: [
        { id: "fb", label: "Facebook", url: "", icon: "facebook" },
        { id: "ig", label: "Instagram", url: "", icon: "instagram" },
        { id: "li", label: "LinkedIn", url: "", icon: "linkedin" },
        { id: "yt", label: "YouTube", url: "", icon: "youtube" },
      ],
    },
    theme: { primaryColor: "#1b7bd8", accentColor: "#0d9488" },
    footer: {
      about: "A Nepal-based pharmaceutical and dermaceutical company delivering quality medicines and clinically proven skin care, trusted by doctors, distributors and 4,000+ pharmacies across Nepal.",
      showNewsletter: true,
      copyrightText: "",
      badges: DEFAULT_FOOTER_BADGES,
    },
    currency: { code: "NPR", symbol: "Rs." },
    productHighlights: [
      { icon: "shield", label: "GMP certified", sub: "WHO-GMP" },
      { icon: "flask", label: "Tested", sub: "Dermatologically" },
      { icon: "clock", label: "Shelf life", sub: "24 months" },
    ],
    sections: DEFAULT_SECTIONS,
    pageBanners: {},
    ...stamp,
    });
    console.log("  ✓ settings/site");
  }

  // ---- Contact page --------------------------------------------------
  if (await docExists(db, "contact", "info")) {
    console.log("  = contact/info exists — skipping (keep your edits)");
  } else {
    await db.collection("contact").doc("info").set({
    heading: "Get in touch",
    subheading: "Partnerships, distribution, orders or general queries — our team is happy to help.",
    address: "Kathmandu, Nepal (with regional presence across Pokhara, Chitwan, Hetauda, Janakpur, Butwal and Nepalgunj)",
    phones: ["+977 1 401 2345", "+977 98 4000 0000"],
    emails: ["info@dermshine.com.np", "sales@dermshine.com.np"],
    mapEmbed: "",
    officeHours: [{ days: "Sun – Fri", time: "9:00 AM – 6:00 PM" }],
    socials: [
      { id: "fb", label: "Facebook", url: "", icon: "facebook" },
      { id: "ig", label: "Instagram", url: "", icon: "instagram" },
      { id: "li", label: "LinkedIn", url: "", icon: "linkedin" },
      { id: "yt", label: "YouTube", url: "", icon: "youtube" },
    ],
    faq: [
      { id: "f1", question: "How can I become a distributor?", answer: "Send us an inquiry and our business development team will get back to you within 48 hours." },
      { id: "f2", question: "Where are your products available?", answer: "Our products reach 4,000+ pharmacies across Nepal through a network of 75+ distributors." },
      { id: "f3", question: "Do you take direct orders from pharmacies?", answer: "Yes — write to us with your requirements and our sales team will arrange supply through the nearest distributor." },
    ],
    ...stamp,
    });
    console.log("  ✓ contact/info");
  }

  // ---- About page ----------------------------------------------------
  if (await docExists(db, "about", "content")) {
    console.log("  = about/content exists — skipping (keep your edits)");
  } else {
    await db.collection("about").doc("content").set({
    story: {
      heading: "Welcome to Derm Shine Pharmaceuticals Pvt. Ltd.",
      paragraphs: [
        "Welcome to Derm Shine Pharmaceuticals Pvt. Ltd., a rapidly growing Pharmaceutical & Dermaceutical Company committed to delivering innovative, high-quality, safe, and affordable healthcare solutions across Nepal.",
        "Derm Shine Pharmaceuticals specializes in the development, marketing, and distribution of pharmaceutical, dermaceutical, dermatology, skincare, haircare, nutritional, and wellness products. Guided by science, innovation, and quality, we strive to improve the health and well-being of people by providing trusted healthcare solutions for patients, healthcare professionals, pharmacies, hospitals, and business partners throughout Nepal.",
        "With a strong commitment to excellence, ethical business practices, and continuous innovation, Derm Shine Pharmaceuticals has established a rapidly expanding nationwide presence, serving customers across Kathmandu, Pokhara, Chitwan, Hetauda, Janakpur, Butwal, Nepalgunj, and many other regions of Nepal.",
      ],
      image: { url: "" },
      stats: [
        { label: "High-Quality Products", value: 35, suffix: "+" },
        { label: "Products Under R&D", value: 59, suffix: "+" },
        { label: "Authorized Distributors", value: 75, suffix: "+" },
        { label: "Pharmacies Nationwide", value: 4000, suffix: "+" },
      ],
    },
    mission: "To improve lives by providing innovative, safe, effective, and affordable pharmaceutical and dermaceutical products while maintaining the highest standards of quality, ethics, and customer satisfaction.",
    vision: "To become one of Nepal's most trusted and respected pharmaceutical and dermaceutical companies by delivering innovative healthcare solutions, strengthening local manufacturing, and creating lasting value for healthcare professionals, business partners, and patients.",
    values: [
      { icon: "star", title: "Innovation", description: "Constantly advancing formulations and therapies to better serve patients and skin health." },
      { icon: "shield", title: "Quality", description: "Uncompromising standards of quality across every product and every batch." },
      { icon: "heart", title: "Integrity", description: "Honest and transparent business practices in everything we do." },
      { icon: "flask", title: "Scientific Excellence", description: "Every product is developed with scientific rigor and clinical reasoning." },
      { icon: "users", title: "Customer Satisfaction", description: "Customer satisfaction guides every decision we make." },
      { icon: "target", title: "Ethical Business Practices", description: "Strict adherence to ethics, regulations and compliant practices." },
      { icon: "award", title: "Professional Responsibility", description: "Professional responsibility in serving doctors, partners and patients." },
      { icon: "sun", title: "Continuous Improvement", description: "Continuous improvement in our products, processes and people." },
    ],
    strengths: [
      { label: "High-Quality Products", value: "35+" },
      { label: "Products Under R&D", value: "59+" },
      { label: "Marketing Executives", value: "18" },
      { label: "Experienced Office Staff", value: "6" },
      { label: "Authorized Distributors", value: "75+" },
      { label: "Pharmacies Nationwide", value: "4,000+" },
      { label: "Doctors & Healthcare Pros", value: "200+" },
      { label: "Single-Owner Investment", value: "NPR 10 Cr" },
    ],
    strengthPoints: [
      "Strong distribution coverage in Kathmandu, Pokhara, Chitwan, Hetauda, Janakpur, Butwal, Nepalgunj — and continuously expanding nationwide.",
      "Our own pharmaceutical manufacturing plant is currently under development in Nepal, reinforcing our vision to strengthen domestic manufacturing capacity and deliver world-class healthcare products.",
    ],
    portfolio: [
      "Pharmaceutical Products",
      "Dermaceutical Products",
      "Dermatology Medicines",
      "Skincare Products",
      "Hair Care Products",
      "Sunscreens",
      "Hair Growth Solutions",
      "Anti-Dandruff Products",
      "Acne Care Products",
      "Stretch Mark Care Products",
      "Under Eye Care Products",
      "Medicated Soaps",
      "Nutritional Supplements",
      "Wellness Products",
      "Personal Care Products",
    ],
    whyChooseUs: [
      "High-Quality Pharmaceutical & Dermaceutical Products",
      "Scientifically Developed Formulations",
      "Strong Nationwide Distribution Network",
      "Products Available in 4,000+ Pharmacies Across Nepal",
      "Supported by 75+ Authorized Distributors",
      "Trusted by 200+ Doctors and Healthcare Professionals",
      "Experienced Marketing & Business Support Team",
      "Continuous Research & Product Innovation",
      "Commitment to Quality, Safety, and Effectiveness",
      "Customer-Focused and Ethical Business Practices",
    ],
    commitment: "At Derm Shine Pharmaceuticals Pvt. Ltd., we believe quality healthcare begins with quality products. We are committed to developing reliable pharmaceutical and dermaceutical solutions that improve patient care and support healthcare professionals throughout Nepal.\n\nThrough continuous innovation, scientific excellence, ethical business practices, and a strong nationwide network, we are working to make quality healthcare more accessible while contributing to the growth of Nepal's pharmaceutical industry.\n\nAs we continue expanding our product portfolio, nationwide distribution network, and our own manufacturing facility, our commitment remains unchanged — to deliver trusted healthcare solutions that improve lives today and for future generations.",
    chairman: { name: "", role: "Chairman", photo: { url: "" }, message: "", signature: "" },
    managingDirector: {
      name: "Mr. Purushwottam Gautam",
      role: "Managing Director",
      photo: { url: "" },
      message:
        "Under the visionary leadership of Mr. Purushwottam Gautam, Derm Shine Pharmaceuticals continues to expand its product portfolio, strengthen its nationwide distribution network, and build long-term partnerships with healthcare professionals, distributors, pharmacies, and business partners. His vision is to make Derm Shine one of Nepal's leading pharmaceutical and dermaceutical companies through innovation, quality, integrity, and customer satisfaction.",
      signature: "Purushwottam Gautam",
    },
    timeline: [],
    awards: [],
    manufacturing: {
      heading: "State-of-the-art manufacturing",
      description: "Our own pharmaceutical manufacturing plant is currently under development in Nepal, reinforcing our vision to strengthen domestic manufacturing capacity and deliver world-class healthcare products.",
      image: { url: "" },
      points: ["Own manufacturing plant under development", "GMP-grade production standards", "Full batch traceability"],
    },
    research: {
      heading: "Research & product innovation",
      description: "Continuous research and product innovation drive our pipeline — with 59+ innovative products currently under research, development and future launch.",
      image: { url: "" },
      points: ["Science-led formulation development", "59+ products in the pipeline", "Dermatology-first focus"],
    },
    quality: {
      heading: "Quality you can trust",
      description: "Every Derm Shine product is developed with a focus on quality, safety, effectiveness and patient satisfaction — and trusted by 200+ doctors and healthcare professionals across Nepal.",
      image: { url: "" },
      points: ["Rigorous quality standards", "Tested, safe and effective products", "Trusted by 200+ healthcare professionals"],
    },
    team: [],
    ...stamp,
    });
    console.log("  ✓ about/content");
  }

  // ---- Home page ------------------------------------------------------
  if (await docExists(db, "home", "content")) {
    console.log("  = home/content exists — skipping (keep your edits)");
  } else {
    await db.collection("home").doc("content").set({
    companyOverview: {
      badgeValue: "20+",
      badgeLabel: "Years of excellence",
      eyebrow: "",
      heading: "Where science meets care",
      paragraphs: [
        `Derm Shine Pharmaceuticals is a GMP-certified pharmaceutical and skincare company on a mission to make world-class healthcare accessible.`,
        `From research laboratories to manufacturing plants, every product we ship is the result of rigorous science, uncompromising quality control and genuine care for people.`,
      ],
      points: [
        "WHO-GMP certified manufacturing facilities",
        "Dermatologically tested skincare range",
        "Exports to 30+ countries worldwide",
        "In-house R&D and quality control labs",
      ],
      ctaText: "Discover our story",
    },
    statsSection: {
      eyebrow: "FAQ",
      title: "Frequently asked questions",
      description: "Quick answers to the questions we hear most often. Don't see yours? Reach out anytime.",
      items: [
        { value: "24/7", label: "Support" },
        { value: "30+", label: "Countries" },
        { value: "100%", label: "GMP compliant" },
      ],
    },
    ...stamp,
    });
    console.log("  ✓ home/content");
  }

  // ---- Categories ----------------------------------------------------
  const cats = [
    { name: "Dermatology & Skin Care", slug: "dermatology-skin-care", description: "Medicated and non-medicated skin-care products." },
    { name: "Pharmaceuticals", slug: "pharmaceuticals", description: "Quality medicines for everyday health needs." },
    { name: "OTC & Wellness", slug: "otc-wellness", description: "Vitamins, supplements and wellness essentials." },
    { name: "Cosmetics", slug: "cosmetics", description: "Cosmetics and daily beauty essentials." },
  ];
  const catRefs: Record<string, string> = {};
  {
    const existingCats = await db.collection("categories").get();
    existingCats.forEach((d) => {
      const name = d.data().name as string;
      if (name && !catRefs[name]) catRefs[name] = d.id;
    });
    let created = 0;
    for (const [i, c] of cats.entries()) {
      if (catRefs[c.name]) continue;
      const ref = await db.collection("categories").add({ ...c, image: { url: "" }, seo: { title: "", description: "" }, active: true, order: i, ...stamp });
      catRefs[c.name] = ref.id;
      created++;
    }
    console.log(created ? `  ✓ categories (created ${created} missing)` : "  = categories already seeded — reused existing");
  }

  // ---- Products ------------------------------------------------------
  const products = [
    {
      name: "Dermaclear Anti-Acne Gel",
      category: "Dermatology & Skin Care",
      price: 450,
      short: "Clinically proven gel that clears acne in 2 weeks.",
      long: "Dermaclear is a dermatologist-recommended gel for mild to moderate acne. Its niacinamide and salicylic acid formula unclogs pores, reduces redness and prevents future breakouts.",
      features: ["Clinically tested formula", "Non-comedogenic", "Dermatologist approved"],
      ingredients: ["Niacinamide 2%", "Salicylic Acid 0.5%", "Aloe Vera"],
      benefits: ["Clears acne in 2 weeks", "Reduces redness", "Balances oil"],
      usage: "Apply a thin layer twice daily on clean, dry skin.",
      precautions: ["For external use only", "Avoid contact with eyes"],
    },
    {
      name: "DermaShield Sunscreen SPF 50+",
      category: "Dermatology & Skin Care",
      price: 850,
      short: "Broad-spectrum sunscreen that protects and nourishes.",
      long: "DermaShield combines broad-spectrum SPF 50+ protection with skin-nourishing actives, guarding against UV damage while keeping skin comfortable throughout the day.",
      features: ["SPF 50+ broad spectrum", "Sweat & water resistant", "Non-greasy finish"],
      ingredients: ["Avobenzone", "Octocrylene", "Vitamin E"],
      benefits: ["Protects from UVA/UVB", "Prevents sun damage", "Hydrates skin"],
      usage: "Apply generously 15 minutes before sun exposure. Reapply every 2 hours.",
      precautions: ["For external use only", "Avoid contact with eyes"],
    },
    {
      name: "VitBoost Multivitamin",
      category: "OTC & Wellness",
      price: 950,
      short: "Daily A–Z multivitamin for complete nutritional support.",
      long: "VitBoost delivers 23 essential vitamins and minerals in one daily tablet, supporting immunity, energy and overall wellbeing for adults.",
      features: ["23 essential nutrients", "Slow-release formula", "Suitable for daily use"],
      ingredients: ["Vitamin C", "Vitamin D3", "Zinc", "B-Complex"],
      benefits: ["Supports immunity", "Boosts energy", "Supports bone health"],
      usage: "Take one tablet daily with a meal.",
      precautions: ["Do not exceed the stated dose", "Consult a doctor if pregnant"],
    },
  ];
  {
    const existingSlugs = new Set((await db.collection("products").get()).docs.map((d) => d.data().slug as string));
    let created = 0;
    for (const [i, p] of products.entries()) {
      const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (existingSlugs.has(slug)) continue;
      const ref = db.collection("products").doc();
      await ref.set({
        name: p.name,
        slug,
        shortDescription: p.short,
        longDescription: p.long,
        categoryId: catRefs[p.category],
        categoryName: p.category,
        categorySlug: p.category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        features: p.features,
        ingredients: p.ingredients,
        benefits: p.benefits,
        precautions: p.precautions,
        usage: p.usage,
        mainImage: { url: "" },
        gallery: [],
        brochure: null,
        video: null,
        status: "active",
        featured: i === 0,
        order: i,
        price: p.price,
        tags: [],
        metaTitle: "",
        metaDescription: "",
        ...stamp,
      });
      created++;
    }
    console.log(created ? `  ✓ products (created ${created} missing)` : "  = products already seeded — skipped");
  }

  // ---- Hero slides ---------------------------------------------------
  if (await collectionHasDocs(db, "heroSlides")) {
    console.log("  = heroSlides already seeded — skipped");
  } else {
    await db.collection("heroSlides").add({
    heading: "Science of Healthy Skin",
    subheading: "A Nepalese pharma & dermaceutical company",
    description: "Quality medicines and clinically proven skin care — trusted by doctors, distributors and 4,000+ pharmacies across Nepal.",
    ctaText: "Explore products",
    ctaLink: "/products",
    ctaSecondaryText: "About us",
    ctaSecondaryLink: "/about",
    image: { url: "" },
    mobileImage: { url: "" },
    badge: "Made in Nepal",
    overlayOpacity: 45,
    active: true,
    order: 0,
    ...stamp,
  });
    console.log("  ✓ heroSlides");
  }

  // ---- Testimonials --------------------------------------------------
  if (await collectionHasDocs(db, "testimonials")) {
    console.log("  = testimonials already seeded — skipped");
  } else {
    await db.collection("testimonials").add({
    name: "Ramesh Shrestha",
    designation: "Proprietor",
    company: "A-One Medical Hall, Kathmandu",
    content: "Derm Shine has become one of our most reliable pharma partners. Consistent quality, on-time supply, and customers keep coming back for their skin-care range.",
    rating: 5,
    avatar: { url: "" },
    active: true,
    order: 0,
    ...stamp,
  });
    await db.collection("testimonials").add({
    name: "Dr. Suman Karki",
    designation: "Dermatologist",
    company: "Karki Skin Clinic",
    content: "The dermaceuticals are well formulated and clinically sound. I confidently recommend Derm Shine products to my patients.",
    rating: 5,
    avatar: { url: "" },
    active: true,
    order: 1,
    ...stamp,
  });
    console.log("  ✓ testimonials");
  }

  // ---- Certificates --------------------------------------------------
  if (await collectionHasDocs(db, "certificates")) {
    console.log("  = certificates already seeded — skipped");
  } else {
    await db.collection("certificates").add({
    title: "ISO 9001:2015",
    issuer: "Certification Body",
    year: "2024",
    description: "Quality management systems certification.",
    image: { url: "" },
    active: true,
    order: 0,
    ...stamp,
  });
  await db.collection("certificates").add({
    title: "Good Manufacturing Practice",
    issuer: "Regulatory Authority",
    year: "2024",
    description: "Commitment to GMP-aligned production standards across our facilities.",
    image: { url: "" },
    active: true,
    order: 1,
    ...stamp,
  });
    console.log("  ✓ certificates");
  }

  // ---- Clients -------------------------------------------------------
  if (await collectionHasDocs(db, "clients")) {
    console.log("  = clients already seeded — skipped");
  } else {
    await db.collection("clients").add({ name: "A-One Medical Hall", logo: { url: "" }, website: "", active: true, order: 0, ...stamp });
    await db.collection("clients").add({ name: "National Distributors Pvt. Ltd.", logo: { url: "" }, website: "", active: true, order: 1, ...stamp });
    console.log("  ✓ clients");
  }

  // ---- Gallery -------------------------------------------------------
  if (await collectionHasDocs(db, "gallery")) {
    console.log("  = gallery already seeded — skipped");
  } else {
    await db.collection("gallery").add({ title: "Our manufacturing facility", image: { url: "" }, caption: "", active: true, order: 0, ...stamp });
    await db.collection("gallery").add({ title: "R&D laboratory", image: { url: "" }, caption: "", active: true, order: 1, ...stamp });
    console.log("  ✓ gallery");
  }

  console.log("\nSeed complete.");
  console.log(adminUid ? `Admin UID ${adminUid} was granted access.` : "No admin UID set — add one in the Firebase Console under settings/site → admins.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
