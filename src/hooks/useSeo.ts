import { useEffect } from "react";
import { env } from "@/config/env";

type SeoInput = {
  title?: string;
  description?: string;
  image?: string;
  canonicalPath?: string;
  type?: "website" | "article" | "product";
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Lightweight per-page SEO manager (title, description, OG, Twitter, canonical, JSON-LD). */
export function useSeo(input: SeoInput) {
  const { title, description, image, canonicalPath, type = "website", jsonLd } = input;

  useEffect(() => {
    const fullTitle = title ? `${title} | ${document.title.split("|").pop()?.trim() || "Derm Shine Pharmaceuticals"}` : "Derm Shine Pharmaceuticals";
    const fullTitleHtml = title ? title : "Derm Shine Pharmaceuticals Pvt. Ltd. — Innovation · Quality · Trust · Better Healthcare";
    const desc = description || "";
    const canonical = canonicalPath ? `${env.siteUrl}${canonicalPath}` : env.siteUrl;
    const img = image || "";

    document.title = fullTitleHtml;
    setMeta("name", "description", desc);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:type", type);
    setMeta("property", "og:url", canonical);
    setMeta("property", "og:image", img);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", desc);
    setMeta("name", "twitter:image", img);

    let canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", canonical);

    if (jsonLd) {
      const scriptId = "__jsonld__";
      document.getElementById(scriptId)?.remove();
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = scriptId;
      script.textContent = JSON.stringify(Array.isArray(jsonLd) ? jsonLd : [jsonLd]);
      document.head.appendChild(script);
    }
  }, [title, description, image, canonicalPath, type, JSON.stringify(jsonLd)]);
}
