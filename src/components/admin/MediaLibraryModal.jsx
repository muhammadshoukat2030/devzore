import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import MediaLibrary from "./MediaLibrary";

/**
 * Modal wrapper around <MediaLibrary mode="picker">.
 * Calls onSelect(media) then the parent decides whether to close.
 */
const MediaLibraryModal = ({
  open,
  onClose,
  onSelect,
  title = "Media Library",
  selectLabel = "Use this image",
}) => {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-t-2xl bg-slate-50 shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-[#071923]">{title}</h2>
            <p className="text-[11px] text-slate-500">
              Pick an image, or upload new ones (auto-resized and converted to WebP).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media library"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <MediaLibrary mode="picker" onSelect={onSelect} selectLabel={selectLabel} />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default MediaLibraryModal;
