import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Eye,
  FileText,
  FolderTree,
  Images,
  MessageSquare,
  PenSquare,
  Plus,
  RefreshCw,
  SearchCheck,
  TrendingUp,
} from "lucide-react";

import postService from "../../services/postService";
import categoryService from "../../services/categoryService";
import commentService from "../../services/commentService";

// Module-level cache so navigating back to the dashboard is instant.
let dashboardCache = null;
let dashboardCacheTime = 0;
const CACHE_TTL = 45000;

const extractArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.comments)) return data.comments;
  if (Array.isArray(data?.categories)) return data.categories;
  if (Array.isArray(data?.data?.comments)) return data.data.comments;
  return [];
};

const getStatus = (post) => {
  if (["published", "draft", "scheduled"].includes(post?.status)) return post.status;
  return post?.published ? "published" : "draft";
};

const toTime = (value) => {
  const time = new Date(value || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
};

const STATUS_CLASS = {
  published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  scheduled: "bg-cyan-50 text-cyan-700 border-cyan-200",
  draft: "bg-amber-50 text-amber-700 border-amber-200",
};

const fetchDashboard = async () => {
  const [postsResult, categoriesResult, pendingResult] = await Promise.allSettled([
    postService.getAllAdminPosts(),
    categoryService.getCategories(),
    commentService.getComments({ approved: false, limit: 100 }),
  ]);

  const posts = postsResult.status === "fulfilled" ? postsResult.value : [];
  const categories = categoriesResult.status === "fulfilled" ? extractArray(categoriesResult.value) : [];

  let pendingComments = null;

  if (pendingResult.status === "fulfilled") {
    const response = pendingResult.value;
    const list = extractArray(response);
    const unapproved = list.filter((comment) => !comment?.isApproved && !comment?.isSpam);
    const total = Number(response?.pagination?.total);

    // Trust the server total only if the list really is the pending queue.
    pendingComments = unapproved.length === list.length && Number.isFinite(total) && total > 0 ? total : unapproved.length;
  }

  return {
    posts,
    categoriesCount: categories.length,
    pendingComments,
    postsError: postsResult.status === "rejected" ? postsResult.reason?.message || "Failed to load posts." : "",
  };
};

const AdminDashboard = () => {
  const [data, setData] = useState(() => dashboardCache);
  const [reloadKey, setReloadKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const fresh = dashboardCache && Date.now() - dashboardCacheTime < CACHE_TTL;

    if (fresh && reloadKey === 0) return undefined;

    let cancelled = false;

    fetchDashboard()
      .then((result) => {
        if (cancelled) return;
        dashboardCache = result;
        dashboardCacheTime = Date.now();
        setData(result);
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = !data;
  const posts = useMemo(() => data?.posts || [], [data]);

  const stats = useMemo(() => {
    const result = { total: posts.length, published: 0, draft: 0, scheduled: 0, views: 0 };

    posts.forEach((post) => {
      result[getStatus(post)] += 1;
      result.views += Number(post?.views) || 0;
    });

    return result;
  }, [posts]);

  const recentPosts = useMemo(
    () =>
      [...posts]
        .sort((a, b) => toTime(b.updatedAt || b.createdAt) - toTime(a.updatedAt || a.createdAt))
        .slice(0, 8),
    [posts]
  );

  const topPosts = useMemo(
    () =>
      posts
        .filter((post) => getStatus(post) === "published")
        .sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0))
        .slice(0, 5),
    [posts]
  );

  // The admin list may omit SEO fields; only audit when they are present.
  const hasSeoFields = useMemo(() => posts.some((post) => post && "seoDescription" in post), [posts]);

  const needsAttention = useMemo(
    () =>
      posts
        .filter((post) => hasSeoFields && getStatus(post) === "published")
        .map((post) => {
          const issues = [];
          if (!post.seoDescription) issues.push("meta description");
          if (!post.seoTitle) issues.push("meta title");
          if (!post.coverImageAlt && post.coverImage) issues.push("cover alt");
          if (!post.directAnswer) issues.push("direct answer");
          if (!Array.isArray(post.faqs) || post.faqs.length === 0) issues.push("FAQs");
          return { post, issues };
        })
        .filter((item) => item.issues.length > 0)
        .sort((a, b) => b.issues.length - a.issues.length)
        .slice(0, 6),
    [posts, hasSeoFields]
  );

  const cards = [
    { title: "Total posts", value: stats.total, icon: FileText, tone: "text-blue-600 bg-blue-50", link: "/admin/posts" },
    { title: "Published", value: stats.published, icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-50", link: "/admin/posts" },
    { title: "Drafts", value: stats.draft, icon: PenSquare, tone: "text-amber-600 bg-amber-50", link: "/admin/posts" },
    { title: "Scheduled", value: stats.scheduled, icon: CalendarClock, tone: "text-cyan-600 bg-cyan-50", link: "/admin/posts" },
    { title: "Total views", value: stats.views, icon: Eye, tone: "text-violet-600 bg-violet-50", link: "/admin/analytics" },
    {
      title: "Pending comments",
      value: data?.pendingComments ?? "—",
      icon: MessageSquare,
      tone: "text-rose-600 bg-rose-50",
      link: "/admin/comments",
    },
  ];

  const quickActions = [
    { label: "Write a post", desc: "Editor with SEO / AEO panel", icon: Plus, to: "/admin/posts/new", primary: true },
    { label: "Media library", desc: "Upload & manage images", icon: Images, to: "/admin/media" },
    { label: "Submit to IndexNow", desc: "Ping Bing & partners", icon: SearchCheck, to: "/admin/seo" },
    { label: "Categories", desc: `${data?.categoriesCount ?? 0} topic clusters`, icon: FolderTree, to: "/admin/categories" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">Dashboard</h1>
          <p className="text-xs text-slate-500">Content pipeline, traffic and SEO health at a glance.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setRefreshing(true);
            setReloadKey((value) => value + 1);
          }}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {data?.postsError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertTriangle className="h-4 w-4" /> {data.postsError}
        </div>
      )}

      {/* OVERVIEW CARDS */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.link}
              className="group rounded-xl border border-slate-200 bg-white p-3 transition hover:border-slate-300 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{card.title}</p>
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${card.tone}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-xl font-bold tabular-nums text-slate-900">
                {loading ? (
                  <span className="inline-block h-6 w-12 animate-pulse rounded bg-slate-200" />
                ) : typeof card.value === "number" ? (
                  card.value.toLocaleString()
                ) : (
                  card.value
                )}
              </p>
            </Link>
          );
        })}
      </div>

      {/* QUICK ACTIONS */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              to={action.to}
              className={`flex items-center gap-3 rounded-xl p-3 transition ${
                action.primary
                  ? "bg-[#071923] text-white hover:bg-[#0b2633]"
                  : "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  action.primary ? "bg-white/10" : "bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold">{action.label}</span>
                <span className={`block truncate text-[10px] ${action.primary ? "text-slate-300" : "text-slate-500"}`}>
                  {action.desc}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* RECENT POSTS */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-bold text-slate-900">Recent posts</h2>
            <Link to="/admin/posts" className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#07899a] hover:underline">
              All posts <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2">Title</th>
                  <th className="px-2 py-2 text-center">Status</th>
                  <th className="px-2 py-2 text-center">Views</th>
                  <th className="px-4 py-2 text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading &&
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      <td colSpan={4} className="px-4 py-3">
                        <div className="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
                      </td>
                    </tr>
                  ))}
                {!loading && recentPosts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                      No posts yet.{" "}
                      <Link to="/admin/posts/new" className="font-semibold text-[#07899a]">
                        Write the first one
                      </Link>
                    </td>
                  </tr>
                )}
                {recentPosts.map((post) => {
                  const status = getStatus(post);
                  return (
                    <tr key={post._id || post.id || post.slug} className="hover:bg-slate-50/70">
                      <td className="max-w-[320px] px-4 py-2">
                        <Link
                          to={`/admin/posts/edit/${post._id || post.id}`}
                          className="block truncate font-semibold text-slate-800 hover:text-[#07899a]"
                        >
                          {post.title || "Untitled"}
                        </Link>
                        <span className="block truncate text-[10px] text-slate-400">{post.category?.name || "Uncategorized"}</span>
                      </td>
                      <td className="px-2 py-2 text-center">
                        <span className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_CLASS[status]}`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-center font-mono text-[11px] text-slate-600">
                        {(Number(post.views) || 0).toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-right text-[11px] text-slate-500">
                        {formatDateTime(post.updatedAt || post.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-4">
          {/* TOP POSTS */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <TrendingUp className="h-4 w-4 text-[#0796A8]" /> Top posts
              </h2>
              <Link to="/admin/analytics" className="text-[11px] font-semibold text-[#07899a] hover:underline">
                <BarChart3 className="inline h-3 w-3" /> Analytics
              </Link>
            </div>
            {topPosts.length === 0 ? (
              <p className="text-[11px] text-slate-400">{loading ? "Loading..." : "No published posts yet."}</p>
            ) : (
              <ol className="space-y-2">
                {topPosts.map((post, index) => {
                  const max = Number(topPosts[0].views) || 1;
                  const views = Number(post.views) || 0;
                  return (
                    <li key={post._id || post.slug}>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate font-medium text-slate-700">
                          {index + 1}. {post.title}
                        </span>
                        <span className="shrink-0 font-mono text-slate-500">{views.toLocaleString()}</span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#0796A8]" style={{ width: `${Math.max(4, (views / max) * 100)}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* NEEDS ATTENTION */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" /> SEO / AEO gaps
            </h2>
            <p className="mb-3 text-[11px] text-slate-500">Published posts missing search & answer-engine fields.</p>
            {needsAttention.length === 0 ? (
              <p className="text-[11px] text-slate-400">{loading ? "Loading..." : hasSeoFields ? "All published posts are complete." : "SEO fields are not included in the post list response."}</p>
            ) : (
              <ul className="space-y-2">
                {needsAttention.map(({ post, issues }) => (
                  <li key={post._id || post.slug}>
                    <Link
                      to={`/admin/posts/edit/${post._id || post.id}`}
                      className="block truncate text-[11px] font-semibold text-slate-700 hover:text-[#07899a]"
                    >
                      {post.title}
                    </Link>
                    <p className="text-[10px] text-amber-700">Missing: {issues.join(", ")}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
