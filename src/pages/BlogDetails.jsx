import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Helmet } from "react-helmet-async";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import toast from "react-hot-toast";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Eye,
  Globe,
  Home,
  Layers,
  Link2,
  Megaphone,
  MessageCircle,
  Rocket,
  Search,
  Send,
  Share2,
  Smartphone,
  User,
} from "lucide-react";

import postService from "../services/postService";
import commentService from "../services/commentService";
import SEO from "../components/SEO";
import fallbackPosts from "../data/blogPosts.json";
import {
  buildMediaUrl,
  getStoredImageId,
  normalizeMediaUrl,
} from "../utils/mediaUrl";

// ======================================================
// CONFIG
// ======================================================

const BASE_URL = "https://devzore.com";

const PRODUCTION_API_URL =
  "https://devzore-backend.vercel.app";

const LOCAL_API_URL =
  "http://localhost:5000";

const SLUG_CLEAN_MAP = {
  "how-much-does-a-website-cost-in-2026-complete-website-development-pricing-guide-1790762380934":
    "how-much-does-a-website-cost-in-2026",
  "how-a-professional-website-can-help-your-business-get-more-customers-1789029617095":
    "how-a-professional-website-helps-your-business-get-more-customers",
  "why-your-business-needs-a-professional-website-in-2026-1790435181732":
    "why-your-business-needs-a-professional-website-in-2026",
  "why-every-business-needs-a-professional-website-in-2026-1790507048277":
    "why-your-business-needs-a-professional-website-in-2026",
  "why-every-business-needs-a-professional-website-in-2026-1790598175467":
    "why-your-business-needs-a-professional-website-in-2026",
  "how-to-plan-saas-mvp-complete-guide":
    "how-to-plan-saas-mvp-development",
  "how-to-plan-a-saas-mvp-in-2026":
    "how-to-plan-saas-mvp-development",
};

const resolveCleanSlug = (candidate) => {
  if (!candidate) return "";
  const raw = String(candidate).trim();
  if (SLUG_CLEAN_MAP[raw]) return SLUG_CLEAN_MAP[raw];
  const stripped = raw.replace(/-\d{13,}$/, "");
  if (SLUG_CLEAN_MAP[stripped]) return SLUG_CLEAN_MAP[stripped];
  return stripped || raw;
};

// ======================================================
// SERVICES
// ======================================================

const SERVICES = [
  {
    title: "Web Development",
    description:
      "Modern websites and web applications built around real business requirements.",
    icon: Globe,
    path: "/web-development",
  },

  {
    title: "Mobile App Development",
    description:
      "Modern mobile applications connected with reliable backend systems.",
    icon: Smartphone,
    path: "/mobile-apps",
  },

  {
    title: "MERN Stack Development",
    description:
      "Full-stack applications built with maintainable frontend, backend and data architecture.",
    icon: Layers,
    path: "/mern-stack-development",
  },

  {
    title: "SaaS Development",
    description:
      "SaaS products, dashboards and scalable business platforms.",
    icon: Rocket,
    path: "/saas-product-development",
  },

  {
    title: "SEO Services",
    description:
      "Technical and on-page improvements focused on stronger search visibility.",
    icon: Search,
    path: "/seo-services",
  },

  {
    title: "Digital Marketing",
    description:
      "Focused digital strategies for strengthening your online business presence.",
    icon: Megaphone,
    path: "/digital-marketing",
  },
];

// ======================================================
// IMAGE HELPERS
// ======================================================

const isLocalFrontend = () => {
  if (
    typeof window === "undefined"
  ) {
    return false;
  }

  return [
    "localhost",
    "127.0.0.1",
  ].includes(
    window.location.hostname
  );
};

const getImageApiBase = () => {
  return isLocalFrontend()
    ? LOCAL_API_URL
    : PRODUCTION_API_URL;
};

// ======================================================
// NORMALIZE IMAGE URL
// Old file links and proxy URLs map straight to the
// MongoDB media route (see utils/mediaUrl.js).
// ======================================================

const normalizeImageUrl = (value = "") =>
  normalizeMediaUrl(value, getImageApiBase());

// ======================================================
// COVER IMAGE
// ======================================================

const getBlogImageUrl = (
  post
) => {
  return normalizeImageUrl(
    post?.coverImage || ""
  );
};

// ======================================================
// DATE
// ======================================================

const formatDate = (
  date
) => {
  if (!date) {
    return "";
  }

  const parsedDate =
    new Date(date);

  if (
    Number.isNaN(
      parsedDate.getTime()
    )
  ) {
    return "";
  }

  return parsedDate.toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );
};

// ======================================================
// ISO DATE
// ======================================================

const toISODate = (
  date
) => {
  if (!date) {
    return undefined;
  }

  const parsedDate =
    new Date(date);

  if (
    Number.isNaN(
      parsedDate.getTime()
    )
  ) {
    return undefined;
  }

  return parsedDate.toISOString();
};

// ======================================================
// STRIP HTML
// ======================================================

const stripHtml = (
  html = ""
) => {
  if (!html) {
    return "";
  }

  return String(html)
    .replace(
      /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
      " "
    )
    .replace(
      /<style[\s\S]*?>[\s\S]*?<\/style>/gi,
      " "
    )
    .replace(
      /<[^>]+>/g,
      " "
    )
    .replace(
      /&nbsp;/gi,
      " "
    )
    .replace(
      /&amp;/gi,
      "&"
    )
    .replace(
      /&quot;/gi,
      '"'
    )
    .replace(
      /&#39;/gi,
      "'"
    )
    .replace(
      /&lt;/gi,
      "<"
    )
    .replace(
      /&gt;/gi,
      ">"
    )
    .replace(
      /\s+/g,
      " "
    )
    .trim();
};

// ======================================================
// TRUNCATE
// ======================================================

const truncateText = (
  text = "",
  maxLength = 160
) => {
  const value =
    String(text || "")
      .trim();

  if (
    value.length <=
    maxLength
  ) {
    return value;
  }

  return `${value
    .slice(
      0,
      maxLength - 1
    )
    .trim()}…`;
};

// ======================================================
// READ TIME
// ======================================================

const getReadTime = (
  post
) => {
  if (!post?.readTime) {
    return "";
  }

  const value =
    String(
      post.readTime
    ).trim();

  if (!value) {
    return "";
  }

  if (
    value
      .toLowerCase()
      .includes("read")
  ) {
    return value;
  }

  if (
    value
      .toLowerCase()
      .includes("min")
  ) {
    return `${value} read`;
  }

  return `${value} min read`;
};

// ======================================================
// HEADING SLUG
// ======================================================

const slugifyHeading = (
  text = ""
) => {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(
      /&amp;/gi,
      "and"
    )
    .replace(
      /&/g,
      "and"
    )
    .replace(
      /[^a-z0-9\s-]/g,
      ""
    )
    .replace(
      /\s+/g,
      "-"
    )
    .replace(
      /-+/g,
      "-"
    )
    .replace(
      /^-|-$/g,
      ""
    );
};

// ======================================================
// PREPARE ARTICLE HTML
// ======================================================

