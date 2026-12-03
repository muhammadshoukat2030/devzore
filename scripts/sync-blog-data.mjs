/*
 * Pre-build step: pull every published post from the MongoDB-backed API
 * into src/data/blogPosts.json (+ summary). The React app and the
 * build-time renderer use these files as initial data, so every blog
 * article — including ones written in the Admin CMS after the last
 * deploy — ships as fully rendered static HTML (no JS needed by
 * crawlers or AI bots).
 *
 * The CMS triggers a Vercel rebuild on publish/update/delete, so the
 * static site follows the database automatically.
 *
 * Network failures never break the build: existing JSON is kept, but
 * still cleaned (dofollow internal links, Drive → MongoDB media URLs).
 *
 * Env: PRERENDER_API_URL (default https://devzore-backend.vercel.app/api)
 *      SYNC_BLOG_PRUNE=true  → drop local-only posts not returned by the API
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { apiOrigin, cleanArticleHtml, resolveApiUrl, rewriteLegacyImages } from "./lib/content.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../src/data");
const fullPath = path.join(dataDir, "blogPosts.json");
const summaryPath = path.join(dataDir, "blogPostsSummary.json");

const API_URL = resolveApiUrl();
const ORIGIN = apiOrigin(API_URL);
const TIMEOUT_MS = 15000;
const HEADERS = { Accept: "application/json", "X-Prerender": "1", "User-Agent": "DevZorePrerender/2.0 (build)" };

const LEGACY_SLUG = /-\d{13,}$/;

const fetchJson = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers: HEADERS, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

const mapLimit = async (items, limit, fn) => {
  const results = new Array(items.length);
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current]).catch((error) => ({ __error: error }));
    }
  });
  await Promise.all(workers);
  return results;
};

const SUMMARY_KEYS = [
  "_id", "slug", "title", "excerpt", "coverImage", "coverImagePublicId", "coverImageAlt", "tags", "status",
  "publishedAt", "scheduledAt", "readTime", "views", "likes", "featured", "seoTitle", "seoDescription",
  "seoKeywords", "category", "createdAt", "updatedAt",
];

const cleanPost = (post) => ({
  ...post,
  coverImage: rewriteLegacyImages(post.coverImage || "", ORIGIN),
  ogImage: post.ogImage ? rewriteLegacyImages(post.ogImage, ORIGIN) : post.ogImage,
  content: cleanArticleHtml(post.content || "", ORIGIN),
});

const toSummary = (post) => Object.fromEntries(SUMMARY_KEYS.filter((k) => k in post).map((k) => [k, post[k]]));

const byDateDesc = (a, b) => new Date(b.publishedAt || b.createdAt || 0) - new Date(a.publishedAt || a.createdAt || 0);

const readLocal = () => {
  try {
    return JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch {
    return [];
  }
};

const writeData = (posts) => {
  const sorted = [...posts].filter((p) => p?.slug && !LEGACY_SLUG.test(p.slug)).sort(byDateDesc);
  fs.writeFileSync(fullPath, `${JSON.stringify(sorted, null, 2)}\n`);
  fs.writeFileSync(summaryPath, `${JSON.stringify(sorted.map(toSummary), null, 2)}\n`);
  return sorted.length;
};

const main = async () => {
  // Only sync on Vercel deploys (or when asked), so local builds never
  // call the production API or rewrite the committed JSON files.
  if (!process.env.VERCEL && process.env.SYNC_BLOG !== "true") {
    console.log("ℹ️ Blog sync skipped (local build). Set SYNC_BLOG=true to pull live posts.");
    return;
  }

  const local = readLocal();
  console.log(`📝 Syncing blog posts from ${API_URL} …`);

  let remoteList = [];
  try {
    for (let page = 1; page <= 50; page += 1) {
      const json = await fetchJson(`${API_URL}/posts?limit=100&page=${page}&sort=-publishedAt`);
      const batch = Array.isArray(json?.data) ? json.data : [];
      remoteList.push(...batch);
      const pages = Number(json?.pagination?.pages) || 1;
      if (page >= pages || batch.length === 0) break;
    }
  } catch (error) {
    console.warn(`⚠️ Blog API unreachable (${error.message}). Using existing ${local.length} local posts.`);
    const count = writeData(local.map(cleanPost));
    console.log(`✅ Cleaned ${count} local posts (links + image URLs).`);
    return;
  }

  const details = await mapLimit(remoteList, 4, async (summary) => {
    const json = await fetchJson(`${API_URL}/posts/${encodeURIComponent(summary.slug)}`);
    return json?.data || null;
  });

  const remote = [];
  details.forEach((detail, i) => {
    if (detail && !detail.__error && detail.content) remote.push(detail);
    else {
      // Keep the local full copy when a detail request fails.
      const fallback = local.find((p) => p.slug === remoteList[i].slug);
      if (fallback) remote.push(fallback);
      else console.warn(`⚠️ Could not load full content for "${remoteList[i].slug}" — skipped.`);
    }
  });

  const remoteSlugs = new Set(remote.map((p) => p.slug));
  const localOnly = local.filter((p) => !remoteSlugs.has(p.slug));
  const prune = process.env.SYNC_BLOG_PRUNE === "true";

  if (localOnly.length) {
    console.log(
      `ℹ️ ${localOnly.length} local-only post(s) ${prune ? "pruned" : "kept"}: ${localOnly.map((p) => p.slug).join(", ")}`
    );
  }

  const merged = [...remote, ...(prune ? [] : localOnly)].map(cleanPost);
  const count = writeData(merged);
  console.log(`✅ Synced ${remote.length} posts from MongoDB → ${count} total blog pages.`);
};

main().catch((error) => {
  // Never fail the deploy because of the content sync.
  console.error("⚠️ Blog sync failed, continuing with existing data:", error.message);
});
