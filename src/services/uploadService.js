import mediaService, {
  buildMediaUrl,
  deleteMedia,
  formatFileSize,
  uploadMedia,
  validateImageFile,
} from "./mediaService";

// ======================================================
// UPLOAD SERVICE (compatibility layer)
// ======================================================
//
// Images are stored by the backend in MongoDB as WebP and
// served from GET {API}/media/:id. The server resizes and
// converts every upload, so no browser-side compression is
// performed here.
//
// New code should use ./mediaService directly. This module
// keeps the historical function names working.
// ======================================================

const validateImage = (file) => validateImageFile(file);

/**
 * Uploads an image to POST /media.
 *
 * Returns the legacy shape used by older callers:
 * { success, url, publicId, fileId, id, width, height, size, format, mimeType, alt, filename, previewUrl }
 * `publicId` is the media id (stored as coverImagePublicId).
 */
const uploadImage = async (file, options = {}) => {
  const media = await uploadMedia(file, options);

  return {
    success: true,
    id: media.id,
    publicId: media.id,
    fileId: media.id,
    url: media.url,
    publicUrl: media.url,
    stableUrl: media.url,
    previewUrl: media.url,
    width: media.width,
    height: media.height,
    size: media.size,
    format: "webp",
    mimeType: media.mimeType || "image/webp",
    alt: media.alt || "",
    filename: media.filename || "",
    createdAt: media.createdAt,
    media,
  };
};

/**
 * Deletes a media item by id or media URL.
 * Rejects with code "MEDIA_IN_USE" (409) when a post still uses it.
 */
const deleteImage = (publicIdOrUrl) => deleteMedia(publicIdOrUrl);

const createPreviewUrl = (file) => {
  if (!file) {
    return "";
  }

  return URL.createObjectURL(file);
};

const revokePreviewUrl = (url) => {
  if (url && typeof url === "string" && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
};

/*
 * Image URLs are now stored as-is (absolute /media/:id URLs
 * returned by the server). Kept for backward compatibility.
 */
const resolveImageUrl = (value) => String(value || "").trim();

const getStableImageUrl = (data) => {
  if (!data) {
    return "";
  }

  if (typeof data === "string") {
    return resolveImageUrl(data);
  }

  if (data.url) {
    return resolveImageUrl(data.url);
  }

  const id = data.id || data.publicId || data.fileId;

  return id ? buildMediaUrl(id) : "";
};

const createBackendImageUrl = (id) => buildMediaUrl(id);

const uploadService = {
  validateImage,
  uploadImage,
  deleteImage,
  createPreviewUrl,
  revokePreviewUrl,
  resolveImageUrl,
  getStableImageUrl,
  createBackendImageUrl,
  formatFileSize,
  getMediaIdFromUrl: mediaService.getMediaIdFromUrl,
};

export default uploadService;
