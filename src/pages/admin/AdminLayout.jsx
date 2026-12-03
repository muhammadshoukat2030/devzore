import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PenSquare,
  Search,
  SearchCheck,
  X,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

const NAV_GROUPS = [
  {
    group: "Overview",
    items: [{ name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    group: "Content",
    items: [
      { name: "Posts", path: "/admin/posts", icon: FileText, end: true },
      { name: "New Post", path: "/admin/posts/new", icon: PenSquare },
      { name: "Categories", path: "/admin/categories", icon: FolderTree },
      { name: "Comments", path: "/admin/comments", icon: MessageSquare },
      { name: "Media Library", path: "/admin/media", icon: Images },
    ],
  },
  {
    group: "Growth",
    items: [
      { name: "SEO & Indexing", path: "/admin/seo", icon: SearchCheck },
      { name: "Analytics", path: "/admin/analytics", icon: BarChart3 },
    ],
  },
];

const getPageTitle = (pathname) => {
  if (pathname.includes("/dashboard")) return "Dashboard";
  if (pathname.includes("/posts/new")) return "New Post";
  if (pathname.includes("/posts/edit")) return "Edit Post";
  if (pathname.includes("/posts")) return "Posts";
  if (pathname.includes("/categories")) return "Categories";
  if (pathname.includes("/comments")) return "Comments";
  if (pathname.includes("/media")) return "Media Library";
  if (pathname.includes("/seo")) return "SEO & Indexing";
  if (pathname.includes("/analytics")) return "Analytics";
  return "Admin";
};

const readCollapsed = () => {
  try {
    return localStorage.getItem("adminSidebarCollapsed") === "true";
  } catch {
    return false;
  }
};

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [lastPath, setLastPath] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Close the mobile drawer on navigation.
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    if (mobileOpen) setMobileOpen(false);
  }

  useEffect(() => {
    try {
      localStorage.setItem("adminSidebarCollapsed", String(collapsed));
    } catch {
      // Storage unavailable (private mode) — ignore.
    }
  }, [collapsed]);

  // Escape closes the mobile drawer; "/" focuses the search box.
  useEffect(() => {
    const handler = (event) => {
      if (event.key === "Escape") setMobileOpen(false);

      const tag = String(event.target?.tagName || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select" || event.target?.isContentEditable;

      if (event.key === "/" && !typing) {
        event.preventDefault();
        document.getElementById("admin-global-search")?.focus();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleLogout = () => {
    // AuthContext -> authService.logout() calls POST /auth/logout
    // (clears the httpOnly cookie) and clears the local token.
    logout();
    toast.success("Logged out.");
    navigate("/admin/login", { replace: true });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/admin/posts?q=${encodeURIComponent(value)}` : "/admin/posts");
  };

  const userInitial = (user?.name || user?.email || "A").charAt(0).toUpperCase();
  const pageTitle = getPageTitle(location.pathname);
  const isCompact = collapsed && !mobileOpen;

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>{`${pageTitle} · DevZore Admin`}</title>
        <meta name="robots" content="noindex, nofollow, noarchive" />
        <meta name="googlebot" content="noindex, nofollow, noarchive" />
      </Helmet>

      <div className="flex min-h-screen bg-slate-100 font-sans text-xs text-slate-800 sm:text-sm">
        {/* Mobile backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* SIDEBAR */}
        <aside
          aria-label="Admin navigation"
          className={`fixed bottom-0 left-0 top-0 z-50 flex select-none flex-col border-r border-white/10 bg-[#071923] text-white transition-all duration-200 ease-in-out ${
            isCompact ? "md:w-16" : "md:w-56"
          } w-64 ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
        >
          <div className={`flex h-14 items-center border-b border-white/10 ${isCompact ? "justify-center" : "justify-between px-3.5"}`}>
            <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-2.5" title="DevZore Admin">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-[#0796A8] to-cyan-400 text-sm font-bold text-slate-950">
                D
              </span>
              {!isCompact && (
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold tracking-wide">DevZore</span>
                  <span className="block text-[9px] font-medium uppercase tracking-wider text-cyan-300/80">
                    Admin Portal
                  </span>
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
            {NAV_GROUPS.map((group) => (
              <div key={group.group} className="space-y-0.5">
                {!isCompact ? (
                  <p className="mb-1 px-2.5 text-[9px] font-bold uppercase tracking-wider text-slate-400/80">{group.group}</p>
                ) : (
                  <div className="mx-3 mb-1 border-t border-white/10" />
                )}

                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      title={isCompact ? item.name : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-lg text-xs font-medium transition ${
                          isCompact ? "justify-center px-0 py-2.5" : "px-2.5 py-2"
                        } ${
                          isActive
                            ? "bg-[#0796A8] font-semibold text-white"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!isCompact && <span className="flex-1 truncate">{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="space-y-1 border-t border-white/10 bg-black/20 p-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title={isCompact ? "View site" : undefined}
              className={`flex items-center gap-2 rounded-lg py-1.5 text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-500/10 ${
                isCompact ? "justify-center" : "px-2.5"
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              {!isCompact && (
                <>
                  <span>devzore.com</span>
                  <ExternalLink className="ml-auto h-3 w-3 opacity-70" />
                </>
              )}
            </a>

            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              className={`hidden w-full items-center gap-2 rounded-lg py-1.5 text-[11px] text-slate-400 transition hover:bg-white/5 hover:text-white md:flex ${
                isCompact ? "justify-center" : "px-2.5"
              }`}
              title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCompact ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <>
                  <ChevronLeft className="h-3.5 w-3.5" /> Collapse
                </>
              )}
            </button>

            <div className={`flex items-center gap-2 border-t border-white/10 pt-2 ${isCompact ? "flex-col" : "justify-between px-1.5"}`}>
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-[11px] font-bold text-slate-950">
                  {userInitial}
                </span>
                {!isCompact && (
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-semibold">{user?.name || "Admin"}</span>
                    {user?.email && <span className="block truncate text-[10px] text-slate-400">{user.email}</span>}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
                className="rounded p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* WORKSPACE */}
        <div className={`flex min-h-screen min-w-0 flex-1 flex-col transition-all duration-200 ${collapsed ? "md:ml-16" : "md:ml-56"}`}>
          <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur sm:gap-3 sm:px-5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <h2 className="hidden shrink-0 text-xs font-semibold text-slate-700 lg:block">{pageTitle}</h2>

            <form onSubmit={handleSearch} className="relative min-w-0 max-w-md flex-1" role="search">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-global-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search posts…  ( / )"
                aria-label="Search posts"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#0796A8] focus:bg-white focus:ring-2 focus:ring-[#0796A8]/15"
              />
            </form>

            <div className="ml-auto flex items-center gap-2">
              <Link
                to="/admin/posts/new"
                className="inline-flex items-center gap-1 rounded-lg bg-[#071923] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0b2633]"
              >
                <PenSquare className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New post</span>
              </Link>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Globe className="h-3.5 w-3.5 text-[#0796A8]" />
                <span className="hidden sm:inline">View site</span>
              </a>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 p-3 sm:p-4 lg:p-5">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
};

export default AdminLayout;
