// ======================================================
// MEDIA URL HELPERS
// ------------------------------------------------------
// Every blog image is served by the API from MongoDB:
//
//   /api/media/<mongoId>          uploaded WebP image
//   /api/media/legacy/<oldFileId> image from the old storage,
//                                 imported once into MongoDB
//
// Older posts still store links in older formats
// (/api/upload/image/<id> or a plain file link). These
// helpers turn any of them into a direct media URL so
// the browser never follows a redirect.
// ======================================================

const MONGO_ID = /^[a-f0-9]{24}$/i;
const FILE_ID = /^[a-zA-Z0-9_-]{20,64}$/;

/**
 * Returns the stored image id inside a URL, or "".
 */
export const getStoredImageId = (value = "") => {
  if (!value || typeof value !== "string") {
    return "";
  }

  const url = value.trim();

  const patterns = [
    /\/api\/media\/legacy\/([a-zA-Z0-9_-]+)/i,
    /\/api\/media\/([a-f0-9]{24})(?:[/?#]|$)/i,
    /\/api\/upload\/image\/([a-zA-Z0-9_-]+)/i,
    /\/file\/d\/([a-zA-Z0-9_-]+)/i,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);

    if (match?.[1]) {
      return match[1];
    }
  }

  // Old file links of the form ...?id=<fileId>
  if (/^https?:\/\/[^/]*\.google(?:usercontent)?\.com\//i.test(url)) {
    const query = url.match(/[?&]id=([a-zA-Z0-9_-]+)/i);

    if (query?.[1]) {
      return query[1];
    }
  }

  return "";
};

/**
 * Builds the direct media URL for a stored image id.
 */
export const buildMediaUrl = (id, apiBase = "") => {
  if (!id) {
    return "";
  }

  const base = String(apiBase || "").replace(/\/+$/, "");

  if (MONGO_ID.test(id)) {
    return `${base}/api/media/${id}`;
  }

  if (FILE_ID.test(id)) {
    return `${base}/api/media/legacy/${encodeURIComponent(id)}`;
  }

  return "";
};

/**
 * Normalizes any stored image reference for the current
 * environment's API. External image URLs are returned as-is.
 */
export const normalizeMediaUrl = (value = "", apiBase = "") => {
  if (!value || typeof value !== "string") {
    return "";
  }

  const url = value.trim();

  if (!url || url.startsWith("blob:") || url.startsWith("data:")) {
    return url;
  }

  const id = getStoredImageId(url);

  if (id) {
    return buildMediaUrl(id, apiBase) || url;
  }

  return url;
};
