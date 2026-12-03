import api from "./api";

// ======================================================
// HELPERS
// ======================================================

const requireValue = (
  value,
  message
) => {
  const cleanValue =
    String(value || "").trim();

  if (!cleanValue) {
    throw new Error(message);
  }

  return cleanValue;
};

// ======================================================
// NORMALIZE PAGE
// ======================================================

const normalizePage = (
  value,
  fallback = 1
) => {
  const number =
    Number(value);

  if (
    !Number.isFinite(number) ||
    number < 1
  ) {
    return fallback;
  }

  return Math.floor(number);
};

// ======================================================
// NORMALIZE LIMIT
// ======================================================

const normalizeLimit = (
  value,
  fallback = 20
) => {
  const number =
    Number(value);

  if (
    !Number.isFinite(number) ||
    number < 1
  ) {
    return fallback;
  }

  return Math.min(
    Math.floor(number),
    100
  );
};

// ======================================================
// CLEAN FILTERS
// ======================================================

const cleanFilters = (
  filters = {}
) => {
  if (
    !filters ||
    typeof filters !== "object" ||
    Array.isArray(filters)
  ) {
    return {};
  }

  const cleaned = {};

  Object.entries(filters).forEach(
    ([key, value]) => {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        return;
      }

      if (
        typeof value === "string"
      ) {
        const trimmed =
          value.trim();

        if (!trimmed) {
          return;
        }

        cleaned[key] =
          trimmed;

        return;
      }

      cleaned[key] =
        value;
    }
  );

  return cleaned;
};

// ======================================================
// VALIDATE POST PAYLOAD
// ======================================================

const validatePostData = (
  postData
) => {
  if (
    !postData ||
    typeof postData !== "object" ||
    Array.isArray(postData)
  ) {
    throw new Error(
      "Post data is required."
    );
  }

  if (
    !String(
      postData.title || ""
    ).trim()
  ) {
    throw new Error(
      "Post title is required."
    );
  }

  if (
    !String(
      postData.excerpt || ""
    ).trim()
  ) {
    throw new Error(
      "Post excerpt is required."
    );
  }

  if (
    !String(
      postData.content || ""
    ).trim()
  ) {
    throw new Error(
      "Post content is required."
    );
  }

  if (
    !String(
      postData.category || ""
    ).trim()
  ) {
    throw new Error(
      "Post category is required."
    );
  }

  return true;
};

// ======================================================
// PUBLIC POSTS
// ======================================================

// GET /api/posts

const getPosts = async (
  page = 1,
  limit = 20,
  filters = {}
) => {
  const params = {
    page: normalizePage(
      page,
      1
    ),

    limit: normalizeLimit(
      limit,
      20
    ),

    ...cleanFilters(
      filters
    ),
  };

  const response =
    await api.get(
      "/posts",
      {
        params,
      }
    );

  return response.data;
};

// ======================================================
// GET SINGLE POST
// ======================================================

// GET /api/posts/:slug

const getPostBySlug = async (
  slug
) => {
  const cleanSlug =
    requireValue(
      slug,
      "Blog slug is required."
    );

  const response =
    await api.get(
      `/posts/${encodeURIComponent(
        cleanSlug
      )}`
    );

  return response.data;
};

// ======================================================
// FEATURED POSTS
// ======================================================

// GET /api/posts/featured

const getFeaturedPosts =
  async () => {
    const response =
      await api.get(
        "/posts/featured"
      );

    return response.data;
  };

// ======================================================
// LATEST POSTS
// ======================================================

// GET /api/posts/latest

const getLatestPosts =
  async () => {
    const response =
      await api.get(
        "/posts/latest"
      );

    return response.data;
  };

// ======================================================
// COMMENTS
// ======================================================
//
// IMPORTANT:
//
// server.js currently mounts:
//
// app.use("/api/comments", commentRoutes)
//
// Is liye comments ka exact URL backend/routes/comments.js
// dekh kar final karna chahiye.
//
// Current old implementation:
// /api/posts/:slug/comments
//
// posts.js mein ye routes موجود nahi hain.
//
// Filhal functions rakhe hain, lekin next comments.js
// check karna zaroori hai.
// ======================================================

