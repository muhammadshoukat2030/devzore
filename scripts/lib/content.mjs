/*
 * Shared build-time HTML hygiene for blog content (mirrors backend
 * utils/postContent.js so static pages are clean even before the API
 * is redeployed).
 */
export const SITE_URL = "https://devzore.com";
const SITE_HOSTS = new Set(["devzore.com", "www.devzore.com"]);

export const DEFAULT_API_URL = "https://devzore-backend.vercel.app/api";

export const resolveApiUrl = () => {
  const candidates = [process.env.PRERENDER_API_URL, process.env.VITE_API_URL].filter(Boolean);
  const usable = candidates.find((value) => !/localhost|127\.0\.0\.1/.test(value)) || DEFAULT_API_URL;
  const clean = usable.trim().replace(/\/+$/, "");
  return clean.endsWith("/api") ? clean : `${clean}/api`;
};

export const apiOrigin = (apiUrl) => apiUrl.replace(/\/api$/, "");

const LEGACY_PATTERNS = [
  /https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{25,64})[^"'\s<>)]*/gi,
  /https?:\/\/(?:drive|docs)\.google\.com\/[^"'\s<>)]*?[?&]id=([a-zA-Z0-9_-]{25,64})[^"'\s<>)]*/gi,
  /https?:\/\/drive\.usercontent\.google\.com\/[^"'\s<>)]*?[?&]id=([a-zA-Z0-9_-]{25,64})[^"'\s<>)]*/gi,
  /https?:\/\/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]{25,64})[^"'\s<>)]*/gi,
  /(?:https?:\/\/[^"'\s<>]+)?\/api\/upload\/image\/([a-zA-Z0-9_-]{24,64})/gi,
];

const isObjectId = (v) => /^[a-f0-9]{24}$/i.test(v);

/** Rewrite Google Drive / old proxy image URLs to the MongoDB media API. */
export const rewriteLegacyImages = (text = "", origin) => {
  if (!text || typeof text !== "string") return text || "";
  let output = text;
  for (const pattern of LEGACY_PATTERNS) {
    output = output.replace(pattern, (match, id) =>
      isObjectId(id) ? `${origin}/api/media/${id}` : `${origin}/api/media/legacy/${encodeURIComponent(id)}`
    );
  }
  return output;
};

const getAttr = (attrs, name) => {
  const match = attrs.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  return match ? (match[2] ?? match[3] ?? "") : null;
};
const removeAttr = (attrs, name) => attrs.replace(new RegExp(`\\s${name}\\s*=\\s*("[^"]*"|'[^']*')`, "gi"), "");

export const toInternalPath = (href = "") => {
  const value = String(href).trim();
  if (!value) return null;
  if ((value.startsWith("/") && !value.startsWith("//")) || value.startsWith("#")) return value;
  try {
    const url = new URL(value.startsWith("//") ? `https:${value}` : value);
    if (!["http:", "https:"].includes(url.protocol) || !SITE_HOSTS.has(url.host)) return null;
    return `${url.pathname.replace(/\/+$/, "") || "/"}${url.search}${url.hash}`;
  } catch {
    return null;
  }
};

/** Internal links → relative + dofollow; external → noopener in new tab. */
export const sanitizeLinks = (html = "") =>
  typeof html !== "string"
    ? html
    : html.replace(/<a\b([^>]*)>/gi, (full, rawAttrs) => {
        const href = getAttr(rawAttrs, "href");
        if (href === null) return full;
        let attrs = removeAttr(removeAttr(rawAttrs, "rel"), "target");
        const internal = toInternalPath(href);
        if (internal) return `<a${attrs.replace(/\shref\s*=\s*("[^"]*"|'[^']*')/i, ` href="${internal}"`)}>`;
        if (/^(mailto:|tel:)/i.test(href)) return `<a${attrs}>`;
        return `<a${attrs} target="_blank" rel="noopener noreferrer">`;
      });

export const demoteH1 = (html = "") =>
  typeof html === "string" ? html.replace(/<h1(\s|>)/gi, "<h2$1").replace(/<\/h1>/gi, "</h2>") : html;

export const lazyImages = (html = "") =>
  typeof html === "string" ? html.replace(/<img\b(?![^>]*\sloading=)([^>]*)>/gi, '<img loading="lazy" decoding="async"$1>') : html;

export const cleanArticleHtml = (html, origin) => lazyImages(demoteH1(sanitizeLinks(rewriteLegacyImages(html, origin))));

export const escapeHtml = (value = "") =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const stripTags = (html = "") =>
  String(html || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