const prepareArticleContent = (
  html = ""
) => {
  if (!html) {
    return {
      html:
        "<p>No article content is available.</p>",
      headings: [],
    };
  }

  const rawHtml =
    String(html);

  if (
    typeof window ===
      "undefined" ||
    typeof DOMParser ===
      "undefined"
  ) {
    return {
      html: rawHtml,
      headings: [],
    };
  }

  try {
    const parser =
      new DOMParser();

    const doc =
      parser.parseFromString(
        rawHtml,
        "text/html"
      );

    // ==============================================
    // REMOVE UNSAFE ELEMENTS
    // ==============================================

    doc
      .querySelectorAll(
        "script, style, object, embed, form"
      )
      .forEach(
        (element) => {
          element.remove();
        }
      );

    // ==============================================
    // REMOVE INLINE EVENT HANDLERS / STYLES
    // ==============================================

    doc
      .querySelectorAll("*")
      .forEach(
        (element) => {
          [
            ...element.attributes,
          ].forEach(
            (attribute) => {
              if (
                /^on/i.test(
                  attribute.name
                )
              ) {
                element.removeAttribute(
                  attribute.name
                );
              }

              /*
               * Admin editor ke old inline styles
               * public typography ko override na karein.
               */
              if (
                attribute.name.toLowerCase() ===
                "style"
              ) {
                element.removeAttribute(
                  "style"
                );
              }
            }
          );
        }
      );

    // ==============================================
    // REMOVE ACCIDENTAL EDITOR LABELS
    // ==============================================

    doc
      .querySelectorAll(
        "p, div, h1, h2, h3, h4, h5, h6"
      )
      .forEach(
        (element) => {
          const text =
            element.textContent
              ?.trim()
              .toUpperCase();

          if (
            /^(TITLE|SLUG|EXCERPT|CONTENT):?$/.test(
              text || ""
            )
          ) {
            element.remove();
          }
        }
      );

    // ==============================================
    // REMOVE ACCIDENTAL "ADDITIONAL DETAILS" METADATA DUMP
    // ==============================================

    doc
      .querySelectorAll("div, section, article, table, dl, ul, aside")
      .forEach((element) => {
        const text = element.textContent || "";
        if (
          /Additional\s*Details/i.test(text) &&
          (/Published/i.test(text) || /Updated/i.test(text) || /Description/i.test(text) || /Name/i.test(text))
        ) {
          element.remove();
        }
      });

    doc
      .querySelectorAll("h1, h2, h3, h4, h5, h6, p, div, strong")
      .forEach((heading) => {
        const headingText = (heading.textContent || "").trim();
        if (/^Additional\s*Details:?$/i.test(headingText)) {
          let sibling = heading.nextElementSibling;
          while (
            sibling &&
            (/Name/i.test(sibling.textContent) ||
              /Description/i.test(sibling.textContent) ||
              /Published/i.test(sibling.textContent) ||
              /Updated/i.test(sibling.textContent) ||
              /Status/i.test(sibling.textContent))
          ) {
            const next = sibling.nextElementSibling;
            sibling.remove();
            sibling = next;
          }
          heading.remove();
        }
      });

    // ==============================================
    // OLD CONTENT H1 -> H2
    // ==============================================

    /*
     * Public page ka main article title already H1 hai.
     * Purane article body ke H1 ko H2 bana dete hain
     * taake page par multiple H1 na hon.
     */

    doc
      .querySelectorAll("h1")
      .forEach(
        (oldHeading) => {
          const newHeading =
            doc.createElement(
              "h2"
            );

          newHeading.innerHTML =
            oldHeading.innerHTML;

          [
            ...oldHeading.attributes,
          ].forEach(
            (attribute) => {
              newHeading.setAttribute(
                attribute.name,
                attribute.value
              );
            }
          );

          oldHeading.replaceWith(
            newHeading
          );
        }
      );

    // ==============================================
    // FIX ARTICLE IMAGES
    // ==============================================

    doc
      .querySelectorAll("img")
      .forEach(
        (image) => {
          const currentSrc =
            image.getAttribute(
              "src"
            ) || "";

          const publicId =
            image.getAttribute(
              "data-public-id"
            ) ||
            getStoredImageId(
              currentSrc
            );

          const fixedSrc =
            publicId
              ? buildMediaUrl(
                  publicId,
                  getImageApiBase()
                ) ||
                normalizeImageUrl(
                  currentSrc
                )
              : normalizeImageUrl(
                  currentSrc
                );

          if (fixedSrc) {
            image.setAttribute(
              "src",
              fixedSrc
            );
          }

          if (publicId) {
            image.setAttribute(
              "data-public-id",
              publicId
            );
          }

          image.setAttribute(
            "loading",
            "lazy"
          );

          image.setAttribute(
            "decoding",
            "async"
          );

          if (
            !image.getAttribute(
              "alt"
            )
          ) {
            image.setAttribute(
              "alt",
              "DevZore article image"
            );
          }

          image.removeAttribute(
            "width"
          );

          image.removeAttribute(
            "height"
          );
        }
      );

    // ==============================================
    // FIX LINKS
    // ==============================================

    doc
      .querySelectorAll("a")
      .forEach(
        (anchor) => {
          const href =
            anchor.getAttribute(
              "href"
            );

          if (!href) {
            return;
          }

          if (
            /^javascript:/i.test(
              href
            )
          ) {
            anchor.removeAttribute(
              "href"
            );

            return;
          }

          // Own-domain links: open in the same tab, no rel.
          if (
            /^https?:\/\/(www\.)?devzore\.com(\/|$|\?|#)/i.test(
              href
            )
          ) {
            anchor.removeAttribute("target");
            anchor.removeAttribute("rel");
          } else if (
            /^https?:\/\//i.test(
              href
            )
          ) {
            anchor.setAttribute(
              "target",
              "_blank"
            );

            anchor.setAttribute(
              "rel",
              "noopener noreferrer"
            );
          }
        }
      );

    // ==============================================
    // TABLE OF CONTENTS
    // ==============================================

    const headingElements = [
      ...doc.querySelectorAll(
        "h2, h3, h4"
      ),
    ];

    const usedIds =
      new Map();

    const headings =
      headingElements
        .map(
          (heading) => {
            const text =
              heading.textContent
                ?.trim();

            if (!text) {
              return null;
            }

            let baseId =
              heading.getAttribute(
                "id"
              ) ||
              slugifyHeading(
                text
              ) ||
              "article-section";

            const count =
              usedIds.get(
                baseId
              ) || 0;

            usedIds.set(
              baseId,
              count + 1
            );

            const finalId =
              count === 0
                ? baseId
                : `${baseId}-${
                    count + 1
                  }`;

            heading.setAttribute(
              "id",
              finalId
            );

            const tagName =
              heading.tagName
                .toLowerCase();

            const level =
              tagName === "h4"
                ? 4
                : tagName ===
                    "h3"
                  ? 3
                  : 2;

            return {
              id: finalId,
              text,
              level,
            };
          }
        )
        .filter(Boolean);

    return {
      html:
        doc.body.innerHTML,
      headings,
    };
  } catch (error) {
    console.error(
      "Prepare article content error:",
      error
    );

    return {
      html: rawHtml,
      headings: [],
    };
  }
};

// ======================================================
// TAGS
// ======================================================

const getTags = (
  post
) => {
  if (
    Array.isArray(
      post?.tags
    )
  ) {
    return post.tags
      .map(
        (tag) => {
          if (
            typeof tag ===
            "string"
          ) {
            return tag.trim();
          }

          return (
            tag?.name?.trim() ||
            ""
          );
        }
      )
      .filter(Boolean)
      .slice(0, 5);
  }

  if (
    typeof post?.tags ===
    "string"
  ) {
    return post.tags
      .split(",")
      .map((tag) =>
        tag.trim()
      )
      .filter(Boolean)
      .slice(0, 5);
  }

  if (
    typeof post?.seoKeywords ===
    "string"
  ) {
    return post.seoKeywords
      .split(",")
      .map((tag) =>
        tag.trim()
      )
      .filter(Boolean)
      .slice(0, 5);
  }

  return [];
};

// ======================================================
// COMPONENT
// ======================================================

