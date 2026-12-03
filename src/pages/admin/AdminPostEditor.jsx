import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  ArrowLeft,
  Bold,
  CalendarClock,
  CheckCircle2,
  Clock,
  Code,
  Code2,
  ExternalLink,
  FileText,
  Heading2,
  Heading3,
  Heading4,
  ImageIcon,
  ImagePlus,
  Images,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RefreshCw,
  RemoveFormatting,
  Save,
  SearchCheck,
  Send,
  Star,
  Strikethrough,
  Tag,
  Type,
  Undo2,
  UploadCloud,
  X,
} from "lucide-react";

import postService from "../../services/postService";
import categoryService from "../../services/categoryService";
import mediaService, {
  MEDIA_ACCEPT,
  altFromFileName,
  getMediaIdFromUrl,
  isImageFile,
} from "../../services/mediaService";
import ChipsInput from "../../components/admin/ChipsInput";
import MediaLibraryModal from "../../components/admin/MediaLibraryModal";
import PostSeoPanel from "../../components/admin/PostSeoPanel";
import { MediaImage, SmartLink } from "../../components/admin/tiptapExtensions";
import {
  analyzeContent,
  cleanSlugInput,
  finalizeSlug,
  generateSlug,
  getPostPublicUrl,
  getReadingTime,
  isAbsoluteHttpUrl,
  normalizeContentHtml,
  normalizeLinkInput,
  parseKeywords,
  toDateTimeLocalValue,
} from "../../components/admin/editorUtils";

// ======================================================
// CONSTANTS
// ======================================================

const { SEO_LIMITS } = postService;

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft", icon: FileText },
  { value: "published", label: "Published", icon: Send },
  { value: "scheduled", label: "Scheduled", icon: CalendarClock },
];

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  coverImage: "",
  coverImagePublicId: "",
  coverImageAlt: "",
  category: "",
  status: "draft",
  scheduledAt: "",
  featured: false,
  tags: [],
  seoTitle: "",
  seoDescription: "",
  seoKeywords: [],
  canonicalUrl: "",
  ogImage: "",
  noindex: false,
  directAnswer: "",
  faqs: [],
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#0796A8] focus:ring-4 focus:ring-[#0796A8]/10";

const makeKey = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const extractPost = (response) =>
  response?.data?.post || response?.post || response?.data || response || null;

const extractList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.categories)) return response.data.categories;
  if (Array.isArray(response?.categories)) return response.categories;
  return [];
};

const getErrorMessage = (error, fallback = "Failed to save post.") => {
  const data = error?.response?.data;

  if (data?.message) return data.message;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((item) => item?.msg || item?.message || "Validation error").join(", ");
  }

  return error?.message || fallback;
};

/*
 * Converts a post returned by the API into editor form state.
 */
