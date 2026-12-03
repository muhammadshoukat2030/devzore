import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
} from "lucide-react";

import mediaService, {
  MEDIA_ACCEPT,
  MEDIA_MAX_FILE_SIZE,
  altFromFileName,
  formatFileSize,
  isImageFile,
} from "../../services/mediaService";

const PAGE_SIZE = 24;

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/**
 * Media library grid: search, upload (button / drag & drop),
 * pick, edit alt text and delete.
 *
 * mode "page"   -> full page manager (no pick button)
 * mode "picker" -> shows a "Use image" button calling onSelect(media)
 */
const MediaLibrary = ({
  mode = "page",
  onSelect,
  selectLabel = "Use this image",
  className = "",
}) => {
  const fileInputRef = useRef(null);
  const dragDepthRef = useRef(0);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState({
    key: "",
    items: [],
    pagination: { total: 0, page: 1, pages: 1, limit: PAGE_SIZE },
    error: "",
  });

  const [uploadedItems, setUploadedItems] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [dragOver, setDragOver] = useState(false);

  const [selectedId, setSelectedId] = useState("");
  const [altDrafts, setAltDrafts] = useState({});
  const [savingAlt, setSavingAlt] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [inUse, setInUse] = useState(null);
  const [copiedId, setCopiedId] = useState("");

  const queryKey = `${page}|${search}|${reloadKey}`;
  const loading = result.key !== queryKey;

  // --------------------------------------------------
  // Debounced search
  // --------------------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // --------------------------------------------------
  // Load page
  // --------------------------------------------------

  useEffect(() => {
    const controller = new AbortController();
    const key = `${page}|${search}|${reloadKey}`;

    mediaService
      .listMedia({ page, limit: PAGE_SIZE, search, signal: controller.signal })
      .then(({ items, pagination }) => {
        setResult({ key, items, pagination, error: "" });
      })
      .catch((error) => {
        if (error?.cancelled || controller.signal.aborted) {
          return;
        }

        setResult((previous) => ({
          ...previous,
          key,
          error: error?.message || "Failed to load the media library.",
        }));
      });

    return () => controller.abort();
  }, [page, search, reloadKey]);

  // --------------------------------------------------
  // Derived list (uploads from this session first)
  // --------------------------------------------------

  const items = useMemo(() => {
    if (page !== 1 || search) {
      return result.items;
    }

    const seen = new Set();
    const merged = [];

    [...uploadedItems, ...result.items].forEach((item) => {
      if (!item?.id || seen.has(item.id)) return;
      seen.add(item.id);
      merged.push(item);
    });

    return merged;
  }, [page, search, result.items, uploadedItems]);

  const selected = useMemo(
    () => items.find((item) => item.id === selectedId) || null,
    [items, selectedId]
  );

  const altValue = selected
    ? (altDrafts[selected.id] ?? selected.alt ?? "")
    : "";

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  const replaceItem = useCallback((updated) => {
    if (!updated?.id) return;

    setResult((previous) => ({
      ...previous,
      items: previous.items.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
    }));

    setUploadedItems((previous) =>
      previous.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
    );
  }, []);

  // --------------------------------------------------
  // Upload
  // --------------------------------------------------

  const uploadFiles = useCallback(
    async (fileList) => {
      const files = Array.from(fileList || []).filter(isImageFile);

      if (files.length === 0) {
        toast.error("Drop JPG, PNG, WebP, AVIF, GIF or TIFF images.");
        return;
      }

      let lastUploaded = null;

      for (const file of files) {
        const key = `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

        setUploads((previous) => [...previous, { key, name: file.name, progress: 0, error: "" }]);

        try {
          const media = await mediaService.uploadMedia(file, {
            alt: altFromFileName(file.name),
            onProgress: (progress) =>
              setUploads((previous) =>
                previous.map((upload) => (upload.key === key ? { ...upload, progress } : upload))
              ),
          });

          lastUploaded = media;

          setUploadedItems((previous) => [media, ...previous.filter((item) => item.id !== media.id)]);
          setUploads((previous) => previous.filter((upload) => upload.key !== key));
        } catch (error) {
          setUploads((previous) =>
            previous.map((upload) =>
              upload.key === key
                ? { ...upload, error: error?.message || "Upload failed." }
                : upload
            )
          );

          toast.error(`${file.name}: ${error?.message || "Upload failed."}`);
        }
      }

      if (lastUploaded) {
        toast.success(
          files.length > 1 ? "Images uploaded and converted to WebP." : "Image uploaded and converted to WebP."
        );

        setSelectedId(lastUploaded.id);
        setSearchInput("");
        setSearch("");
        setPage(1);
      }
    },
    []
  );

  const handleFileInput = (event) => {
    const files = event.target.files;
    uploadFiles(files);
    event.target.value = "";
  };

  const dismissUpload = (key) => {
    setUploads((previous) => previous.filter((upload) => upload.key !== key));
  };

  // --------------------------------------------------
  // Drag & drop
  // --------------------------------------------------

  const hasFiles = (event) => Array.from(event.dataTransfer?.types || []).includes("Files");

  const handleDragEnter = (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current += 1;
    setDragOver(true);
  };

  const handleDragOver = (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event) => {
    if (!hasFiles(event)) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setDragOver(false);
    }
  };

  const handleDrop = (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragOver(false);
    uploadFiles(event.dataTransfer.files);
  };

  // --------------------------------------------------
  // Alt text
  // --------------------------------------------------

  const handleSaveAlt = async () => {
    if (!selected) return;

    try {
      setSavingAlt(true);
      const updated = await mediaService.updateMediaAlt(selected.id, altValue);
      replaceItem(updated || { ...selected, alt: altValue.trim() });
      setAltDrafts((previous) => {
        const next = { ...previous };
        delete next[selected.id];
        return next;
      });
      toast.success("Alt text saved.");
    } catch (error) {
      toast.error(error?.message || "Failed to save alt text.");
    } finally {
      setSavingAlt(false);
    }
  };

  // --------------------------------------------------
  // Delete
  // --------------------------------------------------

  const handleDelete = async (item) => {
    if (!item?.id) return;

    const confirmed = window.confirm(
      `Delete "${item.filename || item.id}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      setInUse(null);
      await mediaService.deleteMedia(item.id);

      setUploadedItems((previous) => previous.filter((media) => media.id !== item.id));
      setResult((previous) => ({
        ...previous,
        items: previous.items.filter((media) => media.id !== item.id),
      }));

      if (selectedId === item.id) {
        setSelectedId("");
      }

      toast.success("Image deleted.");
      reload();
    } catch (error) {
      if (error?.code === "MEDIA_IN_USE") {
        setInUse({ id: item.id, usedBy: error.usedBy || [] });
        setSelectedId(item.id);
        toast.error("This image is still used by a post.");
      } else {
        toast.error(error?.message || "Failed to delete image.");
      }
    } finally {
      setDeletingId("");
    }
  };

  // --------------------------------------------------
  // Copy URL
  // --------------------------------------------------

  const handleCopy = async (item) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(""), 1500);
    } catch {
      toast.error("Could not copy the URL.");
    }
  };

  const pagination = result.pagination;

  return (
    <div
      className={`relative flex min-h-0 flex-col gap-3 ${className}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={MEDIA_ACCEPT}
        multiple
        className="hidden"
        onChange={handleFileInput}
      />

      {/* Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by file name or alt text..."
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#0796A8] focus:ring-2 focus:ring-[#0796A8]/15"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] text-slate-400 sm:inline">
            {pagination.total} image{pagination.total === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#071923] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b2633]"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Upload
          </button>
        </div>
      </div>

      {/* Upload progress */}
      {uploads.length > 0 && (
        <div className="space-y-1.5">
          {uploads.map((upload) => (
            <div
              key={upload.key}
              className={`rounded-lg border px-3 py-2 text-[11px] ${
                upload.error ? "border-red-200 bg-red-50 text-red-700" : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{upload.name}</span>
                {upload.error ? (
                  <button
                    type="button"
                    onClick={() => dismissUpload(upload.key)}
                    className="shrink-0 font-semibold underline"
                  >
                    Dismiss
                  </button>
                ) : (
                  <span className="shrink-0 tabular-nums">
                    {upload.progress >= 99 ? "Converting to WebP..." : `${upload.progress}%`}
                  </span>
                )}
              </div>
              {upload.error ? (
                <p className="mt-1">{upload.error}</p>
              ) : (
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#0796A8] transition-all"
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Grid */}
        <div className="min-h-[260px] min-w-0">
          {result.error && !loading ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-xs text-red-700">
              <AlertTriangle className="h-5 w-5" />
              <p>{result.error}</p>
              <button type="button" onClick={reload} className="font-semibold underline">
                Try again
              </button>
            </div>
          ) : loading && items.length === 0 ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, index) => (
                <div key={index} className="aspect-square animate-pulse rounded-lg bg-slate-200/70" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-full min-h-[220px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 hover:border-[#0796A8] hover:text-[#0796A8]"
            >
              <ImageIcon className="h-7 w-7" />
              <span className="font-semibold">{search ? "No images match your search." : "No images yet."}</span>
              <span>
                Click or drop images here (max {formatFileSize(MEDIA_MAX_FILE_SIZE)}). They are resized to
                1600px and converted to WebP.
              </span>
            </button>
          ) : (
            <div
              className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 ${
                loading ? "opacity-60" : ""
              }`}
            >
              {items.map((item) => {
                const isSelected = item.id === selectedId;

                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setInUse(null);
                    }}
                    onDoubleClick={() => {
                      if (mode === "picker" && onSelect) onSelect(item);
                    }}
                    title={item.alt || item.filename || item.id}
                    className={`group relative aspect-square overflow-hidden rounded-lg border bg-slate-100 text-left transition ${
                      isSelected
                        ? "border-[#0796A8] ring-2 ring-[#0796A8]/40"
                        : "border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.alt || ""}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    {!item.alt && (
                      <span className="absolute left-1 top-1 rounded bg-amber-500/90 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        No alt
                      </span>
                    )}
                    {isSelected && (
                      <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0796A8] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1 pt-4 text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                      {item.width && item.height ? `${item.width}×${item.height} · ` : ""}
                      {formatFileSize(item.size)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="text-slate-500">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.pages || loading}
                onClick={() => setPage((value) => Math.min(pagination.pages, value + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Details */}
        <aside className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
          {!selected ? (
            <div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-2 text-center text-slate-400">
              <ImageIcon className="h-6 w-6" />
              <p>Select an image to see details, edit alt text or delete it.</p>
              <p className="text-[10px]">Tip: drag & drop files anywhere in this panel to upload.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <img
                  src={selected.url}
                  alt={selected.alt || ""}
                  className="mx-auto max-h-48 w-auto object-contain"
                />
              </div>

              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11px]">
                <dt className="text-slate-400">File</dt>
                <dd className="truncate font-medium text-slate-700" title={selected.filename}>
                  {selected.filename || "—"}
                </dd>
                <dt className="text-slate-400">Size</dt>
                <dd className="text-slate-700">
                  {selected.width && selected.height ? `${selected.width}×${selected.height}px · ` : ""}
                  {formatFileSize(selected.size) || "—"}
                </dd>
                <dt className="text-slate-400">Type</dt>
                <dd className="text-slate-700">{selected.mimeType || "image/webp"}</dd>
                {selected.createdAt && (
                  <>
                    <dt className="text-slate-400">Added</dt>
                    <dd className="text-slate-700">{formatDate(selected.createdAt)}</dd>
                  </>
                )}
              </dl>

              <div>
                <label htmlFor="media-alt" className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Alt text
                </label>
                <textarea
                  id="media-alt"
                  rows={2}
                  maxLength={250}
                  value={altValue}
                  onChange={(event) =>
                    setAltDrafts((previous) => ({ ...previous, [selected.id]: event.target.value }))
                  }
                  placeholder="Describe the image for screen readers and search engines"
                  className="w-full resize-none rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#0796A8] focus:ring-2 focus:ring-[#0796A8]/15"
                />
                <button
                  type="button"
                  onClick={handleSaveAlt}
                  disabled={savingAlt || altValue.trim() === (selected.alt || "").trim()}
                  className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  {savingAlt ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                  Save alt text
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  readOnly
                  value={selected.url}
                  onFocus={(event) => event.target.select()}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(selected)}
                  title="Copy URL"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                  {copiedId === selected.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>

              {inUse?.id === selected.id && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-800">
                  <p className="font-semibold">Cannot delete: used by {inUse.usedBy.length || "a"} post(s).</p>
                  {inUse.usedBy.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      {inUse.usedBy.map((post) => (
                        <li key={post._id || post.slug}>
                          <Link to={`/admin/posts/edit/${post._id}`} className="underline">
                            {post.title || post.slug}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-1">Remove the image from those posts first.</p>
                </div>
              )}

              <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3">
                {mode === "picker" && onSelect && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelect({ ...selected, alt: altValue.trim() || selected.alt || "" })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0796A8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#068596]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {selectLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(selected)}
                  disabled={deletingId === selected.id}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {deletingId === selected.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete permanently
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {dragOver && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-xl border-2 border-dashed border-[#0796A8] bg-[#0796A8]/10 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#07899a] shadow">
            <UploadCloud className="h-4 w-4" />
            Drop images to upload
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaLibrary;