const BlogDetails = () => {
  const { slug } =
    useParams();

  const navigate =
    useNavigate();

  const discussionRef =
    useRef(null);

  // ====================================================
  // POST
  // ====================================================

  const cleanSlug = useMemo(() => {
    return String(slug || "").toLowerCase().trim();
  }, [slug]);

  const fallbackPost = useMemo(() => {
    if (!cleanSlug) return null;
    return fallbackPosts.find((p) => p.slug === cleanSlug) || null;
  }, [cleanSlug]);

  const [post, setPost] = useState(() => {
    if (
      typeof window !== "undefined" &&
      window.__INITIAL_POST__ &&
      window.__INITIAL_POST__.slug === cleanSlug
    ) {
      return window.__INITIAL_POST__;
    }
    return fallbackPost;
  });

  const [loading, setLoading] = useState(() => !post && !fallbackPost);

  const [error, setError] = useState("");

  // ====================================================
  // RELATED
  // ====================================================

  const [relatedPosts, setRelatedPosts] = useState(() => {
    if (!cleanSlug) return [];
    return fallbackPosts.filter((p) => p.slug !== cleanSlug).slice(0, 4);
  });

  const [relatedLoading, setRelatedLoading] = useState(false);

  // ====================================================
  // COMMENTS
  // ====================================================

  const [
    comments,
    setComments,
  ] = useState([]);

  const [
    commentsLoading,
    setCommentsLoading,
  ] = useState(false);

  const [
    commentsError,
    setCommentsError,
  ] = useState("");

  const [
    commentsOpen,
    setCommentsOpen,
  ] = useState(false);

  const [
    commentForm,
    setCommentForm,
  ] = useState({
    name: "",
    email: "",
    content: "",
  });

  const [
    commentSubmitting,
    setCommentSubmitting,
  ] = useState(false);

  // ====================================================
  // TOC
  // ====================================================

  const [
    activeHeading,
    setActiveHeading,
  ] = useState("");

  // ====================================================
  // COVER IMAGE ERROR
  // ====================================================

  const [
    coverImageError,
    setCoverImageError,
  ] = useState(false);

  // ====================================================
  // FETCH BLOG
  // ====================================================

  useEffect(() => {
    let mounted = true;

    const fetchBlog =
      async () => {
        try {
          setLoading(true);

          setRelatedLoading(
            true
          );

          setError("");

          setCoverImageError(
            false
          );

          setCommentsOpen(
            false
          );

          setActiveHeading(
            ""
          );

          const response =
            await postService.getPostBySlug(
              slug
            );

          const blog =
            response?.data?.post ||
            response?.post ||
            response?.data ||
            response;

          if (
            !blog ||
            typeof blog !==
              "object"
          ) {
            throw new Error(
              "Invalid blog data."
            );
          }

          const blogId =
            blog?._id ||
            blog?.id;

          if (!blogId) {
            throw new Error(
              "Blog post ID is missing."
            );
          }

          if (!mounted) {
            return;
          }

          let related = [];

          if (
            Array.isArray(
              response?.data
                ?.related
            )
          ) {
            related =
              response.data.related;
          } else if (
            Array.isArray(
              response?.related
            )
          ) {
            related =
              response.related;
          }

          related =
            related.filter(
              (item) =>
                item?._id !==
                  blog?._id &&
                item?.slug !==
                  blog?.slug
            );

          setPost(blog);

          setRelatedPosts(
            related
          );
        } catch (err) {
          console.error(
            "Fetch single blog error:",
            err
          );

          if (!mounted) {
            return;
          }

          const message =
            err?.response?.data
              ?.message ||
            err?.message ||
            "Blog post not found.";

          if (fallbackPost) {
            setPost(fallbackPost);
            setError("");
          } else {
            setPost(null);
            setRelatedPosts([]);
            setError(message);
          }
        } finally {
          if (mounted) {
            setLoading(false);

            setRelatedLoading(
              false
            );
          }
        }
      };

    if (slug) {
      fetchBlog();
    } else {
      setLoading(false);

      setRelatedLoading(
        false
      );

      setError(
        "Blog slug is missing."
      );
    }

    return () => {
      mounted = false;
    };
  }, [slug]);

  // ====================================================
  // FETCH COMMENTS
  // ====================================================

  useEffect(() => {
    let mounted = true;

    const fetchComments =
      async () => {
        const postId =
          post?._id ||
          post?.id;

        if (!postId) {
          return;
        }

        try {
          setCommentsLoading(
            true
          );

          setCommentsError(
            ""
          );

          const response =
            await commentService.getPostComments(
              postId
            );

          let list = [];

          if (
            Array.isArray(
              response
            )
          ) {
            list = response;
          } else if (
            Array.isArray(
              response?.data
            )
          ) {
            list =
              response.data;
          } else if (
            Array.isArray(
              response?.data
                ?.comments
            )
          ) {
            list =
              response.data.comments;
          } else if (
            Array.isArray(
              response?.comments
            )
          ) {
            list =
              response.comments;
          }

          if (mounted) {
            setComments(list);
          }
        } catch (err) {
          console.error(
            "Fetch comments error:",
            err
          );

          if (!mounted) {
            return;
          }

          setCommentsError(
            err?.response?.data
              ?.message ||
              "Unable to load comments."
          );

          setComments([]);
        } finally {
          if (mounted) {
            setCommentsLoading(
              false
            );
          }
        }
      };

    fetchComments();

    return () => {
      mounted = false;
    };
  }, [post?._id, post?.id]);

  // ====================================================
  // POST DATA
  // ====================================================

  const categoryName =
    post?.category &&
    typeof post.category ===
      "object"
      ? post.category?.name?.trim()
      : typeof post?.category ===
          "string"
        ? post.category.trim()
        : "";

  const authorAvatar =
    post?.author &&
    typeof post.author ===
      "object"
      ? normalizeImageUrl(
          post.author?.avatar ||
            ""
        )
      : "";

  const authorBio =
    post?.author &&
    typeof post.author ===
      "object"
      ? post.author?.bio ||
        ""
      : "";

  const publishedDate =
    post?.publishedAt ||
    post?.createdAt;

  const readTime =
    getReadTime(post);

  const coverImage =
    getBlogImageUrl(post);

  const articleTags =
    useMemo(
      () =>
        getTags(post),
      [post]
    );

  const preparedArticle =
    useMemo(
      () =>
        prepareArticleContent(
          post?.content || ""
        ),
      [post?.content]
    );

  // ====================================================
  // RESET COVER ERROR WHEN IMAGE CHANGES
  // ====================================================

  useEffect(() => {
    setCoverImageError(
      false
    );
  }, [coverImage]);

  // ====================================================
  // ACTIVE TABLE OF CONTENTS
  // ====================================================

  useEffect(() => {
    if (
      !preparedArticle
        .headings.length
    ) {
      return undefined;
    }

    const elements =
      preparedArticle.headings
        .map(
          (heading) =>
            document.getElementById(
              heading.id
            )
        )
        .filter(Boolean);

    if (!elements.length) {
      return undefined;
    }

    const observer =
      new IntersectionObserver(
        (entries) => {
          const visible =
            entries
              .filter(
                (entry) =>
                  entry.isIntersecting
              )
              .sort(
                (a, b) =>
                  a
                    .boundingClientRect
                    .top -
                  b
                    .boundingClientRect
                    .top
              );

          if (
            visible.length >
            0
          ) {
            setActiveHeading(
              visible[0]
                .target.id
            );
          }
        },

        {
          rootMargin:
            "-100px 0px -65% 0px",

          threshold: [
            0,
            1,
          ],
        }
      );

    elements.forEach(
      (element) =>
        observer.observe(
          element
        )
    );

    return () => {
      observer.disconnect();
    };
  }, [preparedArticle]);

  // ====================================================
  // SEO
  // ====================================================

  const seo =
    useMemo(() => {
      if (!post) {
        return null;
      }

      const cleanContent =
        stripHtml(
          preparedArticle.html
        );

      const description =
        truncateText(
          post?.seoDescription ||
            post?.excerpt ||
            cleanContent ||
            "Read software development insights and technical articles from DevZore.",
          160
        );

      const title =
        post?.seoTitle ||
        post?.title ||
        "DevZore Blog";

      // Self-referencing clean canonical: NEVER use a legacy numeric redirect slug as canonical URL
      const rawSlug = slug || post?.slug || "";
      const canonicalSlug = resolveCleanSlug(rawSlug);

      return {
        title,

        description,

        canonicalUrl:
          `${BASE_URL}/blog/${encodeURIComponent(
            canonicalSlug
          )}`,

        image:
          coverImage ||
          null,

        datePublished:
          toISODate(
            post?.publishedAt ||
              post?.createdAt
          ),

        dateModified:
          toISODate(
            post?.updatedAt ||
              post?.publishedAt ||
              post?.createdAt
          ),
      };
    }, [
      post,
      slug,
      coverImage,
      preparedArticle.html,
    ]);

  // ====================================================
  // COMMENT CHANGE
  // ====================================================

  const handleCommentChange =
    (event) => {
      const {
        name,
        value,
      } = event.target;

      setCommentForm(
        (current) => ({
          ...current,
          [name]: value,
        })
      );
    };

  // ====================================================
  // SUBMIT COMMENT
  // ====================================================

  const handleCommentSubmit =
    async (event) => {
      event.preventDefault();

      const postId =
        post?._id ||
        post?.id;

      if (!postId) {
        toast.error(
          "Blog post ID is missing."
        );

        return;
      }

      const name =
        commentForm.name.trim();

      const email =
        commentForm.email.trim();

      const content =
        commentForm.content.trim();

      if (!name) {
        toast.error(
          "Please enter your name."
        );

        return;
      }

      if (
        name.length < 2
      ) {
        toast.error(
          "Name must be at least 2 characters."
        );

        return;
      }

      if (!email) {
        toast.error(
          "Please enter your email."
        );

        return;
      }

      if (!content) {
        toast.error(
          "Please write a comment."
        );

        return;
      }

      if (
        content.length < 10
      ) {
        toast.error(
          "Comment must be at least 10 characters."
        );

        return;
      }

      if (
        content.length > 500
      ) {
        toast.error(
          "Comment cannot exceed 500 characters."
        );

        return;
      }

      try {
        setCommentSubmitting(
          true
        );

        await commentService.createComment(
          {
            post:
              postId,

            name,

            email,

            content,
          }
        );

        toast.success(
          "Comment submitted successfully. It will appear after approval."
        );

        setCommentForm({
          name: "",
          email: "",
          content: "",
        });
      } catch (err) {
        console.error(
          "Create comment error:",
          err
        );

        toast.error(
          err?.response?.data
            ?.message ||
            err?.response?.data
              ?.errors?.[0]
              ?.msg ||
            err?.message ||
            "Unable to submit comment."
        );
      } finally {
        setCommentSubmitting(
          false
        );
      }
    };

  // ====================================================
  // COMMENT HELPERS
  // ====================================================

  const getCommentAuthorName =
    (comment) => {
      return (
        comment?.name ||
        "Anonymous"
      );
    };

  const getCommentDate =
    (comment) => {
      return (
        comment?.createdAt ||
        comment?.updatedAt
      );
    };

  // ====================================================
  // SCROLL TOP
  // ====================================================

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  };

  // ====================================================
  // BACK
  // ====================================================

  const handleBackToBlog =
    () => {
      navigate("/blog");

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    };

  // ====================================================
  // TOC CLICK
  // ====================================================

  const handleHeadingClick =
    (headingId) => {
      const element =
        document.getElementById(
          headingId
        );

      if (!element) {
        return;
      }

      const top =
        element
          .getBoundingClientRect()
          .top +
        window.scrollY -
        105;

      window.scrollTo({
        top,
        behavior: "smooth",
      });

      window.history.replaceState(
        null,
        "",
        `#${headingId}`
      );

      setActiveHeading(
        headingId
      );
    };

  // ====================================================
  // COMMENTS
  // ====================================================

  const openComments = () => {
    setCommentsOpen(true);

    window.setTimeout(
      () => {
        discussionRef.current?.scrollIntoView(
          {
            behavior:
              "smooth",
            block:
              "start",
          }
        );
      },
      80
    );
  };

  const toggleComments =
    () => {
      setCommentsOpen(
        (current) =>
          !current
      );
    };

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-white text-[#071923] antialiased"
        style={{
          fontFamily:
            '"DM Sans", "Segoe UI", Arial, sans-serif',
        }}
      >
        <div className="text-center px-6">
          <div className="w-9 h-9 rounded-full border-[3px] border-slate-200 border-t-[#0796A8] mx-auto mb-4 animate-spin" />

          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            Loading Article
          </p>
        </div>
      </div>
    );
  }

  // ====================================================
  // ERROR
  // ====================================================

  if (
    error ||
    !post
  ) {
    return (
      <>
        <SEO
          title="Article Not Found | DevZore"
          description="The requested article could not be found on DevZore Journal. Explore our latest software engineering and product development articles."
          canonical="/blog"
          robots="noindex, follow"
        />

        <div
          className="min-h-screen flex items-center justify-center bg-[#04111a] text-white px-6"
          style={{
            fontFamily:
              '"DM Sans", "Segoe UI", Arial, sans-serif',
          }}
        >
          <div className="max-w-xl text-center">
            <span className="text-[#28c5d4] text-xs font-bold uppercase tracking-[0.2em]">
              DevZore Journal
            </span>

            <h2 className="mt-4 text-[36px] sm:text-[48px] leading-[1.05] font-semibold tracking-[-0.04em]">
              Article Not Found
            </h2>

            <p className="mt-4 text-[13px] leading-6 text-slate-400">
              {error ||
                "The requested article could not be found."}
            </p>

            <button
              type="button"
              onClick={
                handleBackToBlog
              }
              className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-[13px] font-semibold text-[#071923]"
            >
              <ArrowLeft
                size={13}
                className="transition-transform group-hover:-translate-x-1"
              />

              Back to Journal
            </button>
          </div>
        </div>
      </>
    );
  }

  // ====================================================
  // SEO TITLE
  // ====================================================

  const rawPageTitle =
    seo.title
      .toLowerCase()
      .includes("devzore")
      ? seo.title
      : `${seo.title} | DevZore`;

  let pageTitle = rawPageTitle;
  if (pageTitle.length > 60) {
    const withoutSuffix = rawPageTitle.replace(/\s*\|\s*DevZore$/i, "");
    pageTitle = `${withoutSuffix.slice(0, 50).trim()} | DevZore`;
  }

  // ====================================================
  // SCHEMA
  // ====================================================

  const blogPostingSchema = {
    "@context":
      "https://schema.org",

    "@type":
      "BlogPosting",

    "@id":
      `${seo.canonicalUrl}#article`,

    headline:
      post?.title ||
      seo.title,

    description:
      seo.description,

    url:
      seo.canonicalUrl,

    mainEntityOfPage: {
      "@type":
        "WebPage",

      "@id":
        seo.canonicalUrl,
    },

    ...(seo.image && {
      image: {
        "@type":
          "ImageObject",

        url:
          seo.image,

        ...(post?.coverImageAlt && {
          caption:
            post.coverImageAlt,
        }),
      },
    }),

    ...(seo.datePublished && {
      datePublished:
        seo.datePublished,
    }),

    ...(seo.dateModified && {
      dateModified:
        seo.dateModified,
    }),

    author: {
      "@type": "Person",
      name: "Muhammad Shoukat",
      jobTitle: "Founder & Lead Software Engineer",
      url: `${BASE_URL}/about`,
      worksFor: {
        "@type": "Organization",
        name: "DevZore",
        url: `${BASE_URL}/`,
      },
    },

    publisher: {
      "@type":
        "Organization",

      "@id":
        `${BASE_URL}/#organization`,

      name:
        "DevZore",

      url:
        `${BASE_URL}/`,

      logo: {
        "@type":
          "ImageObject",

        url:
          `${BASE_URL}/logo.png`,
      },
    },

    ...(categoryName && {
      articleSection:
        categoryName,
    }),

    ...(post?.seoKeywords?.trim() && {
      keywords:
        post.seoKeywords.trim(),
    }),

    inLanguage:
      "en",

    isAccessibleForFree:
      true,
  };

  const breadcrumbSchema = {
    "@context":
      "https://schema.org",

    "@type":
      "BreadcrumbList",

    itemListElement: [
      {
        "@type":
          "ListItem",

        position: 1,

        name: "Home",

        item:
          `${BASE_URL}/`,
      },

      {
        "@type":
          "ListItem",

        position: 2,

        name: "Blog",

        item:
          `${BASE_URL}/blog`,
      },

      {
        "@type":
          "ListItem",

        position: 3,

        name:
          post?.title ||
          seo.title ||
          "Article",

        item:
          seo.canonicalUrl,
      },
    ],
  };

  // ====================================================
  // UI
  // ====================================================

  return (
    <>
      {/* =================================================
          SEO
      ================================================= */}

      <SEO
        title={pageTitle}
        description={seo.description}
        canonical={seo.canonicalUrl}
        ogImage={seo.image}
        ogType="article"
        author="Muhammad Shoukat, Founder, DevZore"
        publishedTime={seo.datePublished}
        modifiedTime={seo.dateModified}
        keywords={post?.seoKeywords?.trim() || undefined}
        schema={[blogPostingSchema, breadcrumbSchema].filter(Boolean)}
      />

      <div
        className="min-h-screen overflow-hidden bg-white text-[#071923] antialiased"
        style={{
          fontFamily:
            '"DM Sans", "Segoe UI", Arial, sans-serif',
        }}
      >
        {/* =================================================
            TOP BAR
        ================================================= */}

        <section className="bg-white pt-[82px] sm:pt-[84px] lg:pt-[86px]">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <button
                type="button"
                onClick={
                  handleBackToBlog
                }
                className="group inline-flex items-center gap-2 text-[13px] font-medium text-slate-700 transition-colors hover:text-[#07899a]"
              >
                <ArrowLeft
                  size={12}
                  className="transition-transform group-hover:-translate-x-1"
                />

                DevZore Journal
              </button>

              {categoryName && (
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#07899a]">
                  {categoryName}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* =================================================
            BREADCRUMB
        ================================================= */}

        <section className="bg-white">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-6">
            <nav
              aria-label="Breadcrumb"
              className="py-4"
            >
              <div className="flex items-center gap-2 overflow-hidden text-xs text-slate-400">
                <Link
                  to="/"
                  onClick={
                    scrollTop
                  }
                  className="shrink-0 transition-colors hover:text-[#07899a]"
                  aria-label="Home"
                >
                  <Home
                    size={11}
                  />
                </Link>

                <span>/</span>

                <Link
                  to="/blog"
                  onClick={
                    scrollTop
                  }
                  className="shrink-0 transition-colors hover:text-[#07899a]"
                >
                  Blogs
                </Link>

                {categoryName && (
                  <>
                    <span>/</span>

                    <span className="truncate">
                      {categoryName}
                    </span>
                  </>
                )}
              </div>
            </nav>
          </div>
        </section>

        {/* =================================================
            COVER + ARTICLE HEADER
        ================================================= */}

        <section className="bg-white">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-6 pb-10">
            {coverImage &&
              !coverImageError && (
                <figure className="mb-7">
                  <div className="w-full aspect-[16/6.5] min-h-[220px] max-h-[440px] overflow-hidden rounded-2xl bg-[#071923]">
                    <img
                      src={
                        coverImage
                      }
                      alt={
                        post?.coverImageAlt ||
                        post?.title ||
                        "DevZore article"
                      }
                      className="w-full h-full object-cover"
                      fetchPriority="high"
                      decoding="async"
                      onError={() =>
                        setCoverImageError(
                          true
                        )
                      }
                    />
                  </div>

                  {post?.coverImageAlt && (
                    <figcaption className="mt-2 text-xs italic leading-5 text-slate-400">
                      {
                        post.coverImageAlt
                      }
                    </figcaption>
                  )}
                </figure>
              )}

            {categoryName && (
              <p className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#07899a]">
                {categoryName}
              </p>
            )}

            <h1 className="mt-4 max-w-[980px] text-[36px] sm:text-[46px] lg:text-[54px] xl:text-[50px] leading-[1.07] font-semibold tracking-[-0.045em] text-[#172126]">
              {post?.title ||
                "Untitled Article"}
            </h1>

            {post?.excerpt?.trim() && (
              <p className="mt-5 max-w-[850px] text-[15px] sm:text-[17px] leading-7 text-slate-600">
                {
                  post.excerpt.trim()
                }
              </p>
            )}

            {/* META */}

            <div className="mt-3 border-t border-slate-200 pt-4 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                {authorAvatar ? (
                  <img
                    src={
                      authorAvatar
                    }
                    alt="DevZore Engineering Team"
                    loading="lazy"
                    decoding="async"
                    className="w-10 h-10 shrink-0 rounded-full object-cover bg-slate-100"
                  />
                ) : (
                  <div className="w-10 h-10 shrink-0 rounded-full bg-[#edf4f5] text-[#07899a] flex items-center justify-center">
                    <User
                      size={15}
                    />
                  </div>
                )}

                <div>
                  <p className="text-[13px] leading-5 text-slate-500">
                    By{" "}
                    <Link
                      to="/about"
                      className="font-semibold text-[#071923] hover:text-[#07899a] transition-colors underline-offset-2 hover:underline"
                    >
                      Muhammad Shoukat
                    </Link>
                    <span className="text-slate-400">, Founder, DevZore</span>
                  </p>

                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-400">
                    {publishedDate && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays
                          size={10}
                        />

                        {formatDate(
                          publishedDate
                        )}
                      </span>
                    )}

                    {readTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock3
                          size={10}
                        />

                        {readTime}
                      </span>
                    )}

                    {post?.views !==
                      undefined &&
                      post?.views !==
                        null && (
                        <span className="inline-flex items-center gap-1">
                          <Eye
                            size={10}
                          />

                          {Number(
                            post.views
                          ).toLocaleString()}{" "}
                          views
                        </span>
                      )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={
                    openComments
                  }
                  className="group inline-flex min-h-[36px] items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-all hover:border-[#0796A8]/40 hover:bg-[#0796A8]/5 hover:text-[#07899a]"
                >
                  <MessageCircle
                    size={12}
                  />

                  Comments

                  <span className="inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#edf4f5] px-1 text-xs font-bold text-[#07899a]">
                    {
                      comments.length
                    }
                  </span>
                </button>

                {articleTags.map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#f4f6f7] px-3 py-2 text-[13px] font-medium text-slate-700"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            ARTICLE
        ================================================= */}

        <section className="border-t border-slate-100 bg-white py-9 md:py-5">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-6">
            <div className="grid lg:grid-cols-[220px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
              {/* LEFT SIDEBAR */}

              <aside className="hidden lg:block">
                <div className="sticky top-24">
                  {preparedArticle
                    .headings
                    .length >
                    0 && (
                    <div className="pb-5 border-b border-slate-200">
                      <p className="mb-3 text-xs font-bold uppercase tracking-[0.17em] text-slate-500">
                        On This Page
                      </p>

                      <nav className="border-l border-slate-200">
                        {preparedArticle.headings.map(
                          (
                            heading
                          ) => {
                            const active =
                              activeHeading ===
                              heading.id;

                            return (
                              <button
                                key={
                                  heading.id
                                }
                                type="button"
                                onClick={() =>
                                  handleHeadingClick(
                                    heading.id
                                  )
                                }
                                className={`relative block w-full text-left transition-colors ${
                                  heading.level ===
                                  4
                                    ? "pl-7 py-1"
                                    : heading.level ===
                                        3
                                      ? "pl-5 py-1.5"
                                      : "pl-3 py-2"
                                } ${
                                  active
                                    ? "font-semibold text-[#071923]"
                                    : "text-slate-500 hover:text-[#07899a]"
                                }`}
                              >
                                {active && (
                                  <span className="absolute -left-[1px] inset-y-0 w-[2px] bg-[#0796A8]" />
                                )}

                                <span className="block text-xs leading-[1.45]">
                                  {
                                    heading.text
                                  }
                                </span>
                              </button>
                            );
                          }
                        )}
                      </nav>
                    </div>
                  )}

                  {/* RELATED SERVICES */}

                  <div className="py-6 border-b border-slate-200">
                    <p className="text-xs font-bold uppercase tracking-[0.17em] text-slate-500">
                      Related Services
                    </p>

                    <div className="mt-3">
                      {SERVICES.slice(
                        0,
                        5
                      ).map(
                        (
                          service
                        ) => (
                          <Link
                            key={
                              service.title
                            }
                            to={
                              service.path
                            }
                            onClick={
                              scrollTop
                            }
                            className="group flex items-center gap-2 py-1.5 text-xs leading-5 text-slate-500 transition-colors hover:text-[#07899a]"
                          >
                            <ArrowRight
                              size={
                                9
                              }
                              className="shrink-0 text-[#0796A8]"
                            />

                            {
                              service.title
                            }
                          </Link>
                        )
                      )}
                    </div>
                  </div>

                  <div className="pt-6">
                    <p className="text-xs font-bold uppercase tracking-[0.17em] text-slate-500">
                      Work With
                      DevZore
                    </p>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Planning a web,
                      mobile, SaaS or
                      custom software
                      project?
                    </p>

                    <Link
                      to="/contact"
                      onClick={
                        scrollTop
                      }
                      className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#07899a]"
                    >
                      Discuss Project

                      <ArrowRight
                        size={10}
                      />
                    </Link>
                  </div>
                </div>
              </aside>

              {/* MAIN CONTENT */}

              <div className="min-w-0 max-w-[800px]">
                <article
                  className="blog-content"
                  dangerouslySetInnerHTML={{
                    __html:
                      preparedArticle.html,
                  }}
                />

                {/* SHARE THIS ARTICLE */}
                <nav
                  aria-label="Share this article"
                  className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-6"
                >
                  <span className="mr-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-700">
                    <Share2 size={14} aria-hidden="true" />
                    Share
                  </span>
                  {[
                    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(seo.canonicalUrl)}` },
                    { label: "X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(seo.canonicalUrl)}&text=${encodeURIComponent(seo.title)}` },
                    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(seo.canonicalUrl)}` },
                    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${seo.title} ${seo.canonicalUrl}`)}` },
                  ].map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Share on ${item.label}`}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors duration-200 hover:border-[#07899a] hover:text-[#07899a]"
                    >
                      {item.label}
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(seo.canonicalUrl)
                        .then(() => toast.success("Link copied"))
                        .catch(() => toast.error("Could not copy the link"));
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors duration-200 hover:border-[#07899a] hover:text-[#07899a]"
                  >
                    <Link2 size={14} aria-hidden="true" />
                    Copy link
                  </button>
                </nav>

                {/* AUTHOR CREDIBILITY BLOCK (E-E-A-T) */}
                <section className="mt-12 border-t border-slate-200 pt-7">
                  <div className="flex flex-col sm:flex-row items-start gap-4 p-5 rounded-2xl bg-[#edf4f5]/60 border border-[#07899a]/15">
                    <div className="w-14 h-14 shrink-0 rounded-full bg-[#071923] text-[#1BBAC8] flex items-center justify-center font-bold text-lg border border-[#07899a]/30">
                      MS
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#07899a]">
                        Author & Founder
                      </p>

                      <h3 className="mt-0.5 text-[16px] font-bold text-[#071923]">
                        Muhammad Shoukat
                      </h3>

                      <p className="mt-1 text-[12px] leading-relaxed text-slate-600">
                        {authorBio ||
                          "Muhammad Shoukat is the founder and lead software engineer at DevZore. He designs and builds scalable web applications, MERN stack platforms, SaaS architectures, and custom management systems for clients in Pakistan, Qatar, and internationally."}
                      </p>

                      <div className="mt-3 flex items-center gap-4 text-[13px] font-medium text-[#07899a]">
                        <Link to="/about" className="hover:underline flex items-center gap-1">
                          About DevZore & Founder <ArrowRight size={11} />
                        </Link>
                        <Link to="/contact" className="hover:underline flex items-center gap-1">
                          Work with Us <ArrowRight size={11} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </section>

                {/* =================================================
                    RELATED ARTICLES
                ================================================= */}

                {(relatedLoading ||
                  relatedPosts.length >
                    0) && (
                  <section className="mt-12 border-t border-slate-200 pt-8">
                    <div className="mb-5 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#07899a]">
                          Continue
                          Reading
                        </p>

                        <h2 className="mt-2 text-[25px] sm:text-[29px] font-semibold tracking-[-0.03em] text-[#071923]">
                          Related
                          Articles
                        </h2>
                      </div>

                      <Link
                        to="/blog"
                        onClick={
                          scrollTop
                        }
                        className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#07899a]"
                      >
                        All Articles

                        <ArrowRight
                          size={10}
                        />
                      </Link>
                    </div>

                    {relatedLoading ? (
                      <div className="grid sm:grid-cols-2 gap-4">
                        {[1, 2].map(
                          (item) => (
                            <div
                              key={
                                item
                              }
                              className="overflow-hidden rounded-xl border border-slate-200 bg-white animate-pulse"
                            >
                              <div className="h-[155px] bg-slate-200" />

                              <div className="p-4">
                                <div className="h-3 bg-slate-200 rounded" />

                                <div className="mt-2 h-3 w-3/4 bg-slate-200 rounded" />
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-4">
                        {relatedPosts
                          .slice(
                            0,
                            4
                          )
                          .map(
                            (
                              relatedPost
                            ) => {
                              const relatedCategory =
                                relatedPost?.category &&
                                typeof relatedPost.category ===
                                  "object"
                                  ? relatedPost
                                      .category
                                      ?.name
                                  : relatedPost?.category;

                              const relatedImage =
                                getBlogImageUrl(
                                  relatedPost
                                );

                              return (
                                <Link
                                  key={
                                    relatedPost?._id ||
                                    relatedPost?.id ||
                                    relatedPost?.slug
                                  }
                                  to={`/blog/${encodeURIComponent(
                                    relatedPost.slug
                                  )}`}
                                  onClick={
                                    scrollTop
                                  }
                                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0796A8]/40 hover:shadow-[0_12px_36px_rgba(7,25,35,0.07)]"
                                >
                                  {relatedImage && (
                                    <div className="h-[155px] overflow-hidden bg-slate-100">
                                      <img
                                        src={
                                          relatedImage
                                        }
                                        alt={
                                          relatedPost?.coverImageAlt ||
                                          relatedPost?.title ||
                                          "Related article"
                                        }
                                        loading="lazy"
                                        decoding="async"
                                        onError={(
                                          event
                                        ) => {
                                          event.currentTarget.style.display =
                                            "none";
                                        }}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                      />
                                    </div>
                                  )}

                                  <div className="p-4">
                                    {relatedCategory && (
                                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#07899a]">
                                        {
                                          relatedCategory
                                        }
                                      </p>
                                    )}

                                    <h3 className="mt-1.5 text-[14px] leading-5 font-semibold text-[#071923] line-clamp-2 transition-colors group-hover:text-[#07899a]">
                                      {relatedPost?.title ||
                                        "DevZore Article"}
                                    </h3>

                                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#07899a]">
                                      Read
                                      Article

                                      <ArrowRight
                                        size={
                                          9
                                        }
                                      />
                                    </span>
                                  </div>
                                </Link>
                              );
                            }
                          )}
                      </div>
                    )}
                  </section>
                )}

                {/* =================================================
                    SERVICES
                ================================================= */}

                <section className="mt-12 border-t border-slate-200 pt-8">
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#07899a]">
                        DevZore
                        Services
                      </p>

                      <h2 className="mt-2 text-[25px] sm:text-[29px] leading-tight font-semibold tracking-[-0.03em] text-[#071923]">
                        Need help with
                        your digital
                        product?
                      </h2>
                    </div>

                    <Link
                      to="/allservices"
                      onClick={
                        scrollTop
                      }
                      className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#07899a]"
                    >
                      All Services

                      <ArrowRight
                        size={10}
                      />
                    </Link>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {SERVICES.map(
                      (
                        service,
                        index
                      ) => {
                        const Icon =
                          service.icon;

                        return (
                          <Link
                            key={
                              service.title
                            }
                            to={
                              service.path
                            }
                            onClick={
                              scrollTop
                            }
                            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0796A8]/40"
                          >
                            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#071923] to-[#18bdcb]" />

                            <div className="flex items-start justify-between gap-3">
                              <div className="w-9 h-9 rounded-xl bg-[#edf4f5] text-[#07899a] flex items-center justify-center">
                                <Icon
                                  size={
                                    15
                                  }
                                />
                              </div>

                              <span className="text-xs font-semibold text-slate-300">
                                {String(
                                  index +
                                    1
                                ).padStart(
                                  2,
                                  "0"
                                )}
                              </span>
                            </div>

                            <h3 className="mt-3 text-[13px] font-semibold text-[#071923]">
                              {
                                service.title
                              }
                            </h3>

                            <p className="mt-1.5 text-xs leading-5 text-slate-500">
                              {
                                service.description
                              }
                            </p>
                          </Link>
                        );
                      }
                    )}
                  </div>
                </section>

                {/* =================================================
                    COMMENTS
                ================================================= */}

                <section
                  ref={
                    discussionRef
                  }
                  id="discussion"
                  className="mt-12 scroll-mt-24 border-t border-slate-200 pt-8"
                >
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={
                        toggleComments
                      }
                      aria-expanded={
                        commentsOpen
                      }
                      aria-controls="blog-comments-panel"
                      className="group flex w-full items-center justify-between gap-5 px-5 py-5 text-left transition-colors hover:bg-[#f8fafb] sm:px-6"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf6f7] text-[#07899a]">
                          <MessageCircle
                            size={18}
                          />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#07899a]">
                            Discussion
                          </p>

                          <h2 className="mt-1 text-[17px] sm:text-[19px] font-semibold tracking-[-0.02em] text-[#071923]">
                            Join the
                            conversation
                          </h2>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            Share a
                            thoughtful
                            question or
                            comment about
                            this article.
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="hidden sm:inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                          {
                            comments.length
                          }{" "}
                          {comments.length ===
                          1
                            ? "comment"
                            : "comments"}
                        </span>

                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors group-hover:border-[#0796A8]/30 group-hover:text-[#07899a]">
                          <ChevronDown
                            size={14}
                            className={`transition-transform duration-300 ${
                              commentsOpen
                                ? "rotate-180"
                                : ""
                            }`}
                          />
                        </span>
                      </div>
                    </button>

                    <div
                      id="blog-comments-panel"
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        commentsOpen
                          ? "grid-rows-[1fr]"
                          : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-slate-200 bg-[#fafcfc] p-5 sm:p-6">
                          {/* COMMENT FORM */}

                          <div className="mb-5">
                            <h3 className="text-[14px] font-semibold text-[#071923]">
                              Leave a
                              comment
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              Your email
                              address will
                              not be shown
                              publicly.
                              Comments are
                              reviewed
                              before
                              publication.
                            </p>
                          </div>

                          <form
                            onSubmit={
                              handleCommentSubmit
                            }
                            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
                          >
                            <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor="blog-comment-name"
                                  className="mb-1.5 block text-xs font-bold uppercase tracking-[0.1em] text-slate-500"
                                >
                                  Name
                                </label>

                                <input
                                  id="blog-comment-name"
                                  type="text"
                                  name="name"
                                  value={
                                    commentForm.name
                                  }
                                  onChange={
                                    handleCommentChange
                                  }
                                  placeholder="Your name"
                                  autoComplete="name"
                                  minLength={
                                    2
                                  }
                                  maxLength={
                                    60
                                  }
                                  required
                                  disabled={
                                    commentSubmitting
                                  }
                                  className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] text-[#071923] outline-none placeholder:text-slate-400 transition-all focus:border-[#0796A8] focus:ring-4 focus:ring-[#0796A8]/10 disabled:bg-slate-50"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="blog-comment-email"
                                  className="mb-1.5 block text-xs font-bold uppercase tracking-[0.1em] text-slate-500"
                                >
                                  Email
                                </label>

                                <input
                                  id="blog-comment-email"
                                  type="email"
                                  name="email"
                                  value={
                                    commentForm.email
                                  }
                                  onChange={
                                    handleCommentChange
                                  }
                                  placeholder="you@example.com"
                                  autoComplete="email"
                                  maxLength={
                                    120
                                  }
                                  required
                                  disabled={
                                    commentSubmitting
                                  }
                                  className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] text-[#071923] outline-none placeholder:text-slate-400 transition-all focus:border-[#0796A8] focus:ring-4 focus:ring-[#0796A8]/10 disabled:bg-slate-50"
                                />
                              </div>
                            </div>

                            <div className="mt-4">
                              <label
                                htmlFor="blog-comment-content"
                                className="mb-1.5 block text-xs font-bold uppercase tracking-[0.1em] text-slate-500"
                              >
                                Comment
                              </label>

                              <textarea
                                id="blog-comment-content"
                                name="content"
                                value={
                                  commentForm.content
                                }
                                onChange={
                                  handleCommentChange
                                }
                                placeholder="Share your thoughts or ask a question about this article..."
                                rows={
                                  5
                                }
                                minLength={
                                  10
                                }
                                maxLength={
                                  500
                                }
                                required
                                disabled={
                                  commentSubmitting
                                }
                                className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[12px] leading-6 text-[#071923] outline-none placeholder:text-slate-400 transition-all focus:border-[#0796A8] focus:ring-4 focus:ring-[#0796A8]/10 disabled:bg-slate-50"
                              />

                              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                                <span>
                                  10–500
                                  characters
                                </span>

                                <span>
                                  {
                                    commentForm
                                      .content
                                      .length
                                  }
                                  /500
                                </span>
                              </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-4">
                              <p className="hidden text-xs leading-5 text-slate-400 sm:block">
                                Comments
                                appear
                                after
                                approval.
                              </p>

                              <button
                                type="submit"
                                disabled={
                                  commentSubmitting
                                }
                                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#0796A8] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#078899] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {commentSubmitting ? (
                                  <>
                                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                                    Submitting...
                                  </>
                                ) : (
                                  <>
                                    <Send
                                      size={
                                        11
                                      }
                                    />

                                    Submit
                                    Comment
                                  </>
                                )}
                              </button>
                            </div>
                          </form>

                          {/* COMMENTS LIST */}

                          <div className="mt-6">
                            <div className="mb-3 flex items-center justify-between">
                              <h3 className="text-[12px] font-semibold text-[#071923]">
                                Published
                                Comments
                              </h3>

                              <span className="text-xs text-slate-400">
                                {
                                  comments.length
                                }{" "}
                                approved
                              </span>
                            </div>

                            {commentsLoading && (
                              <div className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center">
                                <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-[#0796A8]" />

                                <p className="mt-2 text-xs text-slate-500">
                                  Loading
                                  comments...
                                </p>
                              </div>
                            )}

                            {!commentsLoading &&
                              commentsError && (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-5 text-red-600">
                                  {
                                    commentsError
                                  }
                                </div>
                              )}

                            {!commentsLoading &&
                              !commentsError &&
                              comments.length ===
                                0 && (
                                <div className="rounded-xl border border-slate-200 bg-white px-4 py-7 text-center">
                                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#edf6f7] text-[#07899a]">
                                    <MessageCircle
                                      size={
                                        17
                                      }
                                    />
                                  </div>

                                  <p className="mt-3 text-[12px] font-semibold text-[#071923]">
                                    No
                                    published
                                    comments
                                    yet
                                  </p>

                                  <p className="mt-1 text-xs leading-5 text-slate-500">
                                    You can be
                                    the first
                                    to join the
                                    discussion.
                                  </p>
                                </div>
                              )}

                            {!commentsLoading &&
                              !commentsError &&
                              comments.length >
                                0 && (
                                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                                  {comments.map(
                                    (
                                      comment,
                                      index
                                    ) => {
                                      const commentKey =
                                        comment?._id ||
                                        comment?.id ||
                                        `comment-${index}`;

                                      const commentAuthor =
                                        getCommentAuthorName(
                                          comment
                                        );

                                      const commentDate =
                                        getCommentDate(
                                          comment
                                        );

                                      return (
                                        <article
                                          key={
                                            commentKey
                                          }
                                          className="border-b border-slate-100 p-4 last:border-b-0 sm:p-5"
                                        >
                                          <div className="flex items-start gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#071923] text-xs font-bold text-[#28c5d4]">
                                              {commentAuthor
                                                .charAt(
                                                  0
                                                )
                                                .toUpperCase()}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                              <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h4 className="text-[13px] font-semibold text-[#071923]">
                                                  {
                                                    commentAuthor
                                                  }
                                                </h4>

                                                {commentDate && (
                                                  <time
                                                    dateTime={toISODate(
                                                      commentDate
                                                    )}
                                                    className="text-xs text-slate-400"
                                                  >
                                                    {formatDate(
                                                      commentDate
                                                    )}
                                                  </time>
                                                )}
                                              </div>

                                              <p className="mt-2 whitespace-pre-wrap break-words text-[13px] leading-6 text-slate-600 sm:text-[12px]">
                                                {comment?.content ||
                                                  ""}
                                              </p>
                                            </div>
                                          </div>
                                        </article>
                                      );
                                    }
                                  )}
                                </div>
                              )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* BACK */}

                <div className="mt-10 border-t border-slate-200 py-6">
                  <button
                    type="button"
                    onClick={
                      handleBackToBlog
                    }
                    className="group inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition-colors hover:text-[#07899a]"
                  >
                    <ArrowLeft
                      size={12}
                      className="transition-transform group-hover:-translate-x-1"
                    />

                    Explore More
                    Articles
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            CTA
        ================================================= */}

        <section className="bg-[#f7f9fa] py-10 md:py-12">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-6">
            <div className="relative overflow-hidden rounded-2xl bg-[#071923] px-5 sm:px-7 py-7 sm:py-8 text-white">
              <div className="absolute -top-24 right-[-50px] w-72 h-72 rounded-full bg-[#0796A8]/15 blur-[100px]" />

              <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#28c5d4]">
                    Work With
                    DevZore
                  </p>

                  <h2 className="mt-2 text-[24px] sm:text-[30px] leading-tight font-semibold tracking-[-0.03em]">
                    Have a software
                    or digital
                    project in mind?
                  </h2>

                  <p className="mt-2 text-[13px] sm:text-[12px] leading-6 text-slate-400">
                    Share what you
                    are planning to
                    build and discuss
                    your requirements
                    and development
                    approach with
                    DevZore.
                  </p>
                </div>

                <Link
                  to="/contact"
                  onClick={
                    scrollTop
                  }
                  className="group shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-semibold text-[#071923] transition-colors hover:bg-slate-100"
                >
                  Discuss Your
                  Project

                  <ArrowRight
                    size={11}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            ARTICLE CSS
        ================================================= */}

        <style>{`
          html {
            scroll-behavior: smooth;
          }

          .blog-content {
            width: 100%;
            max-width: 800px;
            color: #334155;
            font-size: 16px;
            line-height: 1.82;
            overflow-wrap: anywhere;
          }

          .blog-content > *:first-child {
            margin-top: 0 !important;
          }

          .blog-content > *:last-child {
            margin-bottom: 0 !important;
          }

          .blog-content p {
            margin: 0 0 1.35rem;
          }

          .blog-content h1,
          .blog-content h2,
          .blog-content h3,
          .blog-content h4,
          .blog-content h5,
          .blog-content h6 {
            color: #071923 !important;
            font-family:
              "DM Sans",
              "Segoe UI",
              Arial,
              Helvetica,
              sans-serif !important;
            font-weight: 800 !important;
            letter-spacing: -0.035em !important;
            line-height: 1.17 !important;
            scroll-margin-top: 110px;
          }

          /*
           * Old H1 article content is converted
           * to H2 before rendering. H1 remains
           * here only as defensive styling.
           */

          .blog-content h1 {
            margin: 2.6rem 0 1rem !important;
            font-size: clamp(
              2rem,
              4vw,
              2.75rem
            ) !important;
          }

          .blog-content h2 {
            margin: 2.5rem 0 0.95rem !important;
            font-size: clamp(
              1.65rem,
              3vw,
              2.15rem
            ) !important;
          }

          .blog-content h3 {
            margin: 2.1rem 0 0.8rem !important;
            font-size: clamp(
              1.35rem,
              2.5vw,
              1.7rem
            ) !important;
          }

          .blog-content h4 {
            margin: 1.9rem 0 0.7rem !important;
            font-size: 1.2rem !important;
          }

          .blog-content h5 {
            margin: 1.7rem 0 0.65rem !important;
            font-size: 1.05rem !important;
          }

          .blog-content h6 {
            margin: 1.6rem 0 0.6rem !important;
            font-size: 0.95rem !important;
            text-transform: uppercase;
            letter-spacing: 0.08em !important;
          }

          .blog-content strong,
          .blog-content b {
            color: #071923 !important;
            font-weight: 800 !important;
          }

          .blog-content em,
          .blog-content i {
            font-style: italic;
          }

          .blog-content s {
            text-decoration: line-through;
          }

          .blog-content a {
            color: #07899a !important;
            font-weight: 600;
            text-decoration: underline;
            text-decoration-color:
              rgba(
                7,
                137,
                154,
                0.35
              );
            text-underline-offset: 3px;
          }

          .blog-content a:hover {
            color: #075f70 !important;
            text-decoration-color: #075f70;
          }

          .blog-content ul,
          .blog-content ol {
            margin: 0.8rem 0 1.4rem;
            padding-left: 1.45rem;
          }

          .blog-content ul {
            list-style-type: disc;
          }

          .blog-content ol {
            list-style-type: decimal;
          }

          .blog-content li {
            margin-bottom: 0.55rem;
            padding-left: 0.1rem;
          }

          .blog-content li::marker {
            color: #0796a8;
            font-weight: 700;
          }

          .blog-content blockquote {
            margin: 1.8rem 0;
            padding:
              1rem
              1rem
              1rem
              1.25rem;
            border-left:
              3px solid
              #18bdcb;
            border-radius:
              0
              0.7rem
              0.7rem
              0;
            background: #f4f9fa;
            color: #172126;
            font-size: 15px;
            font-weight: 600;
            line-height: 1.75;
          }

          .blog-content blockquote p:last-child {
            margin-bottom: 0;
          }

          /* INLINE ARTICLE IMAGES */

          .blog-content img {
            display: block;
            width: auto !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: 560px;
            object-fit: contain;
            margin:
              1.9rem
              auto
              0.8rem !important;
            border-radius: 0.85rem;
            border:
              1px solid
              #e2e8f0;
            background: #f8fafc;
          }

          .blog-content figure {
            width: 100%;
            max-width: 100%;
            margin: 1.9rem 0;
          }

          .blog-content figure img {
            margin: 0 auto !important;
          }

          .blog-content figcaption {
            margin-top: 0.55rem;
            color: #64748b;
            font-size: 0.7rem;
            line-height: 1.55;
            font-style: italic;
            text-align: center;
          }

          .blog-content pre {
            width: 100%;
            max-width: 100%;
            overflow-x: auto;
            margin: 1.8rem 0;
            padding: 1.1rem;
            border:
              1px solid
              #16303b;
            border-radius: 0.8rem;
            background: #04111a;
            color: #e2e8f0;
            font-size: 0.8rem;
            line-height: 1.7;
          }

          .blog-content code {
            font-family:
              ui-monospace,
              SFMono-Regular,
              Menlo,
              Monaco,
              Consolas,
              "Liberation Mono",
              monospace;
          }

          .blog-content p code,
          .blog-content li code {
            padding:
              0.15rem
              0.35rem;
            border-radius: 0.3rem;
            background: #e8f1f2;
            color: #075f70;
            font-size: 0.88em;
          }

          .blog-content table {
            display: block;
            width: 100%;
            max-width: 100%;
            overflow-x: auto;
            border-collapse: collapse;
            margin: 1.8rem 0;
            font-size: 0.84rem;
          }

          .blog-content th,
          .blog-content td {
            min-width: 120px;
            padding: 0.75rem;
            border:
              1px solid
              #e2e8f0;
            text-align: left;
            vertical-align: top;
          }

          .blog-content th {
            background: #edf4f5;
            color: #071923;
            font-weight: 700;
          }

          .blog-content iframe,
          .blog-content video {
            display: block;
            width: 100%;
            max-width: 100%;
            margin: 1.8rem 0;
            border-radius: 0.8rem;
          }

          .blog-content hr {
            border: 0;
            border-top:
              1px solid
              #e2e8f0;
            margin: 2.2rem 0;
          }

          @media (max-width: 768px) {
            .blog-content {
              max-width: 100%;
              font-size: 15px;
              line-height: 1.78;
            }

            .blog-content h1 {
              margin-top:
                2rem !important;
              font-size:
                2rem !important;
            }

            .blog-content h2 {
              margin-top:
                2.1rem !important;
              font-size:
                1.65rem !important;
            }

            .blog-content h3 {
              margin-top:
                1.8rem !important;
              font-size:
                1.3rem !important;
            }

            .blog-content h4 {
              font-size:
                1.1rem !important;
            }

            .blog-content p {
              margin-bottom:
                1.15rem;
            }

            .blog-content img {
              max-height: 420px;
              margin-top:
                1.5rem !important;
            }
          }

          @media (max-width: 480px) {
            .blog-content {
              font-size: 14px;
              line-height: 1.76;
            }

            .blog-content h1 {
              font-size:
                1.8rem !important;
            }

            .blog-content h2 {
              font-size:
                1.5rem !important;
            }

            .blog-content h3 {
              font-size:
                1.22rem !important;
            }

            .blog-content h4 {
              font-size:
                1.05rem !important;
            }

            .blog-content blockquote {
              margin: 1.35rem 0;
              padding:
                0.85rem
                0.85rem
                0.85rem
                1rem;
              font-size: 14px;
            }

            .blog-content ul,
            .blog-content ol {
              padding-left:
                1.2rem;
            }

            .blog-content img {
              max-height: 330px;
              border-radius:
                0.65rem;
            }

            .blog-content pre {
              padding: 0.85rem;
              font-size: 0.74rem;
            }
          }
        `}</style>
      </div>
    </>
  );
};


export default BlogDetails; 