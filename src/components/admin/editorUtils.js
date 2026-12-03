// ======================================================
// ADMIN EDITOR UTILITIES
// ======================================================

export const SITE_ORIGIN = "https://devzore.com";
export const SITE_HOST = "devzore.com";
export const BLOG_BASE_PATH = "/blog";

export const WORDS_PER_MINUTE = 200;
export const SLUG_MAX_LENGTH = 75;

const SITE_HOSTS = new Set(["devzore.com", "www.devzore.com"]);

// ======================================================
// SLUG
// ======================================================

export const SLUG_STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "from",
  "how", "in", "into", "is", "it", "its", "of", "on", "or", "our", "so",
  "than", "that", "the", "their", "then", "there", "these", "this", "to",
  "was", "what", "when", "where", "which", "who", "why", "will", "with",
  "you", "your",
]);

const stripDiacritics = (value) =>
  String(value || "").normalize("NFKD").replace(/[̀-ͯ]/g, "");

/*
 * Cuts a slug at a hyphen boundary so words are not split.
 */
const truncateSlug = (slug, maxLength = SLUG_MAX_LENGTH) => {
  if (slug.length <= maxLength) {
    return slug;
  }

  const cut = slug.slice(0, maxLength + 1);
  const lastHyphen = cut.lastIndexOf("-");
  const result = lastHyphen > 20 ? cut.slice(0, lastHyphen) : slug.slice(0, maxLength);

  return result.replace(/-+$/g, "");
};

/**
 * "How to Build a SaaS in 2026!" -> "how-to-build-a-saas-in-2026"
 * With removeStopWords: "build-saas-2026"
 */
export const generateSlug = (
  value = "",
  { removeStopWords = false, maxLength = SLUG_MAX_LENGTH } = {}
) => {
  let words = stripDiacritics(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s_-]+/)
    .filter(Boolean);

  if (removeStopWords) {
    const filtered = words.filter((word) => !SLUG_STOP_WORDS.has(word));

    // Keep the original words if everything was a stop word.
    if (filtered.length > 0) {
      words = filtered;
    }
  }

  return truncateSlug(words.join("-"), maxLength);
};

/*
 * Light cleanup while the user types a slug by hand
 * (keeps a trailing hyphen so typing is not interrupted).
 */
export const cleanSlugInput = (value = "") =>
  stripDiacritics(value)
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/g, "")
    .slice(0, SLUG_MAX_LENGTH);

/*
 * Final slug used when saving.
 */
export const finalizeSlug = (value = "") =>
  truncateSlug(cleanSlugInput(value).replace(/-+$/g, ""));

// ======================================================
// LINKS
// ======================================================

