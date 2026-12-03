import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowDownUp,
  CheckCircle2,
  CheckSquare,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Square,
  Star,
  Trash2,
  X,
} from "lucide-react";

import postService from "../../services/postService";

// ======================================================
// HELPERS
// ======================================================

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Published", value: "published" },
  { label: "Draft", value: "draft" },
  { label: "Scheduled", value: "scheduled" },
];

const SORT_OPTIONS = [
  { value: "updated-desc", label: "Last updated" },
  { value: "created-desc", label: "Newest first" },
  { value: "created-asc", label: "Oldest first" },
  { value: "views-desc", label: "Most views" },
  { value: "title-asc", label: "Title A–Z" },
  { value: "title-desc", label: "Title Z–A" },
];

const PAGE_SIZE = 25;

const getPostId = (post) => post?._id || post?.id || null;

const getStatus = (post) => {
  if (["published", "draft", "scheduled"].includes(post?.status)) return post.status;
  return post?.published ? "published" : "draft";
};

const getCategoryId = (post) =>
  post?.category?._id || post?.category?.id || (typeof post?.category === "string" ? post.category : "");

const getCategoryName = (post) => post?.category?.name || "Uncategorized";

const toTime = (value) => {
  const time = new Date(value || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const getWordCount = (content) => {
  if (!content) return null;
  return String(content).replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
};

const formatDate = (date) => {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const STATUS_CLASS = {
  published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  scheduled: "bg-cyan-50 text-cyan-700 border-cyan-200",
  draft: "bg-amber-50 text-amber-700 border-amber-200",
};

const PostThumbnail = ({ post }) => {
  const imageUrl = typeof post?.coverImage === "string" ? post.coverImage.trim() : "";
  const [failedUrl, setFailedUrl] = useState("");

  return (
    <div className="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
      {imageUrl && failedUrl !== imageUrl ? (
        <img
          src={imageUrl}
          alt={post?.coverImageAlt || ""}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        <FileText className="h-4 w-4 text-slate-400" />
      )}
    </div>
  );
};

// ======================================================
// COMPONENT
// ======================================================

const AdminPosts = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [posts, setPosts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [search, setSearch] = useState(urlQuery.trim().toLowerCase());
  const [appliedUrlQuery, setAppliedUrlQuery] = useState(urlQuery);

  // Top bar search (/admin/posts?q=...) while already on this page.
  if (appliedUrlQuery !== urlQuery) {
    setAppliedUrlQuery(urlQuery);
    setSearchInput(urlQuery);
  }
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sort, setSort] = useState("updated-desc");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [selectedIds, setSelectedIds] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // --------------------------------------------------
  // LOAD (all posts once, filter client-side)
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    postService
      .getAllAdminPosts()
      .then((list) => {
        if (cancelled) return;
        setPosts(list);
        setSelectedIds([]);
      })
      .catch((error) => {
        if (!cancelled) toast.error(error?.response?.data?.message || error?.message || "Failed to load posts.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoaded(true);
          setRefreshing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setRefreshing(true);
    setReloadKey((value) => value + 1);
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim().toLowerCase());
      setVisibleCount(PAGE_SIZE);
    }, 200);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const deferredSearch = useDeferredValue(search);

  // --------------------------------------------------
  // DERIVED
  // --------------------------------------------------

  const categories = useMemo(() => {
    const map = new Map();
    posts.forEach((post) => {
      const id = getCategoryId(post);
      if (id && !map.has(id)) map.set(id, getCategoryName(post));
    });
    return Array.from(map, ([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [posts]);

  const counts = useMemo(() => {
    const result = { all: posts.length, published: 0, draft: 0, scheduled: 0 };
    posts.forEach((post) => {
      result[getStatus(post)] += 1;
    });
    return result;
  }, [posts]);

  const searchIndex = useMemo(
    () =>
      new Map(
        posts.map((post) => [
          post,
          [
            post?.title,
            post?.slug,
            post?.excerpt,
            getCategoryName(post),
            Array.isArray(post?.tags) ? post.tags.join(" ") : post?.tags,
            post?.seoKeywords,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase(),
        ])
      ),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const terms = deferredSearch.split(/\s+/).filter(Boolean);

    const list = posts.filter((post) => {
      if (statusFilter !== "all" && getStatus(post) !== statusFilter) return false;
      if (categoryFilter !== "all" && getCategoryId(post) !== categoryFilter) return false;
      if (terms.length === 0) return true;
      const haystack = searchIndex.get(post) || "";
      return terms.every((term) => haystack.includes(term));
    });

    const sorted = [...list];

    sorted.sort((a, b) => {
      switch (sort) {
        case "created-desc":
          return toTime(b.createdAt) - toTime(a.createdAt);
        case "created-asc":
          return toTime(a.createdAt) - toTime(b.createdAt);
        case "views-desc":
          return (Number(b.views) || 0) - (Number(a.views) || 0);
        case "title-asc":
          return String(a.title || "").localeCompare(String(b.title || ""));
        case "title-desc":
          return String(b.title || "").localeCompare(String(a.title || ""));
        default:
          return toTime(b.updatedAt || b.createdAt) - toTime(a.updatedAt || a.createdAt);
      }
    });

    return sorted;
  }, [posts, statusFilter, categoryFilter, deferredSearch, searchIndex, sort]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const visibleIds = visiblePosts.map(getPostId).filter(Boolean);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const hasFilters = Boolean(search) || statusFilter !== "all" || categoryFilter !== "all";

  // --------------------------------------------------
  // ACTIONS
  // --------------------------------------------------

  const handleDelete = async (post) => {
    const id = getPostId(post);
    if (!id) return;

    if (!window.confirm(`Delete "${post?.title || "this post"}"? This cannot be undone.`)) return;

    try {
      setBusyId(id);
      await postService.deletePost(id);
      setPosts((previous) => previous.filter((item) => getPostId(item) !== id));
      setSelectedIds((previous) => previous.filter((item) => item !== id));
      toast.success("Post deleted.");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to delete post.");
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusToggle = async (post) => {
    const id = getPostId(post);
    if (!id) return;

    const next = getStatus(post) === "published" ? "draft" : "published";

    try {
      setBusyId(id);
      const response = await postService.updatePostStatus(id, next);
      const updated = response?.data?.post || response?.data || response?.post;

      setPosts((previous) =>
        previous.map((item) =>
          getPostId(item) === id
            ? { ...item, ...(updated && typeof updated === "object" ? updated : {}), status: next }
            : item
        )
      );

      toast.success(next === "published" ? "Post published." : "Post moved to drafts.");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (post) => {
    const id = getPostId(post);
    if (!id) return;

    try {
      setBusyId(id);
      await postService.toggleFeatured(id);
      setPosts((previous) =>
        previous.map((item) => (getPostId(item) === id ? { ...item, featured: !item.featured } : item))
      );
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to update featured flag.");
    } finally {
      setBusyId(null);
    }
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds((previous) => previous.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((previous) => Array.from(new Set([...previous, ...visibleIds])));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    if (!window.confirm(`Delete ${selectedIds.length} selected post(s)? This cannot be undone.`)) return;

    setBulkDeleting(true);

    const deleted = [];

    for (const id of selectedIds) {
      try {
        await postService.deletePost(id);
        deleted.push(id);
      } catch (error) {
        console.error("Bulk delete error:", error);
      }
    }

    setBulkDeleting(false);
    setPosts((previous) => previous.filter((post) => !deleted.includes(getPostId(post))));
    setSelectedIds((previous) => previous.filter((id) => !deleted.includes(id)));

    if (deleted.length === selectedIds.length) {
      toast.success(`${deleted.length} post(s) deleted.`);
    } else {
      toast.error(`${deleted.length} of ${selectedIds.length} post(s) deleted.`);
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setVisibleCount(PAGE_SIZE);
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-bold uppercase tracking-wider text-slate-900 sm:text-base">Blog Posts</h1>
          <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
            {counts.all} total
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={!loaded || refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            to="/admin/posts/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#071923] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b2633]"
          >
            <Plus className="h-3.5 w-3.5" /> New post
          </Link>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto">
          {STATUS_FILTERS.map((filter) => {
            const active = statusFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => {
                  setStatusFilter(filter.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  active ? "bg-[#071923] text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {filter.label}
                <span className={`rounded-full px-1.5 text-[10px] ${active ? "bg-white/20" : "bg-slate-100"}`}>
                  {counts[filter.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search title, slug, tags, keywords..."
              className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#0796A8] focus:ring-2 focus:ring-[#0796A8]/15"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-[#0796A8]"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 text-xs">
            <ArrowDownUp className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort posts"
              className="bg-transparent py-1.5 outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {hasFilters && (
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <span>
            {filteredPosts.length} of {counts.all} posts match
          </span>
          <button type="button" onClick={clearFilters} className="inline-flex items-center gap-0.5 font-semibold text-[#07899a]">
            <X className="h-3 w-3" /> Clear filters
          </button>
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
          <span className="font-semibold text-red-700">{selectedIds.length} selected</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={bulkDeleting}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {bulkDeleting ? "Deleting..." : "Delete selected"}
            </button>
            <button type="button" onClick={() => setSelectedIds([])} className="px-2 py-1 font-medium text-slate-500">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="w-8 py-2 pl-3 pr-1">
                  <button type="button" onClick={toggleSelectAll} aria-label="Select all" className="flex items-center text-slate-400">
                    {allSelected ? <CheckSquare className="h-3.5 w-3.5 text-[#0796A8]" /> : <Square className="h-3.5 w-3.5" />}
                  </button>
                </th>
                <th className="px-3 py-2">Post</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-2 py-2 text-center">Status</th>
                <th className="px-2 py-2 text-center">Read</th>
                <th className="px-2 py-2 text-center">Views</th>
                <th className="px-3 py-2 text-center">Date</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loaded && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-slate-400">
                    <div className="mb-2 inline-block h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-[#0796A8]" />
                    <p>Loading posts...</p>
                  </td>
                </tr>
              )}

              {loaded && filteredPosts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-slate-400">
                    {hasFilters ? "No posts match these filters." : "No posts yet."}
                  </td>
                </tr>
              )}

              {loaded &&
                visiblePosts.map((post) => {
                  const id = getPostId(post);
                  const status = getStatus(post);
                  const isSelected = id && selectedIds.includes(id);
                  const busy = busyId === id;
                  const readTime =
                    Number(post?.readTime) ||
                    (getWordCount(post?.content) ? Math.max(1, Math.ceil(getWordCount(post.content) / 200)) : null);

                  return (
                    <tr key={id || post?.slug} className="transition hover:bg-slate-50/70">
                      <td className="py-2 pl-3 pr-1">
                        <button
                          type="button"
                          onClick={() => id && toggleSelectOne(id)}
                          disabled={!id}
                          aria-label="Select row"
                          className="flex items-center text-slate-400 disabled:opacity-30"
                        >
                          {isSelected ? <CheckSquare className="h-3.5 w-3.5 text-[#0796A8]" /> : <Square className="h-3.5 w-3.5" />}
                        </button>
                      </td>

                      <td className="px-3 py-2">
                        <div className="flex max-w-md items-center gap-2.5">
                          <PostThumbnail post={post} />
                          <div className="min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => id && navigate(`/admin/posts/edit/${id}`)}
                              className="block max-w-full truncate text-left text-xs font-semibold leading-snug text-slate-900 hover:text-[#07899a]"
                            >
                              {post?.title || "Untitled"}
                            </button>
                            <p className="truncate font-mono text-[10px] text-slate-400">/blog/{post?.slug || "no-slug"}</p>
                            <div className="mt-0.5 flex flex-wrap gap-1">
                              {post?.featured && (
                                <span className="rounded border border-cyan-100 bg-cyan-50 px-1.5 text-[9px] font-bold text-cyan-700">
                                  Featured
                                </span>
                              )}
                              {post?.noindex && (
                                <span className="inline-flex items-center gap-0.5 rounded border border-amber-200 bg-amber-50 px-1.5 text-[9px] font-bold text-amber-700">
                                  <EyeOff className="h-2.5 w-2.5" /> noindex
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-[140px] truncate px-3 py-2 text-[11px] text-slate-600">{getCategoryName(post)}</td>

                      <td className="whitespace-nowrap px-2 py-2 text-center">
                        <span className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_CLASS[status]}`}>
                          {status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-2 py-2 text-center font-mono text-[11px] text-slate-500">
                        {readTime ? `${readTime}m` : "—"}
                      </td>

                      <td className="whitespace-nowrap px-2 py-2 text-center font-mono text-[11px] text-slate-600">
                        {(Number(post?.views) || 0).toLocaleString()}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2 text-center">
                        {status === "scheduled" && post?.scheduledAt ? (
                          <span className="inline-flex items-center gap-1 rounded border border-cyan-200 bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-700">
                            <Clock className="h-2.5 w-2.5" /> {formatDate(post.scheduledAt)}
                          </span>
                        ) : status === "published" ? (
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-2.5 w-2.5" /> {formatDate(post?.publishedAt || post?.createdAt)}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Edited {formatDate(post?.updatedAt || post?.createdAt)}</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <a
                            href={`/blog/${post?.slug || ""}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View post"
                            className={`rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0796A8] ${
                              status !== "published" || !post?.slug ? "pointer-events-none opacity-30" : ""
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(post)}
                            disabled={!id || busy}
                            title={post?.featured ? "Unfeature" : "Feature"}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-amber-500 disabled:opacity-30"
                          >
                            <Star className={`h-3.5 w-3.5 ${post?.featured ? "fill-amber-400 text-amber-500" : ""}`} />
                          </button>
                          {status !== "scheduled" && (
                            <button
                              type="button"
                              onClick={() => handleStatusToggle(post)}
                              disabled={!id || busy}
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold disabled:opacity-50 ${
                                status === "published"
                                  ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              {busy ? "..." : status === "published" ? "Unpublish" : "Publish"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => id && navigate(`/admin/posts/edit/${id}`)}
                            disabled={!id}
                            title="Edit"
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(post)}
                            disabled={!id || busy}
                            title="Delete"
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {loaded && filteredPosts.length > visibleCount && (
          <div className="border-t border-slate-100 p-2 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((value) => value + PAGE_SIZE)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Show more ({filteredPosts.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPosts;