const getComments = async (
  slug
) => {
  const cleanSlug =
    requireValue(
      slug,
      "Blog slug is required."
    );

  /*
   * TEMPORARY compatibility path.
   *
   * comments.js inspect karne ke baad isko exact
   * backend route se match karenge.
   */
  const response =
    await api.get(
      `/posts/${encodeURIComponent(
        cleanSlug
      )}/comments`
    );

  return response.data;
};

// ======================================================
// ADD COMMENT
// ======================================================

const addComment = async (
  slug,
  commentData
) => {
  const cleanSlug =
    requireValue(
      slug,
      "Blog slug is required."
    );

  if (
    !commentData ||
    typeof commentData !==
      "object" ||
    Array.isArray(
      commentData
    )
  ) {
    throw new Error(
      "Comment data is required."
    );
  }

  /*
   * TEMPORARY compatibility path.
   *
   * Exact route comments.js inspect karne ke baad
   * final hogi.
   */
  const response =
    await api.post(
      `/posts/${encodeURIComponent(
        cleanSlug
      )}/comments`,
      commentData
    );

  return response.data;
};

// ======================================================
// ADMIN POSTS
// ======================================================

// GET /api/posts/admin/all

const getAdminPosts = async (
  page = 1,
  limit = 10,
  status = "",
  search = ""
) => {
  const params = {
    page: normalizePage(
      page,
      1
    ),

    limit: normalizeLimit(
      limit,
      10
    ),
  };

  const cleanStatus =
    String(
      status || ""
    ).trim();

  const cleanSearch =
    String(
      search || ""
    ).trim();

  if (cleanStatus) {
    params.status =
      cleanStatus;
  }

  if (cleanSearch) {
    params.search =
      cleanSearch;
  }

  const response =
    await api.get(
      "/posts/admin/all",
      {
        params,
      }
    );

  return response.data;
};

// ======================================================
// ADMIN SINGLE POST
// ======================================================

// GET /api/posts/admin/:id

const getAdminPostById =
  async (id) => {
    const cleanId =
      requireValue(
        id,
        "Post ID is required."
      );

    const response =
      await api.get(
        `/posts/admin/${encodeURIComponent(
          cleanId
        )}`
      );

    return response.data;
  };

// ======================================================
// CREATE POST
// ======================================================

// POST /api/posts

const createPost = async (
  postData
) => {
  validatePostData(
    postData
  );

  const response =
    await api.post(
      "/posts",
      postData
    );

  return response.data;
};

// ======================================================
// UPDATE POST
// ======================================================

// PUT /api/posts/:id

const updatePost = async (
  id,
  postData
) => {
  const cleanId =
    requireValue(
      id,
      "Post ID is required."
    );

  validatePostData(
    postData
  );

  const response =
    await api.put(
      `/posts/${encodeURIComponent(
        cleanId
      )}`,
      postData
    );

  return response.data;
};

// ======================================================
// DELETE POST
// ======================================================

// DELETE /api/posts/:id

const deletePost = async (
  id
) => {
  const cleanId =
    requireValue(
      id,
      "Post ID is required."
    );

  const response =
    await api.delete(
      `/posts/${encodeURIComponent(
        cleanId
      )}`
    );

  return response.data;
};

// ======================================================
// TOGGLE FEATURED
// ======================================================

// PATCH /api/posts/:id/toggle-featured

const toggleFeatured = async (
  id
) => {
  const cleanId =
    requireValue(
      id,
      "Post ID is required."
    );

  const response =
    await api.patch(
      `/posts/${encodeURIComponent(
        cleanId
      )}/toggle-featured`
    );

  return response.data;
};

// ======================================================
// ALL ADMIN POSTS (client-side search / dashboard)
// ======================================================

/*
 * Pages through GET /posts/admin/all (100 per page) and
 * returns every post. Used by the dashboard and the
 * posts list for instant client-side filtering.
 */
const getAllAdminPosts = async ({
  status = "",
  search = "",
  maxPages = 30,
} = {}) => {
  const extract = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.posts)) return response.posts;
    if (Array.isArray(response?.data?.posts)) return response.data.posts;
    return [];
  };

  const all = [];
  const seen = new Set();
  let page = 1;
  let pages = 1;

  do {
    const response = await getAdminPosts(page, 100, status, search);
    const list = extract(response);

    list.forEach((post) => {
      const key = post?._id || post?.id || post?.slug;

      if (key && seen.has(key)) {
        return;
      }

      if (key) {
        seen.add(key);
      }

      all.push(post);
    });

    pages = Math.max(
      1,
      Number(response?.pagination?.pages) ||
        Number(response?.data?.pagination?.pages) ||
        1
    );

    if (list.length === 0) {
      break;
    }

    page += 1;
  } while (page <= pages && page <= maxPages);

  return all;
};