const postToForm = (post) => ({
  title: post.title || "",
  slug: post.slug || "",
  excerpt: post.excerpt || "",
  coverImage: post.coverImage || "",
  coverImagePublicId: post.coverImagePublicId || getMediaIdFromUrl(post.coverImage) || "",
  coverImageAlt: post.coverImageAlt || "",
  category: post.category?._id || post.category?.id || post.category || "",
  status: ["draft", "published", "scheduled"].includes(post.status) ? post.status : "draft",
  scheduledAt: toDateTimeLocalValue(post.scheduledAt),
  featured: Boolean(post.featured),
  tags: Array.isArray(post.tags)
    ? post.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : String(post.tags || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
  seoTitle: post.seoTitle || "",
  seoDescription: post.seoDescription || "",
  seoKeywords: parseKeywords(post.seoKeywords),
  canonicalUrl: post.canonicalUrl || "",
  ogImage: post.ogImage || "",
  noindex: Boolean(post.noindex),
  directAnswer: post.directAnswer || "",
  faqs: (Array.isArray(post.faqs) ? post.faqs : []).map((faq) => ({
    key: makeKey("faq"),
    question: faq?.question || "",
    answer: faq?.answer || "",
  })),
});

const snapshotOf = (form, html) => JSON.stringify({ form, html });

// ======================================================
// TOOLBAR
// ======================================================

const ToolbarButton = ({ active = false, disabled = false, onClick, title, children }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={active}
    disabled={disabled}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition ${
      active ? "bg-[#071923] text-white" : "text-slate-600 hover:bg-slate-200 hover:text-[#071923]"
    } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
  >
    {children}
  </button>
);

const ToolbarDivider = () => <span className="mx-1 h-6 w-px bg-slate-300" />;

const EditorToolbar = ({ editor, onLink, onUploadImage, onLibraryImage, onImageAlt, uploading }) => {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      paragraph: current.isActive("paragraph"),
      h2: current.isActive("heading", { level: 2 }),
      h3: current.isActive("heading", { level: 3 }),
      h4: current.isActive("heading", { level: 4 }),
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      strike: current.isActive("strike"),
      code: current.isActive("code"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      codeBlock: current.isActive("codeBlock"),
      link: current.isActive("link"),
      image: current.isActive("image"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const run = (callback) => () => callback(editor.chain().focus()).run();

  return (
    <div className="sticky top-12 z-10 flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-[#f8fafb]/95 p-2 backdrop-blur">
      <ToolbarButton title="Paragraph" active={state.paragraph} onClick={run((c) => c.setParagraph())}>
        <Pilcrow className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Heading 2" active={state.h2} onClick={run((c) => c.toggleHeading({ level: 2 }))}>
        <Heading2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Heading 3" active={state.h3} onClick={run((c) => c.toggleHeading({ level: 3 }))}>
        <Heading3 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Heading 4" active={state.h4} onClick={run((c) => c.toggleHeading({ level: 4 }))}>
        <Heading4 className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton title="Bold" active={state.bold} onClick={run((c) => c.toggleBold())}>
        <Bold className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Italic" active={state.italic} onClick={run((c) => c.toggleItalic())}>
        <Italic className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Strikethrough" active={state.strike} onClick={run((c) => c.toggleStrike())}>
        <Strikethrough className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Inline code" active={state.code} onClick={run((c) => c.toggleCode())}>
        <Code className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton title="Bullet list" active={state.bulletList} onClick={run((c) => c.toggleBulletList())}>
        <List className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Numbered list" active={state.orderedList} onClick={run((c) => c.toggleOrderedList())}>
        <ListOrdered className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Quote" active={state.blockquote} onClick={run((c) => c.toggleBlockquote())}>
        <Quote className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Code block" active={state.codeBlock} onClick={run((c) => c.toggleCodeBlock())}>
        <Code2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Divider" onClick={run((c) => c.setHorizontalRule())}>
        <Minus className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton title="Insert / edit link" active={state.link} onClick={onLink}>
        <Link2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        title="Remove link"
        disabled={!state.link}
        onClick={run((c) => c.extendMarkRange("link").unsetLink())}
      >
        <Link2Off className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton title="Upload image" disabled={uploading} onClick={onUploadImage}>
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
      </ToolbarButton>
      <ToolbarButton title="Insert from media library" onClick={onLibraryImage}>
        <Images className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Edit image alt text" disabled={!state.image} onClick={onImageAlt}>
        <Type className="h-4 w-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton title="Clear formatting" onClick={run((c) => c.unsetAllMarks().clearNodes())}>
        <RemoveFormatting className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Undo" disabled={!state.canUndo} onClick={run((c) => c.undo())}>
        <Undo2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton title="Redo" disabled={!state.canRedo} onClick={run((c) => c.redo())}>
        <Redo2 className="h-4 w-4" />
      </ToolbarButton>
    </div>
  );
};

// ======================================================
// UPLOAD PROGRESS LIST
// ======================================================

const UploadList = ({ uploads, onDismiss }) => {
  if (uploads.length === 0) return null;

  return (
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
              <button type="button" onClick={() => onDismiss(upload.key)} className="shrink-0 font-semibold underline">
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
              <div className="h-full rounded-full bg-[#0796A8] transition-all" style={{ width: `${upload.progress}%` }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// ======================================================
// MAIN COMPONENT
// ======================================================

const PostEditor = ({ id, onCreated }) => {
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const coverInputRef = useRef(null);
  const contentInputRef = useRef(null);
  const contentTimerRef = useRef(null);
  const editorFilesRef = useRef(null);
  const libraryInsertPosRef = useRef(null);
  const skipLoadIdRef = useRef(null);
  const coverDragDepthRef = useRef(0);
  const saveRef = useRef(null);

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [form, setForm] = useState(EMPTY_FORM);
  const [contentHtml, setContentHtml] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState(() => snapshotOf(EMPTY_FORM, ""));
  const [loadedId, setLoadedId] = useState(null);
  const [originalPost, setOriginalPost] = useState(null);

  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("content");
  const [slugAuto, setSlugAuto] = useState(!isEditMode);
  const [removeStopWords, setRemoveStopWords] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState([]);
  const [coverDragOver, setCoverDragOver] = useState(false);
  const [coverPreviewFailed, setCoverPreviewFailed] = useState(false);
  const [libraryTarget, setLibraryTarget] = useState(null);
  const [lastSave, setLastSave] = useState(null);

  const pageLoading = isEditMode && loadedId !== id;
  const uploadingCover = uploads.some((upload) => upload.target === "cover" && !upload.error);
  const uploadingContent = uploads.some((upload) => upload.target === "content" && !upload.error);
  const isUploading = uploadingCover || uploadingContent;

  // --------------------------------------------------
  // EDITOR
  // --------------------------------------------------

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Link is registered separately (SmartLink) so internal
        // links never receive rel="nofollow" / target="_blank".
        link: false,
      }),
      SmartLink,
      MediaImage,
      Placeholder.configure({
        placeholder: "Write your article… Drag & drop or paste images to upload them.",
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class: "admin-post-editor min-h-[420px] focus:outline-none px-5 sm:px-6 py-5",
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files || []).filter(isImageFile);

        if (files.length === 0) return false;

        event.preventDefault();
        editorFilesRef.current?.(files, view.state.selection.from);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved) return false;

        const files = Array.from(event.dataTransfer?.files || []).filter(isImageFile);

        if (files.length === 0) return false;

        event.preventDefault();

        const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });

        editorFilesRef.current?.(files, coordinates ? coordinates.pos : view.state.selection.from);
        return true;
      },
    },
    onUpdate: ({ editor: current }) => {
      clearTimeout(contentTimerRef.current);
      contentTimerRef.current = setTimeout(() => {
        setContentHtml(current.getHTML());
      }, 250);
    },
  });

  useEffect(() => () => clearTimeout(contentTimerRef.current), []);

  // --------------------------------------------------
  // LOAD CATEGORIES
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    categoryService
      .getCategories()
      .then((response) => {
        if (!cancelled) setCategories(extractList(response));
      })
      .catch((error) => {
        if (!cancelled) toast.error(getErrorMessage(error, "Failed to load categories."));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // --------------------------------------------------
  // LOAD POST
  // --------------------------------------------------

  useEffect(() => {
    if (!isEditMode || !id || !editor) return undefined;

    // Just created this post: the editor already holds it.
    if (skipLoadIdRef.current === id) {
      skipLoadIdRef.current = null;
      return undefined;
    }

    let cancelled = false;

    postService
      .getAdminPostById(id)
      .then((response) => {
        if (cancelled) return;

        const post = extractPost(response);

        if (!post || !(post._id || post.id)) {
          throw new Error("Post not found.");
        }

        const nextForm = postToForm(post);

        // Strips legacy rel="nofollow"/target="_blank" from internal links.
        editor.commands.setContent(normalizeContentHtml(post.content || ""), { emitUpdate: false });

        const html = editor.getHTML();

        setForm(nextForm);
        setContentHtml(html);
        setSavedSnapshot(snapshotOf(nextForm, html));
        setOriginalPost({ slug: post.slug || "", status: post.status || "draft" });
        setSlugAuto(false);
        setCoverPreviewFailed(false);
        setLoadedId(id);
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(getErrorMessage(error, "Failed to load post."));
        navigate("/admin/posts");
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditMode, editor, navigate]);

  // --------------------------------------------------
  // DERIVED
  // --------------------------------------------------

  const analysis = useMemo(() => analyzeContent(contentHtml), [contentHtml]);
  const readingTime = getReadingTime(analysis.words);
  const isDirty = !pageLoading && snapshotOf(form, contentHtml) !== savedSnapshot;

  const slugChangedOnPublished =
    originalPost?.status === "published" && originalPost.slug && form.slug && form.slug !== originalPost.slug;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!isDirty) return undefined;

    const handler = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  // --------------------------------------------------
  // FIELD HELPERS
  // --------------------------------------------------

  const setField = useCallback((name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
  }, []);

  const handleTitleChange = (event) => {
    const title = event.target.value;

    setForm((previous) => ({
      ...previous,
      title,
      slug: slugAuto ? generateSlug(title, { removeStopWords }) : previous.slug,
    }));
  };

  const handleSlugChange = (event) => {
    setSlugAuto(false);
    setField("slug", cleanSlugInput(event.target.value));
  };

  const regenerateSlug = (nextRemoveStopWords = removeStopWords) => {
    const slug = generateSlug(form.title, { removeStopWords: nextRemoveStopWords });

    if (!slug) {
      toast.error("Add a title first.");
      return;
    }

    setField("slug", slug);

    if (!isEditMode) setSlugAuto(true);
  };

  // --------------------------------------------------
  // UPLOADS
  // --------------------------------------------------

  const dismissUpload = (key) => setUploads((previous) => previous.filter((upload) => upload.key !== key));

  const uploadOne = useCallback(async (file, target) => {
    const key = makeKey("upload");

    setUploads((previous) => [...previous, { key, name: file.name || "image", progress: 0, target, error: "" }]);

    try {
      const media = await mediaService.uploadMedia(file, {
        alt: altFromFileName(file.name),
        onProgress: (progress) =>
          setUploads((previous) => previous.map((upload) => (upload.key === key ? { ...upload, progress } : upload))),
      });

      setUploads((previous) => previous.filter((upload) => upload.key !== key));
      return media;
    } catch (error) {
      setUploads((previous) =>
        previous.map((upload) =>
          upload.key === key ? { ...upload, error: error?.message || "Upload failed." } : upload
        )
      );
      toast.error(`${file.name || "Image"}: ${error?.message || "Upload failed."}`);
      return null;
    }
  }, []);

  const insertImage = useCallback(
    (media, position = null) => {
      if (!editor || !media?.url) return false;

      const node = {
        type: "image",
        attrs: {
          src: media.url,
          alt: media.alt || "",
          width: media.width || null,
          height: media.height || null,
          mediaId: media.id || null,
          loading: "lazy",
          decoding: "async",
        },
      };

      const chain = editor.chain().focus();

      if (typeof position === "number") {
        const size = editor.state.doc.content.size;
        return chain.insertContentAt(Math.min(Math.max(position, 0), size), node).run();
      }

      return chain.insertContent(node).run();
    },
    [editor]
  );

  const uploadIntoEditor = useCallback(
    async (files, position = null) => {
      const images = Array.from(files || []).filter(isImageFile);

      if (images.length === 0) {
        toast.error("Only image files can be uploaded.");
        return;
      }

      let inserted = 0;

      for (const [index, file] of images.entries()) {
        const media = await uploadOne(file, "content");

        if (media && insertImage(media, index === 0 ? position : null)) {
          inserted += 1;
        }
      }

      if (inserted > 0) {
        toast.success(inserted > 1 ? `${inserted} images added.` : "Image added. Remember to check its alt text.");
      }
    },
    [insertImage, uploadOne]
  );

  // Make the latest upload handler available to Tiptap's paste/drop hooks.
  useEffect(() => {
    editorFilesRef.current = uploadIntoEditor;
  }, [uploadIntoEditor]);

  const setCoverFromMedia = (media) => {
    setCoverPreviewFailed(false);
    setForm((previous) => ({
      ...previous,
      coverImage: media.url,
      coverImagePublicId: media.id || getMediaIdFromUrl(media.url),
      coverImageAlt: previous.coverImageAlt || media.alt || "",
    }));
  };

  const uploadCover = async (file) => {
    if (!file) return;

    if (!isImageFile(file)) {
      toast.error("Only image files can be used as a cover.");
      return;
    }

    const media = await uploadOne(file, "cover");

    if (media) {
      setCoverFromMedia(media);
      toast.success("Cover image uploaded.");
    }
  };

  const handleCoverInput = (event) => {
    uploadCover(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleContentInput = (event) => {
    const files = event.target.files;
    const position = editor ? editor.state.selection.from : null;
    uploadIntoEditor(files, position);
    event.target.value = "";
  };

  // Cover drag & drop
  const coverHasFiles = (event) => Array.from(event.dataTransfer?.types || []).includes("Files");

  const coverDropHandlers = {
    onDragEnter: (event) => {
      if (!coverHasFiles(event)) return;
      event.preventDefault();
      coverDragDepthRef.current += 1;
      setCoverDragOver(true);
    },
    onDragOver: (event) => {
      if (!coverHasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (event) => {
      if (!coverHasFiles(event)) return;
      coverDragDepthRef.current = Math.max(0, coverDragDepthRef.current - 1);
      if (coverDragDepthRef.current === 0) setCoverDragOver(false);
    },
    onDrop: (event) => {
      if (!coverHasFiles(event)) return;
      event.preventDefault();
      coverDragDepthRef.current = 0;
      setCoverDragOver(false);
      uploadCover(Array.from(event.dataTransfer.files || []).find(isImageFile));
    },
  };

  // --------------------------------------------------
  // MEDIA LIBRARY
  // --------------------------------------------------

  const openLibrary = (target) => {
    if (target === "content" && editor) {
      libraryInsertPosRef.current = editor.state.selection.from;
    }
    setLibraryTarget(target);
  };

  const closeLibrary = useCallback(() => setLibraryTarget(null), []);

  const handleLibrarySelect = (media) => {
    if (libraryTarget === "cover") {
      setCoverFromMedia(media);
      toast.success("Cover image selected.");
    } else if (libraryTarget === "og") {
      setField("ogImage", media.url);
      toast.success("Social image selected.");
    } else if (libraryTarget === "content") {
      insertImage(media, libraryInsertPosRef.current);
      libraryInsertPosRef.current = null;
    }

    setLibraryTarget(null);
  };

  // --------------------------------------------------
  // LINKS / IMAGE ALT
  // --------------------------------------------------

  const handleLink = () => {
    if (!editor) return;

    const previous = editor.getAttributes("link")?.href || "";
    const input = window.prompt(
      "Link URL — devzore.com links are saved as relative /paths; external links open in a new tab.",
      previous || "https://"
    );

    if (input === null) return;

    const href = normalizeLinkInput(input === "https://" ? "" : input);

    if (!href) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    const chain = editor.chain().focus().extendMarkRange("link");

    if (editor.state.selection.empty && !editor.isActive("link")) {
      chain
        .insertContent({ type: "text", text: input.trim(), marks: [{ type: "link", attrs: { href } }] })
        .run();
      return;
    }

    chain.setLink({ href }).run();
  };

  const handleImageAlt = () => {
    if (!editor || !editor.isActive("image")) return;

    const current = editor.getAttributes("image")?.alt || "";
    const alt = window.prompt("Image alt text (describe the image):", current);

    if (alt === null) return;

    editor.chain().focus().updateAttributes("image", { alt: alt.trim().slice(0, 250) }).run();
  };

  // --------------------------------------------------
  // VALIDATION
  // --------------------------------------------------

  const validate = (status, html, text) => {
    const fail = (message, tab = "content") => {
      toast.error(message);
      setActiveTab(tab);
      return false;
    };

    if (!form.title.trim()) return fail("Post title is required.");
    if (!form.excerpt.trim()) return fail("Post excerpt is required.");
    if (!form.category) return fail("Please select a category.");
    if (!text && !html.includes("<img")) return fail("Post content is required.");

    if (form.seoTitle.length > SEO_LIMITS.seoTitle) {
      return fail(`Meta title cannot exceed ${SEO_LIMITS.seoTitle} characters.`, "seo");
    }

    if (form.seoDescription.length > SEO_LIMITS.seoDescription) {
      return fail(`Meta description cannot exceed ${SEO_LIMITS.seoDescription} characters.`, "seo");
    }

    if (form.directAnswer.length > SEO_LIMITS.directAnswer) {
      return fail(`Direct answer cannot exceed ${SEO_LIMITS.directAnswer} characters.`, "seo");
    }

    if (form.canonicalUrl && !isAbsoluteHttpUrl(form.canonicalUrl, { httpsOnly: true })) {
      return fail("Canonical URL must be an absolute https:// URL (or empty).", "seo");
    }

    if (form.ogImage && !isAbsoluteHttpUrl(form.ogImage)) {
      return fail("Social image must be an absolute URL (or empty).", "seo");
    }

    if (form.faqs.length > SEO_LIMITS.faqs) {
      return fail(`A post can have at most ${SEO_LIMITS.faqs} FAQs.`, "seo");
    }

    if (status === "published") {
      if (!form.seoTitle.trim()) return fail("Meta title is required before publishing.", "seo");
      if (!form.seoDescription.trim()) return fail("Meta description is required before publishing.", "seo");
    }

    if (status === "scheduled") {
      if (!form.scheduledAt) return fail("Please select a publish date and time.");

      const date = new Date(form.scheduledAt);

      if (Number.isNaN(date.getTime())) return fail("Invalid scheduled publish date.");
      if (date.getTime() <= Date.now()) return fail("Scheduled publish time must be in the future.");
    }

    return true;
  };

  // --------------------------------------------------
  // SAVE
  // --------------------------------------------------

  const handleSave = async (statusOverride) => {
    const status = statusOverride || form.status;

    if (saving || !editor || pageLoading) return;

    if (isUploading) {
      toast.error("Please wait for image uploads to finish.");
      return;
    }

    const html = normalizeContentHtml(editor.getHTML());
    const text = editor.getText().trim();

    if (!validate(status, html, text)) return;

    const incompleteFaqs = form.faqs.filter(
      (faq) => (faq.question.trim() || faq.answer.trim()) && !(faq.question.trim() && faq.answer.trim())
    ).length;

    const slug = finalizeSlug(form.slug) || generateSlug(form.title);

    const payload = postService.buildPostPayload({
      ...form,
      slug,
      status,
      content: html,
      coverImagePublicId: form.coverImage
        ? form.coverImagePublicId || getMediaIdFromUrl(form.coverImage)
        : "",
      coverImageAlt: form.coverImage ? form.coverImageAlt : "",
      seoKeywords: form.seoKeywords,
    });

    try {
      setSaving(true);

      const response = isEditMode
        ? await postService.updatePost(id, payload)
        : await postService.createPost(payload);

      const saved = extractPost(response);
      const savedId = saved?._id || saved?.id || null;
      const indexNow = response?.indexNow || response?.data?.indexNow || null;
      const rebuildTriggered = response?.rebuildTriggered || response?.data?.rebuildTriggered;

      const nextForm = {
        ...form,
        status,
        slug: saved?.slug || slug,
        faqs: form.faqs.filter((faq) => faq.question.trim() && faq.answer.trim()),
      };

      setForm(nextForm);
      setContentHtml(editor.getHTML());
      setSavedSnapshot(snapshotOf(nextForm, editor.getHTML()));
      setOriginalPost({ slug: nextForm.slug, status });
      setLastSave({ at: new Date(), indexNow: Boolean(indexNow?.submitted) });

      const messages = {
        published: isEditMode ? "Post updated and published." : "Post published.",
        scheduled: isEditMode ? "Post updated and scheduled." : "Post scheduled.",
        draft: isEditMode ? "Draft saved." : "Post saved as draft.",
      };

      toast.success(messages[status] || "Post saved.");

      if (incompleteFaqs > 0) {
        toast(`${incompleteFaqs} incomplete FAQ item(s) were not saved.`, { icon: "ℹ️" });
      }

      if (indexNow?.submitted) {
        toast.success("IndexNow notified (Bing, Yandex & partners).", { duration: 4000 });
      }

      if (status === "published" && rebuildTriggered === false) {
        toast("Static pages were not rebuilt automatically. Trigger a deploy to refresh prerendered pages.", {
          icon: "⚠️",
          duration: 7000,
        });
      }

      if (!isEditMode) {
        if (savedId) {
          skipLoadIdRef.current = String(savedId);
          setLoadedId(String(savedId));
          onCreated?.(String(savedId));
          navigate(`/admin/posts/edit/${savedId}`, { replace: true });
        } else {
          navigate("/admin/posts");
        }
      }
    } catch (error) {
      console.error("Save post error:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  // Ctrl/Cmd + S
  useEffect(() => {
    saveRef.current = handleSave;
  });

  useEffect(() => {
    const handler = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        saveRef.current?.();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  const primaryLabel = {
    draft: "Save draft",
    published: originalPost?.status === "published" ? "Update" : "Publish",
    scheduled: "Schedule",
  }[form.status];

  const publicUrl = getPostPublicUrl(form.slug);
  const selectedCategory = categories.find((category) => (category._id || category.id) === form.category);

  return (
    <div className="pb-10">
      <input ref={coverInputRef} type="file" accept={MEDIA_ACCEPT} className="hidden" onChange={handleCoverInput} />
      <input
        ref={contentInputRef}
        type="file"
        accept={MEDIA_ACCEPT}
        multiple
        className="hidden"
        onChange={handleContentInput}
      />

      {/* HEADER */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/posts"
            className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#071923]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All posts
          </Link>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#071923] sm:text-2xl">
            {isEditMode ? "Edit post" : "New post"}
          </h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {readingTime} min read · {analysis.words.toLocaleString()} words
            </span>
            {isDirty ? (
              <span className="font-semibold text-amber-600">Unsaved changes</span>
            ) : lastSave ? (
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <CheckCircle2 className="h-3 w-3" />
                Saved {lastSave.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                {lastSave.indexNow && " · IndexNow notified"}
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {originalPost?.status === "published" && form.slug && (
            <a
              href={`/blog/${form.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View
            </a>
          )}
          {form.status !== "draft" && (
            <button
              type="button"
              onClick={() => {
                setField("status", "draft");
                handleSave("draft");
              }}
              disabled={saving || pageLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <FileText className="h-3.5 w-3.5" /> Save as draft
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving || pageLoading || isUploading}
            title="Ctrl/Cmd + S"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#071923] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b2633] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : primaryLabel}
          </button>
        </div>
      </div>

      {pageLoading && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#0796A8]" /> Loading post...
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px] ${
          pageLoading ? "pointer-events-none opacity-50" : ""
        }`}
      >
        {/* MAIN COLUMN */}
        <div className="min-w-0 space-y-3.5">
          {/* TABS */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {[
              { value: "content", label: "Content", icon: FileText },
              { value: "seo", label: "SEO · GEO · AEO", icon: SearchCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    active ? "bg-[#071923] text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* CONTENT TAB (kept mounted so the editor instance persists) */}
          <div className={activeTab === "content" ? "space-y-3.5" : "hidden"}>
            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div>
                <label htmlFor="post-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Title
                </label>
                <input
                  id="post-title"
                  type="text"
                  value={form.title}
                  onChange={handleTitleChange}
                  maxLength={200}
                  placeholder="A clear, keyword-led headline"
                  className={`${inputClass} text-sm font-semibold`}
                />
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="post-slug" className="text-xs font-semibold text-slate-700">
                    Slug
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-500">
                      <input
                        type="checkbox"
                        checked={removeStopWords}
                        onChange={(event) => {
                          setRemoveStopWords(event.target.checked);
                          if (slugAuto) regenerateSlug(event.target.checked);
                        }}
                        className="h-3.5 w-3.5 accent-[#0796A8]"
                      />
                      Remove stop words
                    </label>
                    <button
                      type="button"
                      onClick={() => regenerateSlug()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#07899a] hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Regenerate
                    </button>
                  </div>
                </div>
                <div className="flex items-stretch overflow-hidden rounded-xl border border-slate-200 focus-within:border-[#0796A8] focus-within:ring-4 focus-within:ring-[#0796A8]/10">
                  <span className="hidden items-center border-r border-slate-200 bg-slate-50 px-3 text-[11px] text-slate-400 sm:flex">
                    devzore.com/blog/
                  </span>
                  <input
                    id="post-slug"
                    type="text"
                    value={form.slug}
                    onChange={handleSlugChange}
                    onBlur={() => setField("slug", finalizeSlug(form.slug))}
                    placeholder="your-post-slug"
                    className="min-w-0 flex-1 px-3 py-2 text-xs outline-none"
                  />
                </div>
                <p className="mt-1 flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
                  <span className="truncate">{publicUrl}</span>
                  <span>
                    {form.slug.length}/75 {slugAuto && "· follows title"}
                  </span>
                </p>
                {slugChangedOnPublished && (
                  <p className="mt-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
                    Changing the slug of a published post changes its URL. Make sure a redirect from /blog/
                    {originalPost.slug} exists.
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="post-excerpt" className="text-xs font-semibold text-slate-700">
                    Excerpt
                  </label>
                  <span className="text-[11px] text-slate-400">{form.excerpt.length}/300</span>
                </div>
                <textarea
                  id="post-excerpt"
                  rows={3}
                  maxLength={300}
                  value={form.excerpt}
                  onChange={(event) => setField("excerpt", event.target.value)}
                  placeholder="One or two sentences summarizing what the reader will learn."
                  className={`${inputClass} resize-none leading-5`}
                />
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
                <div>
                  <h2 className="text-sm font-bold text-[#071923]">Article content</h2>
                  <p className="text-[11px] text-slate-500">
                    The post title is the H1 — start sections with H2. Drop or paste images to upload.
                  </p>
                </div>
                <span className="text-[11px] text-slate-400">
                  {analysis.h2s.length} H2 · {analysis.internalLinks} internal / {analysis.externalLinks} external links
                </span>
              </div>

              {editor && (
                <EditorToolbar
                  editor={editor}
                  onLink={handleLink}
                  onUploadImage={() => contentInputRef.current?.click()}
                  onLibraryImage={() => openLibrary("content")}
                  onImageAlt={handleImageAlt}
                  uploading={uploadingContent}
                />
              )}

              {uploads.some((upload) => upload.target === "content") && (
                <div className="border-b border-slate-200 bg-slate-50 p-2">
                  <UploadList
                    uploads={uploads.filter((upload) => upload.target === "content")}
                    onDismiss={dismissUpload}
                  />
                </div>
              )}

              <div className="admin-tiptap-content">
                <EditorContent editor={editor} />
              </div>
            </section>
          </div>

          {/* SEO TAB */}
          <div className={activeTab === "seo" ? "" : "hidden"}>
            <PostSeoPanel form={form} onField={setField} analysis={analysis} onPickOgImage={() => openLibrary("og")} />
          </div>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-3.5">
          {/* PUBLISH */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-bold text-[#071923]">Publish</h2>

            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
              {STATUS_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = form.status === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setField("status", option.value)}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                      active ? "bg-white text-[#071923] shadow-sm" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {option.label}
                  </button>
                );
              })}
            </div>

            {form.status === "scheduled" && (
              <div className="mt-3">
                <label htmlFor="scheduled-at" className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                  Publish on
                </label>
                <input
                  id="scheduled-at"
                  type="datetime-local"
                  value={form.scheduledAt}
                  min={toDateTimeLocalValue(new Date())}
                  onChange={(event) => setField("scheduledAt", event.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <label className="mt-3 flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Star className="h-3.5 w-3.5 text-amber-500" /> Featured post
              </span>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => setField("featured", event.target.checked)}
                className="h-4 w-4 accent-[#0796A8]"
              />
            </label>

            <dl className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                <dt className="text-slate-400">Reading time</dt>
                <dd className="font-semibold text-slate-700">{readingTime} min</dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                <dt className="text-slate-400">Words</dt>
                <dd className="font-semibold text-slate-700">{analysis.words.toLocaleString()}</dd>
              </div>
            </dl>

            {form.noindex && (
              <p className="mt-3 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
                noindex is on — this post is hidden from search engines.
              </p>
            )}

            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving || pageLoading || isUploading}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0796A8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#068596] disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {saving ? "Saving..." : primaryLabel}
            </button>
            <p className="mt-1.5 text-center text-[10px] text-slate-400">
              Publishing or updating notifies IndexNow automatically.
            </p>
          </section>

          {/* CATEGORY & TAGS */}
          <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <label htmlFor="post-category" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Category
              </label>
              <select
                id="post-category"
                value={form.category}
                onChange={(event) => setField("category", event.target.value)}
                className={inputClass}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category._id || category.id} value={category._id || category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {categories.length === 0 && (
                <p className="mt-1 text-[11px] text-slate-400">
                  No categories yet.{" "}
                  <Link to="/admin/categories" className="font-semibold text-[#07899a] hover:underline">
                    Create one
                  </Link>
                </p>
              )}
              {selectedCategory?.description && (
                <p className="mt-1 text-[11px] text-slate-400">{selectedCategory.description}</p>
              )}
            </div>

            <div>
              <label htmlFor="post-tags" className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Tag className="h-3.5 w-3.5" /> Tags
              </label>
              <ChipsInput
                id="post-tags"
                values={form.tags}
                onChange={(tags) => setField("tags", tags)}
                placeholder="Enter or comma to add"
                lowercase
                maxItems={20}
                maxLength={40}
                ariaLabel="Tags"
              />
              <p className="mt-1 text-[10px] text-slate-400">Backspace removes the last tag.</p>
            </div>
          </section>

          {/* COVER IMAGE */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#071923]">Cover image</h2>
              <button
                type="button"
                onClick={() => openLibrary("cover")}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#07899a] hover:underline"
              >
                <Images className="h-3.5 w-3.5" /> Library
              </button>
            </div>

            <div
              {...coverDropHandlers}
              className={`relative overflow-hidden rounded-xl border-2 border-dashed transition ${
                coverDragOver ? "border-[#0796A8] bg-[#0796A8]/5" : "border-slate-200"
              }`}
            >
              {form.coverImage && !coverPreviewFailed ? (
                <div className="group relative">
                  <img
                    src={form.coverImage}
                    alt={form.coverImageAlt || "Cover preview"}
                    onError={() => setCoverPreviewFailed(true)}
                    className="aspect-[1.91/1] w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm((previous) => ({
                          ...previous,
                          coverImage: "",
                          coverImagePublicId: "",
                          coverImageAlt: "",
                        }));
                        setCoverPreviewFailed(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-semibold text-white"
                    >
                      <X className="h-3 w-3" /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                  className="flex aspect-[1.91/1] w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-[11px] text-slate-500 hover:text-[#0796A8]"
                >
                  {uploadingCover ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : coverPreviewFailed ? (
                    <ImageIcon className="h-6 w-6 text-red-400" />
                  ) : (
                    <UploadCloud className="h-6 w-6" />
                  )}
                  <span className="font-semibold">
                    {coverPreviewFailed ? "Image could not be loaded — upload a new one" : "Click or drop an image"}
                  </span>
                  <span className="text-[10px] text-slate-400">1200×630 recommended · max 8 MB · converted to WebP</span>
                </button>
              )}

              {coverDragOver && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0796A8]/15 text-xs font-semibold text-[#07697a]">
                  Drop to upload cover
                </div>
              )}
            </div>

            {uploads.some((upload) => upload.target === "cover") && (
              <div className="mt-2">
                <UploadList uploads={uploads.filter((upload) => upload.target === "cover")} onDismiss={dismissUpload} />
              </div>
            )}

            <div className="mt-3 space-y-2">
              <div>
                <label htmlFor="cover-alt" className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Alt text
                </label>
                <input
                  id="cover-alt"
                  type="text"
                  maxLength={250}
                  value={form.coverImageAlt}
                  onChange={(event) => setField("coverImageAlt", event.target.value)}
                  placeholder="Describe the cover image"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="cover-url" className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Image URL
                </label>
                <input
                  id="cover-url"
                  type="url"
                  value={form.coverImage}
                  onChange={(event) => {
                    const value = event.target.value.trim();
                    setCoverPreviewFailed(false);
                    setForm((previous) => ({
                      ...previous,
                      coverImage: value,
                      coverImagePublicId: getMediaIdFromUrl(value),
                    }));
                  }}
                  placeholder="https://..."
                  className={`${inputClass} text-[11px] text-slate-500`}
                />
              </div>
            </div>
          </section>
        </aside>
      </div>

      <MediaLibraryModal
        open={Boolean(libraryTarget)}
        onClose={closeLibrary}
        onSelect={handleLibrarySelect}
        title={
          libraryTarget === "cover"
            ? "Choose cover image"
            : libraryTarget === "og"
              ? "Choose social sharing image"
              : "Insert image into article"
        }
        selectLabel={libraryTarget === "content" ? "Insert into article" : "Use this image"}
      />

      <style>{`
        .admin-tiptap-content .ProseMirror {
          min-height: 420px;
          color: #475569;
          font-size: 15px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }
        .admin-tiptap-content .ProseMirror:focus { outline: none; }
        .admin-tiptap-content .ProseMirror p { margin: 0 0 1rem; }
        .admin-tiptap-content .ProseMirror h2,
        .admin-tiptap-content .ProseMirror h3,
        .admin-tiptap-content .ProseMirror h4 {
          color: #071923;
          line-height: 1.2;
          letter-spacing: -0.03em;
          font-weight: 800;
          margin-top: 1.75rem;
          margin-bottom: 0.75rem;
        }
        .admin-tiptap-content .ProseMirror h2 { font-size: 1.65rem; }
        .admin-tiptap-content .ProseMirror h3 { font-size: 1.35rem; }
        .admin-tiptap-content .ProseMirror h4 { font-size: 1.12rem; }
        .admin-tiptap-content .ProseMirror strong,
        .admin-tiptap-content .ProseMirror b { color: #071923; font-weight: 800; }
        .admin-tiptap-content .ProseMirror ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.75rem 0 1.25rem; }
        .admin-tiptap-content .ProseMirror ol { list-style-type: decimal; padding-left: 1.5rem; margin: 0.75rem 0 1.25rem; }
        .admin-tiptap-content .ProseMirror li { margin-bottom: 0.4rem; }
        .admin-tiptap-content .ProseMirror li::marker { color: #0796a8; font-weight: 700; }
        .admin-tiptap-content .ProseMirror a {
          color: #07899a;
          text-decoration: underline;
          text-underline-offset: 3px;
          font-weight: 600;
        }
        .admin-tiptap-content .ProseMirror a[target="_blank"]::after {
          content: "↗";
          font-size: 0.75em;
          margin-left: 2px;
          text-decoration: none;
        }
        .admin-tiptap-content .ProseMirror blockquote {
          margin: 1.4rem 0;
          border-left: 3px solid #0796a8;
          background: #edf6f7;
          border-radius: 0 0.75rem 0.75rem 0;
          padding: 0.9rem 1rem;
          color: #334155;
        }
        .admin-tiptap-content .ProseMirror blockquote p:last-child { margin-bottom: 0; }
        .admin-tiptap-content .ProseMirror img {
          display: block;
          width: auto;
          max-width: 100%;
          max-height: 520px;
          height: auto;
          object-fit: contain;
          margin: 1.5rem auto;
          border-radius: 0.85rem;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
        }
        .admin-tiptap-content .ProseMirror img.ProseMirror-selectednode {
          outline: 3px solid rgba(7, 150, 168, 0.35);
          border-color: #0796a8;
        }
        .admin-tiptap-content .ProseMirror pre {
          overflow-x: auto;
          margin: 1.4rem 0;
          border-radius: 0.75rem;
          background: #04111a;
          color: #e2e8f0;
          padding: 1rem;
          font-size: 0.8rem;
          line-height: 1.7;
        }
        .admin-tiptap-content .ProseMirror code {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
        }
        .admin-tiptap-content .ProseMirror p code,
        .admin-tiptap-content .ProseMirror li code {
          padding: 0.15rem 0.35rem;
          border-radius: 0.3rem;
          background: #e8f1f2;
          color: #075f70;
        }
        .admin-tiptap-content .ProseMirror hr { border: 0; border-top: 1px solid #e2e8f0; margin: 2rem 0; }
        .admin-tiptap-content .ProseMirror p.is-editor-empty:first-child::before {
          color: #94a3b8;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }
        .admin-tiptap-content .ProseMirror-dropcursor { border-color: #0796a8; }
        @media (max-width: 640px) {
          .admin-tiptap-content .ProseMirror { min-height: 360px; font-size: 14px; line-height: 1.75; }
          .admin-tiptap-content .ProseMirror h2 { font-size: 1.45rem; }
          .admin-tiptap-content .ProseMirror h3 { font-size: 1.25rem; }
          .admin-tiptap-content .ProseMirror h4 { font-size: 1.05rem; }
          .admin-tiptap-content .ProseMirror img { max-height: 360px; }
        }
      `}</style>
    </div>
  );
};

// ======================================================
// ROUTE WRAPPER
// ======================================================
//
// /admin/posts/new and /admin/posts/edit/:id render the
// same component, so the editor is re-mounted whenever the
// route switches to a different post (or a fresh "new"
// post). The only exception is new -> edit/:id right after
// that post was created, which keeps the current editor.
// ======================================================

const AdminPostEditor = () => {
  const { id } = useParams();

  const [session, setSession] = useState(() => ({
    id,
    key: id ? `post-${id}` : "new-0",
    newCount: 0,
    createdId: null,
  }));

  if (session.id !== id) {
    const keepEditor = Boolean(id) && session.createdId === id;
    const newCount = id ? session.newCount : session.newCount + 1;

    setSession({
      id,
      key: keepEditor ? session.key : id ? `post-${id}` : `new-${newCount}`,
      newCount,
      createdId: null,
    });
  }

  const handleCreated = useCallback((createdId) => {
    setSession((previous) => ({ ...previous, createdId }));
  }, []);

  return <PostEditor key={session.key} id={id} onCreated={handleCreated} />;
};

export default AdminPostEditor;
