import api, { getApiBaseUrl } from "./api";

// ======================================================
// MEDIA SERVICE
// ======================================================
//
// Images are stored in MongoDB as WebP and served from
// GET {API}/media/:id.
//
//   POST   /media          multipart (image, alt?)  -> 201 { data: media }
//   GET    /media          ?page&limit&search       -> { data: media[], pagination }
//   PATCH  /media/:id      { alt }                  -> { data: media }
//   DELETE /media/:id                               -> { success }
//                          409 { code: "MEDIA_IN_USE", usedBy: [{ _id, title, slug }] }
//
// media = { id, url, width, height, size, mimeType, alt, filename, createdAt }
// ======================================================

export const MEDIA_MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB

export const MEDIA_ACCEPT =
  "image/jpeg,image/png,image/webp,image/avif,image/gif,image/tiff";

const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/tiff",
]);

const SUPPORTED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "avif",
  "gif",
  "tif",
  "tiff",
]);

// ======================================================
// HELPERS
// ======================================================

const getExtension = (name = "") => {
  const match = String(name).toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : "";
};

export const formatFileSize = (bytes) => {
  const size = Number(bytes);

  if (bytes === null || bytes === undefined || !Number.isFinite(size)) {
    return "";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

/*
 * Human readable alt text suggestion from a file name:
 * "my-cover_image.final.png" -> "my cover image final"
 */
export const altFromFileName = (fileName = "") => {
  return String(fileName)
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

/*
 * Extracts the media id from an URL such as
 * https://api-host/api/media/665f0c... (also relative URLs).
 */
export const getMediaIdFromUrl = (value = "") => {
  const raw = String(value || "").trim();

  if (!raw) {
    return "";
  }

  const match = raw.match(/\/media\/([A-Za-z0-9_-]+)(?:[/?#]|$)/);

  return match ? match[1] : "";
};

export const buildMediaUrl = (id) => {
  const cleanId = String(id || "").trim();

  if (!cleanId) {
    return "";
  }

  return `${getApiBaseUrl()}/media/${encodeURIComponent(cleanId)}`;
};

export const normalizeMedia = (raw) => {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const id = String(raw.id || raw._id || raw.publicId || "").trim();
  const url = String(raw.url || "").trim() || buildMediaUrl(id);

  if (!id && !url) {
    return null;
  }

  return {
    id: id || getMediaIdFromUrl(url),
    url,
    width: Number(raw.width) || null,
    height: Number(raw.height) || null,
    size: Number(raw.size) || null,
    mimeType: raw.mimeType || "image/webp",
    alt: typeof raw.alt === "string" ? raw.alt : "",
    filename: raw.filename || raw.originalName || "",
    createdAt: raw.createdAt || null,
  };
};

/*
 * Converts an axios error into an Error carrying the
 * server message, status, code and usedBy (409).
 */
const toMediaError = (error, fallbackMessage) => {
  const data = error?.response?.data || null;

  const message =
    data?.message ||
    (error?.code === "ERR_CANCELED" ? "Upload cancelled." : "") ||
    error?.message ||
    fallbackMessage;

  const mediaError = new Error(message);

  mediaError.status = error?.response?.status || error?.status || null;
  mediaError.code = data?.code || error?.code || null;
  mediaError.usedBy = Array.isArray(data?.usedBy) ? data.usedBy : [];
  mediaError.data = data;
  mediaError.cancelled = error?.code === "ERR_CANCELED";

  return mediaError;
};

// ======================================================
// VALIDATION
// ======================================================

export const validateImageFile = (file) => {
  if (!file) {
    throw new Error("Please select an image.");
  }

  const isBlob = typeof Blob !== "undefined" && file instanceof Blob;

  if (!isBlob) {
    throw new Error("Invalid image file.");
  }

  const type = String(file.type || "").trim().toLowerCase();
  const extension = getExtension(file.name);

  if (type === "image/svg+xml" || extension === "svg") {
    throw new Error(
      "SVG images are not supported. Use JPG, PNG, WebP, AVIF, GIF or TIFF."
    );
  }

  const typeAllowed = type ? SUPPORTED_MIME_TYPES.has(type) : false;
  const extensionAllowed = !type && SUPPORTED_EXTENSIONS.has(extension);

  if (!typeAllowed && !extensionAllowed) {
    throw new Error(
      "Unsupported image format. Use JPG, PNG, WebP, AVIF, GIF or TIFF."
    );
  }

  if (!file.size) {
    throw new Error("The selected image is empty.");
  }

  if (file.size > MEDIA_MAX_FILE_SIZE) {
    throw new Error(
      `Image must be ${formatFileSize(MEDIA_MAX_FILE_SIZE)} or smaller (selected: ${formatFileSize(file.size)}).`
    );
  }

  return true;
};

export const isImageFile = (file) => {
  if (!file) {
    return false;
  }

  const type = String(file.type || "").toLowerCase();

  if (type.startsWith("image/")) {
    return true;
  }

  return SUPPORTED_EXTENSIONS.has(getExtension(file.name));
};

// ======================================================
// UPLOAD
// ======================================================

/*
 * Legacy endpoint fallback (POST /upload/image) used only
 * when POST /media is not deployed yet (404).
 */
const uploadViaLegacyEndpoint = async (formData, config) => {
  const response = await api.post("/upload/image", formData, config);
  const data = response?.data;

  if (!data?.success || !data?.url) {
    throw new Error(data?.message || "Image upload failed.");
  }

  return normalizeMedia({
    id: data.publicId || getMediaIdFromUrl(data.url),
    url: data.url,
    width: data.width,
    height: data.height,
    size: data.size,
    mimeType: "image/webp",
    alt: formData.get("alt") || "",
    filename: data.filename || "",
    createdAt: new Date().toISOString(),
  });
};

/**
 * Uploads one image.
 *
 * @param {File|Blob} file
 * @param {{ alt?: string, onProgress?: (percent:number)=>void, signal?: AbortSignal }} options
 * @returns {Promise<{id,url,width,height,size,mimeType,alt,filename,createdAt}>}
 */
export const uploadMedia = async (file, options = {}) => {
  const { alt = "", onProgress, signal } = options;

  validateImageFile(file);

  const formData = new FormData();
  formData.append("image", file, file.name || "image");

  const cleanAlt = String(alt || "").trim();

  if (cleanAlt) {
    formData.append("alt", cleanAlt.slice(0, 250));
  }

  const config = {
    signal,
    onUploadProgress: (event) => {
      if (typeof onProgress !== "function") {
        return;
      }

      const total = event.total || file.size || 0;

      if (!total) {
        return;
      }

      // Reserve the last percent for server-side processing.
      const percent = Math.min(99, Math.round((event.loaded / total) * 100));

      onProgress(percent);
    },
  };

  try {
    let media;

    try {
      const response = await api.post("/media", formData, config);
      const data = response?.data;

      if (data?.success === false) {
        throw new Error(data?.message || "Image upload failed.");
      }

      media = normalizeMedia(data?.data || data?.media || data);
    } catch (error) {
      if (error?.response?.status === 404) {
        media = await uploadViaLegacyEndpoint(formData, config);
      } else {
        throw error;
      }
    }

    if (!media?.url) {
      throw new Error("The server did not return an image URL.");
    }

    if (typeof onProgress === "function") {
      onProgress(100);
    }

    return media;
  } catch (error) {
    throw toMediaError(error, "Image upload failed.");
  }
};

// ======================================================
// LIST
// ======================================================

export const listMedia = async ({
  page = 1,
  limit = 24,
  search = "",
  signal,
} = {}) => {
  try {
    const params = {
      page: Math.max(1, Math.floor(Number(page) || 1)),
      limit: Math.min(100, Math.max(1, Math.floor(Number(limit) || 24))),
    };

    const cleanSearch = String(search || "").trim();

    if (cleanSearch) {
      params.search = cleanSearch;
    }

    const response = await api.get("/media", { params, signal });
    const data = response?.data || {};

    const rawItems = Array.isArray(data.data)
      ? data.data
      : Array.isArray(data.media)
        ? data.media
        : Array.isArray(data)
          ? data
          : [];

    const items = rawItems.map(normalizeMedia).filter(Boolean);

    const pagination = {
      total: Number(data?.pagination?.total) || items.length,
      page: Number(data?.pagination?.page) || params.page,
      pages: Math.max(1, Number(data?.pagination?.pages) || 1),
      limit: Number(data?.pagination?.limit) || params.limit,
    };

    return { items, pagination };
  } catch (error) {
    throw toMediaError(error, "Failed to load the media library.");
  }
};

// ======================================================
// UPDATE ALT
// ======================================================

export const updateMediaAlt = async (id, alt = "") => {
  const cleanId = String(id || "").trim();

  if (!cleanId) {
    throw new Error("Media ID is required.");
  }

  try {
    const response = await api.patch(`/media/${encodeURIComponent(cleanId)}`, {
      alt: String(alt || "").trim().slice(0, 250),
    });

    const data = response?.data;

    if (data?.success === false) {
      throw new Error(data?.message || "Failed to update alt text.");
    }

    return normalizeMedia(data?.data || data);
  } catch (error) {
    throw toMediaError(error, "Failed to update alt text.");
  }
};

// ======================================================
// DELETE
// ======================================================

/*
 * Throws an error with code "MEDIA_IN_USE" and a
 * populated `usedBy` array when a post still references
 * the image (HTTP 409).
 */
export const deleteMedia = async (idOrUrl) => {
  const raw = String(idOrUrl || "").trim();
  const id = getMediaIdFromUrl(raw) || raw;

  if (!id) {
    throw new Error("Media ID is required.");
  }

  try {
    const response = await api.delete(`/media/${encodeURIComponent(id)}`);
    const data = response?.data;

    if (data?.success === false) {
      throw new Error(data?.message || "Failed to delete image.");
    }

    return data;
  } catch (error) {
    const mediaError = toMediaError(error, "Failed to delete image.");

    if (mediaError.status === 409 && !mediaError.code) {
      mediaError.code = "MEDIA_IN_USE";
    }

    throw mediaError;
  }
};

// ======================================================
// EXPORT
// ======================================================

const mediaService = {
  MEDIA_MAX_FILE_SIZE,
  MEDIA_ACCEPT,
  validateImageFile,
  isImageFile,
  uploadMedia,
  listMedia,
  updateMediaAlt,
  updateAlt: updateMediaAlt,
  deleteMedia,
  remove: deleteMedia,
  normalizeMedia,
  getMediaIdFromUrl,
  buildMediaUrl,
  formatFileSize,
  altFromFileName,
};

export default mediaService;