// ======================================================
// BUILD / NORMALIZE POST PAYLOAD
// ======================================================

const SEO_LIMITS = Object.freeze({
  seoTitle: 70,
  seoDescription: 160,
  directAnswer: 600,
  faqQuestion: 200,
  faqAnswer: 1000,
  faqs: 20,
});

const cleanString = (value, max) => {
  const text = String(value ?? "").trim();
  return max ? text.slice(0, max) : text;
};

const toIdString = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }
  return String(value);
};

/*
 * Produces the exact payload accepted by POST /posts and
 * PUT /posts/:id from a loose post-like object.
 */
const buildPostPayload = (post = {}) => {
  const tags = Array.isArray(post.tags)
    ? post.tags
    : String(post.tags || "").split(",");

  const seoKeywords = Array.isArray(post.seoKeywords)
    ? post.seoKeywords.join(", ")
    : post.seoKeywords;

  const faqs = (Array.isArray(post.faqs) ? post.faqs : [])
    .map((faq) => ({
      question: cleanString(faq?.question, SEO_LIMITS.faqQuestion),
      answer: cleanString(faq?.answer, SEO_LIMITS.faqAnswer),
    }))
    .filter((faq) => faq.question && faq.answer)
    .slice(0, SEO_LIMITS.faqs);

  const status = ["draft", "published", "scheduled"].includes(post.status)
    ? post.status
    : "draft";

  let scheduledAt = null;

  if (status === "scheduled" && post.scheduledAt) {
    const date = new Date(post.scheduledAt);
    scheduledAt = Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  return {
    title: cleanString(post.title),
    slug: cleanString(post.slug),
    excerpt: cleanString(post.excerpt),
    content: String(post.content || ""),
    coverImage: cleanString(post.coverImage),
    coverImagePublicId: cleanString(post.coverImagePublicId),
    coverImageAlt: cleanString(post.coverImageAlt),
    category: toIdString(post.category),
    tags: [
      ...new Set(
        tags
          .map((tag) => String(tag || "").trim().toLowerCase())
          .filter(Boolean)
      ),
    ],
    status,
    scheduledAt,
    featured: Boolean(post.featured),
    seoTitle: cleanString(post.seoTitle, SEO_LIMITS.seoTitle),
    seoDescription: cleanString(post.seoDescription, SEO_LIMITS.seoDescription),
    seoKeywords: String(seoKeywords || "")
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean)
      .join(", "),
    canonicalUrl: cleanString(post.canonicalUrl),
    ogImage: cleanString(post.ogImage),
    noindex: Boolean(post.noindex),
    directAnswer: cleanString(post.directAnswer, SEO_LIMITS.directAnswer),
    faqs,
  };
};

// ======================================================
// UPDATE STATUS ONLY
// ======================================================

/*
 * PUT /posts/:id requires the full post, so the current
 * post is loaded first and re-sent with the new status.
 */
const updatePostStatus = async (id, status) => {
  const response = await getAdminPostById(id);

  const post =
    response?.data?.post || response?.data || response?.post || response;

  if (!post || !(post._id || post.id)) {
    throw new Error("Post not found.");
  }

  const payload = buildPostPayload({
    ...post,
    status,
    scheduledAt: status === "scheduled" ? post.scheduledAt : null,
  });

  return updatePost(id, payload);
};

// ======================================================
// SERVICE
// ======================================================

const postService = {
  // PUBLIC
  getPosts,
  getPostBySlug,
  getFeaturedPosts,
  getLatestPosts,

  // COMMENTS
  getComments,
  addComment,

  // ADMIN
  getAdminPosts,
  getAdminPostById,
  createPost,
  updatePost,
  deletePost,
  toggleFeatured,
  getAllAdminPosts,
  updatePostStatus,

  // HELPERS
  buildPostPayload,
  SEO_LIMITS,
};

export default postService;