const SAFE_SCHEMES = /^(mailto:|tel:|#)/i;

/*
 * Returns true for site-relative URLs and absolute URLs on
 * devzore.com / www.devzore.com.
 */
export const isInternalHref = (href = "") => {
  const raw = String(href || "").trim();

  if (!raw) {
    return false;
  }

  if (raw.startsWith("#")) {
    return true;
  }

  if (raw.startsWith("//")) {
    try {
      return SITE_HOSTS.has(new URL(`https:${raw}`).hostname.toLowerCase());
    } catch {
      return false;
    }
  }

  if (raw.startsWith("/") || raw.startsWith("?")) {
    return true;
  }

  if (/^(www\.)?devzore\.com(\/|$|\?|#)/i.test(raw)) {
    return true;
  }

  if (/^https?:\/\//i.test(raw)) {
    try {
      return SITE_HOSTS.has(new URL(raw).hostname.toLowerCase());
    } catch {
      return false;
    }
  }

  // Relative paths such as "blog/post" (no scheme)
  return !/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^[^/]+\.[a-z]{2,}(\/|$)/i.test(raw);
};

/*
 * Internal links become site-relative ("/path?query#hash").
 * External links are returned unchanged.
 */
export const normalizeHref = (href = "") => {
  const raw = String(href || "").trim();

  if (!raw || SAFE_SCHEMES.test(raw)) {
    return raw;
  }

  if (!isInternalHref(raw)) {
    return raw;
  }

  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }

  if (raw.startsWith("?")) {
    return `/${raw}`;
  }

  let absolute = raw;

  if (raw.startsWith("//")) {
    absolute = `https:${raw}`;
  } else if (/^(www\.)?devzore\.com/i.test(raw)) {
    absolute = `https://${raw}`;
  } else if (!/^https?:\/\//i.test(raw)) {
    // "blog/post" -> "/blog/post"
    return `/${raw.replace(/^\.?\/*/, "")}`;
  }

  try {
    const url = new URL(absolute);
    return `${url.pathname || "/"}${url.search}${url.hash}`;
  } catch {
    return raw;
  }
};

/*
 * Attributes a link must render with:
 * - internal: relative href, no target, no rel
 * - external (http/https): target=_blank rel="noopener noreferrer"
 * - mailto/tel: no target/rel
 */
export const getLinkAttributes = (href = "") => {
  const normalized = normalizeHref(href);

  if (!normalized) {
    return { href: normalized, target: null, rel: null };
  }

  if (isInternalHref(normalized) || SAFE_SCHEMES.test(normalized)) {
    return { href: normalized, target: null, rel: null };
  }

  if (/^https?:\/\//i.test(normalized)) {
    return { href: normalized, target: "_blank", rel: "noopener noreferrer" };
  }

  return { href: normalized, target: null, rel: null };
};

/*
 * Normalizes what an author types in the "Insert link" box.
 */
export const normalizeLinkInput = (value = "") => {
  const url = String(value || "").trim();

  if (!url) {
    return "";
  }

  if (
    url.startsWith("/") ||
    url.startsWith("#") ||
    /^mailto:/i.test(url) ||
    /^tel:/i.test(url) ||
    /^https?:\/\//i.test(url)
  ) {
    return normalizeHref(url);
  }

  if (/^[^\s/]+\.[a-z]{2,}/i.test(url)) {
    return normalizeHref(`https://${url}`);
  }

  return normalizeHref(`/${url.replace(/^\/+/, "")}`);
};

// ======================================================
// HTML NORMALIZATION
// ======================================================

const canUseDom = () =>
  typeof window !== "undefined" && typeof DOMParser !== "undefined";

/*
 * Applied when a post is loaded into the editor and again
 * before saving:
 * - internal links: relative href, no target/rel (removes
 *   the legacy rel="nofollow" target="_blank")
 * - external links: target=_blank rel="noopener noreferrer"
 * - images: lazy loading, async decoding, legacy
 *   data-public-id removed
 */
export const normalizeContentHtml = (html = "") => {
  if (!html || !canUseDom()) {
    return html || "";
  }

  try {
    const doc = new DOMParser().parseFromString(html, "text/html");

    doc.querySelectorAll("a[href]").forEach((anchor) => {
      const { href, target, rel } = getLinkAttributes(anchor.getAttribute("href"));

      anchor.setAttribute("href", href);

      if (target) {
        anchor.setAttribute("target", target);
      } else {
        anchor.removeAttribute("target");
      }

      if (rel) {
        anchor.setAttribute("rel", rel);
      } else {
        anchor.removeAttribute("rel");
      }
    });

    doc.querySelectorAll("img").forEach((image) => {
      image.removeAttribute("data-public-id");
      image.setAttribute("loading", "lazy");
      image.setAttribute("decoding", "async");
    });

    return doc.body.innerHTML;
  } catch (error) {
    console.error("Content normalization error:", error);
    return html;
  }
};

// ======================================================
// TEXT / READING TIME
// ======================================================

export const htmlToText = (html = "") => {
  if (!html) {
    return "";
  }

  if (canUseDom()) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  }

  return String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

export const countWords = (text = "") =>
  String(text || "").trim().split(/\s+/).filter(Boolean).length;

export const getReadingTime = (words = 0) =>
  Math.max(1, Math.ceil((Number(words) || 0) / WORDS_PER_MINUTE));

/*
 * Structural facts used by the SEO checklist.
 */
export const analyzeContent = (html = "") => {
  const empty = {
    text: "",
    words: 0,
    firstParagraph: "",
    h2s: [],
    internalLinks: 0,
    externalLinks: 0,
    images: 0,
    imagesMissingAlt: 0,
  };

  if (!html || !canUseDom()) {
    return empty;
  }

  const doc = new DOMParser().parseFromString(html, "text/html");
  const text = (doc.body.textContent || "").replace(/\s+/g, " ").trim();

  const firstParagraph =
    Array.from(doc.querySelectorAll("p"))
      .map((p) => (p.textContent || "").trim())
      .find(Boolean) || "";

  let internalLinks = 0;
  let externalLinks = 0;

  doc.querySelectorAll("a[href]").forEach((anchor) => {
    const href = anchor.getAttribute("href") || "";

    if (SAFE_SCHEMES.test(href)) {
      return;
    }

    if (isInternalHref(href)) {
      internalLinks += 1;
    } else {
      externalLinks += 1;
    }
  });

  const images = Array.from(doc.querySelectorAll("img"));

  return {
    text,
    words: countWords(text),
    firstParagraph,
    h2s: Array.from(doc.querySelectorAll("h2")).map((h) => (h.textContent || "").trim()),
    internalLinks,
    externalLinks,
    images: images.length,
    imagesMissingAlt: images.filter((img) => !(img.getAttribute("alt") || "").trim()).length,
  };
};

// ======================================================
// KEYWORDS
// ======================================================

export const parseKeywords = (value) => {
  const list = Array.isArray(value) ? value : String(value || "").split(",");
  const seen = new Set();

  return list
    .map((keyword) => String(keyword || "").trim().replace(/\s+/g, " "))
    .filter((keyword) => {
      const key = keyword.toLowerCase();

      if (!keyword || seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
};

export const includesKeyword = (haystack = "", keyword = "") => {
  const needle = String(keyword || "").trim().toLowerCase();

  if (!needle) {
    return false;
  }

  return String(haystack || "").toLowerCase().includes(needle);
};

// ======================================================
// URL VALIDATION
// ======================================================

export const isAbsoluteHttpUrl = (value = "", { httpsOnly = false } = {}) => {
  try {
    const url = new URL(String(value || "").trim());
    return httpsOnly ? url.protocol === "https:" : /^https?:$/.test(url.protocol);
  } catch {
    return false;
  }
};

// ======================================================
// DATES
// ======================================================

export const toDateTimeLocalValue = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return local.toISOString().slice(0, 16);
};

export const getPostPublicUrl = (slug = "") =>
  `${SITE_ORIGIN}${BLOG_BASE_PATH}/${String(slug || "").trim() || "your-post-slug"}`;

export const truncateText = (value = "", max = 160) => {
  const text = String(value || "").trim();

  if (text.length <= max) {
    return text;
  }

  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
};
