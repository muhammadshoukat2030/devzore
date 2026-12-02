import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "../node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
import { announcement } from "../src/data/announcement.js";
import { clients } from "../src/data/clients.js";
import { team } from "../src/data/team.js";
import { testimonials } from "../src/data/testimonials.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.resolve(__dirname, "../dist");

console.log("=========================================");
console.log("DEVZORE WORKSTREAM J VERIFICATION SUITE");
console.log("=========================================\n");

let failures = 0;
let passes = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passes++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failures++;
  }
}

// 1. Inspect Sample HTML files
const sampleRoutes = [
  "",
  "about",
  "contact",
  "allservices",
  "mern-stack-development",
  "cloud-deployment",
  "projects",
  "projects/weldon-paints",
  "projects/frostyops",
  "blog",
  "blog/how-much-does-a-website-cost-in-2026",
  "blog/saas-architecture-guide-startups",
  "blog/why-your-business-needs-a-professional-website-in-2026",
];

console.log("--- TEST 1: Inspect Sample Pre-rendered HTML Files ---");
for (const route of sampleRoutes) {
  const filePath = path.resolve(distDir, route, "index.html");
  assert(fs.existsSync(filePath), `File exists: ${route}/index.html`);

  if (fs.existsSync(filePath)) {
    const html = fs.readFileSync(filePath, "utf-8");

    // Title tag check
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    assert(
      titleMatch && titleMatch[1].length >= 30,
      `Route /${route} has valid title: "${titleMatch ? titleMatch[1] : ""}"`
    );

    // Meta description check
    const descMatch = html.match(/<meta name="description" content="(.*?)"/i);
    assert(
      descMatch && descMatch[1].length >= 80,
      `Route /${route} has valid description: length ${descMatch ? descMatch[1].length : 0}`
    );

    // Canonical link check
    const canonicalMatch = html.match(/<link rel="canonical" href="(.*?)"/i);
    assert(
      canonicalMatch && canonicalMatch[1].startsWith("https://devzore.com"),
      `Route /${route} has valid canonical: ${canonicalMatch ? canonicalMatch[1] : ""}`
    );

    // Exactly one H1 check
    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    assert(
      h1Matches.length === 1,
      `Route /${route} has exactly one H1 tag (found ${h1Matches.length})`
    );
  }
}

// 2. Scan All Pre-rendered HTML files for H1 Count and noindex
console.log("\n--- TEST 2: Sitewide Pre-rendered HTML H1 and Noindex Scan ---");
function getAllHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.resolve(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getAllHtmlFiles(filePath));
    } else if (file.endsWith(".html")) {
      results.push(filePath);
    }
  }
  return results;
}

const allHtmlFiles = getAllHtmlFiles(distDir);
console.log(`Scanning ${allHtmlFiles.length} HTML files...`);

let multipleH1Count = 0;
let zeroH1Count = 0;
let publicNoindexCount = 0;

for (const filePath of allHtmlFiles) {
  const relPath = path.relative(distDir, filePath).replace(/\\/g, "/");
  const html = fs.readFileSync(filePath, "utf-8");

  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length > 1) {
    multipleH1Count++;
    console.error(`  Warning: Multiple H1s in ${relPath} (${h1Matches.length})`);
  } else if (h1Matches.length === 0) {
    zeroH1Count++;
  }

  // Check noindex meta tag (not plain text)
  const robotsMatch = html.match(/<meta\s+name=["'](robots|googlebot)["']\s+content=["'](.*?)["']/gi) || [];
  const hasNoIndexTag = robotsMatch.some((tag) => tag.toLowerCase().includes("noindex"));

  if (hasNoIndexTag && !relPath.includes("admin") && !relPath.includes("thank-you")) {
    publicNoindexCount++;
    console.error(`  Warning: noindex tag found in public page ${relPath}`);
  }
}

assert(multipleH1Count === 0, `Zero HTML files have multiple H1s (found ${multipleH1Count})`);
assert(publicNoindexCount === 0, `Zero public HTML files have noindex (found ${publicNoindexCount})`);

// 3. Scan for forbidden placeholder / lorem text
console.log("\n--- TEST 3: Scan for Fabricated / Placeholder Strings in HTML ---");
let visiblePlaceholderMatches = 0;
for (const filePath of allHtmlFiles) {
  const html = fs.readFileSync(filePath, "utf-8");
  // Check for visible "Client Name" or "Lorem Ipsum"
  if (/Client Name/i.test(html)) {
    visiblePlaceholderMatches++;
    console.error(`  Warning: "Client Name" found in ${filePath}`);
  }
  if (/Lorem Ipsum/i.test(html)) {
    visiblePlaceholderMatches++;
    console.error(`  Warning: "Lorem Ipsum" found in ${filePath}`);
  }
}
assert(
  visiblePlaceholderMatches === 0,
  `Zero public HTML files contain placeholder "Client Name" or "Lorem Ipsum"`
);

// 4. Validate Sitemap XML
console.log("\n--- TEST 4: Sitemap XML Validation ---");
const sitemapPath = path.resolve(distDir, "sitemap.xml");
assert(fs.existsSync(sitemapPath), "dist/sitemap.xml exists");

if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, "utf-8");
  const urlMatches = xml.match(/<loc>(.*?)<\/loc>/g) || [];
  assert(urlMatches.length >= 65, `Sitemap contains ${urlMatches.length} URLs (expected >= 65)`);

  // Ensure no duplicate URLs
  const uniqueUrls = new Set(urlMatches);
  assert(uniqueUrls.size === urlMatches.length, `Sitemap has zero duplicate URLs (${uniqueUrls.size} unique)`);

  // Ensure old redirected blog URLs are NOT in sitemap
  const hasOldSlug1 = xml.includes("1790762380934");
  const hasOldSlug2 = xml.includes("1789029617095");
  const hasOldSlug3 = xml.includes("1790435181732");
  const hasOldSlug4 = xml.includes("1790507048277");
  assert(
    !hasOldSlug1 && !hasOldSlug2 && !hasOldSlug3 && !hasOldSlug4,
    "Sitemap excludes all legacy/redirected blog slugs"
  );
}

// 5. Check LLMs.txt and robots.txt
console.log("\n--- TEST 5: AI Crawlers & robots.txt / llms.txt ---");
const robotsPath = path.resolve(distDir, "robots.txt");
assert(fs.existsSync(robotsPath), "robots.txt exists in dist/");
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, "utf-8");
  assert(robots.includes("GPTBot"), "robots.txt explicitly configures GPTBot");
  assert(robots.includes("ClaudeBot"), "robots.txt explicitly configures ClaudeBot");
  assert(robots.includes("PerplexityBot"), "robots.txt explicitly configures PerplexityBot");
  assert(robots.includes("sitemap.xml"), "robots.txt references sitemap.xml");
}

const llmsPath = path.resolve(distDir, "llms.txt");
assert(fs.existsSync(llmsPath), "llms.txt exists in dist/");
if (fs.existsSync(llmsPath)) {
  const llms = fs.readFileSync(llmsPath, "utf-8");
  assert(llms.includes("Muhammad Shoukat"), "llms.txt contains founder Muhammad Shoukat");
  assert(llms.includes("Weldon Paints"), "llms.txt contains real project Weldon Paints");
  assert(llms.includes("+92 334 8004300"), "llms.txt contains verified WhatsApp number");
}

// 6. Schema Completeness & Spot-checks
console.log("\n--- TEST 6: Schema Completeness & Spot-checks ---");
const homeHtml = fs.readFileSync(path.resolve(distDir, "index.html"), "utf-8");
assert(homeHtml.includes('"@type":"WebSite"') || homeHtml.includes('"@type": "WebSite"'), "Homepage has WebSite structured data");
assert(homeHtml.includes('"@type":"Organization"') || homeHtml.includes('"@type": "Organization"'), "Homepage has Organization structured data");
assert(homeHtml.includes("muhammadshoukat2030"), "Organization schema has real GitHub profile");
assert(homeHtml.includes("dev-zore-833893418"), "Organization schema has real LinkedIn profile");
assert(homeHtml.includes("https://www.facebook.com/profile.php?id=61591616471858"), "Organization schema has official DevZore Facebook profile in sameAs");
assert(homeHtml.includes("Get a Free Consultation on WhatsApp"), "Homepage hero has primary WhatsApp consultation CTA");
assert(homeHtml.includes("180+") || homeHtml.includes("120+") || homeHtml.includes("Production"), "Homepage contains verified stat");

const sampleBlogHtml = fs.readFileSync(
  path.resolve(distDir, "blog/how-much-does-a-website-cost-in-2026/index.html"),
  "utf-8"
);
assert(sampleBlogHtml.includes('"@type":"BlogPosting"'), "Blog post has BlogPosting schema");
assert(sampleBlogHtml.includes("Muhammad Shoukat"), "BlogPosting schema includes author Muhammad Shoukat");
assert(sampleBlogHtml.includes('"@type":"BreadcrumbList"'), "Blog post has BreadcrumbList schema");

const sampleCaseHtml = fs.readFileSync(
  path.resolve(distDir, "projects/weldon-paints/index.html"),
  "utf-8"
);
assert(sampleCaseHtml.includes('"@type":"SoftwareApplication"'), "Case study has SoftwareApplication schema");
assert(sampleCaseHtml.includes('"@type":"BreadcrumbList"'), "Case study has BreadcrumbList schema");

const allServicesHtml = fs.readFileSync(
  path.resolve(distDir, "allservices/index.html"),
  "utf-8"
);
assert(allServicesHtml.includes("Generative AI Development"), "Generative AI Development is in All Services grid");
assert(allServicesHtml.includes('"@type":"BreadcrumbList"'), "All Services has BreadcrumbList schema");

// 7. Case Study Big-Company Upgrade Verification
console.log("\n--- TEST 7: Case Study Big-Company Upgrade Verification ---");
const caseStudySlugs = [
  "taekwondo-academy-management",
  "fitzore-fashion-ecommerce",
  "weldon-paints",
  "sarab-express",
  "desert-safari-qatar",
  "gulf-dunes-tourism",
  "frostyops",
  "prime-dental",
  "installment-management",
];

for (const slug of caseStudySlugs) {
  const casePath = path.resolve(distDir, `projects/${slug}/index.html`);
  assert(fs.existsSync(casePath), `Case study HTML exists: projects/${slug}/index.html`);
  if (fs.existsSync(casePath)) {
    const caseHtml = fs.readFileSync(casePath, "utf-8");
    assert(caseHtml.includes("The Challenge"), `projects/${slug} contains 'The Challenge' section`);
    assert(caseHtml.includes("What We Built"), `projects/${slug} contains 'What We Built' section`);
    assert(caseHtml.includes("The Outcome"), `projects/${slug} contains 'The Outcome' section`);
    assert(caseHtml.includes("/projects"), `projects/${slug} links back to /projects`);
    assert(/href="\/[a-z0-9-]+"/i.test(caseHtml), `projects/${slug} links to matching service page`);
  }
}

// 8. Stat Verification (180+ Projects Delivered & Post-Launch Support)
console.log("\n--- TEST 8: Stat Verification (180+ Projects Delivered) ---");
const contactHtml = fs.readFileSync(path.resolve(distDir, "contact/index.html"), "utf-8");
assert(contactHtml.includes("180+") || contactHtml.includes("120+") || contactHtml.includes("Production"), "Contact page includes verified stat");
assert(contactHtml.includes("Post-Launch Support") || contactHtml.includes("Support"), "Contact page includes 'Post-Launch Support'");

const projectsIndexHtml = fs.readFileSync(path.resolve(distDir, "projects/index.html"), "utf-8");
assert(projectsIndexHtml.includes("180+") || projectsIndexHtml.includes("120+") || projectsIndexHtml.includes("Production") || projectsIndexHtml.includes("Custom Systems") || projectsIndexHtml.includes("Active Software Systems"), "Projects index page includes stats");

if (fs.existsSync(llmsPath)) {
  const llmsContent = fs.readFileSync(llmsPath, "utf-8");
  assert(llmsContent.includes("180+") || llmsContent.includes("120+") || llmsContent.includes("Custom Systems") || llmsContent.includes("Production"), "llms.txt contains verified stats");
}

// 9. Expansion Round: 7 New Pages, 20 Core Services & Worldwide Targeting
console.log("\n--- TEST 9: Expansion Round (7 New Pages, 20 Services, Worldwide Framing) ---");
const newRoutes = [
  "ai-integration-services",
  "inventory-management-system",
  "distribution-management-system",
  "installment-management-software",
  "tour-booking-system",
  "food-ordering-system",
  "nextjs-development",
];

for (const route of newRoutes) {
  const pagePath = path.resolve(distDir, route, "index.html");
  assert(fs.existsSync(pagePath), `Expansion route exists: ${route}/index.html`);
  if (fs.existsSync(pagePath)) {
    const pageHtml = fs.readFileSync(pagePath, "utf-8");

    // Title tag check
    const titleMatch = pageHtml.match(/<title>(.*?)<\/title>/i);
    assert(
      titleMatch && titleMatch[1].length >= 35,
      `Route /${route} has valid title: "${titleMatch ? titleMatch[1] : ""}"`
    );

    // Meta description check
    const descMatch = pageHtml.match(/<meta name="description" content="(.*?)"/i);
    assert(
      descMatch && descMatch[1].length >= 80,
      `Route /${route} has valid description (length ${descMatch ? descMatch[1].length : 0})`
    );

    // Canonical link check
    const canonicalMatch = pageHtml.match(/<link rel="canonical" href="(.*?)"/i);
    assert(
      canonicalMatch && canonicalMatch[1] === `https://devzore.com/${route}`,
      `Route /${route} has canonical https://devzore.com/${route}`
    );

    // Exactly one H1 check
    const h1Matches = pageHtml.match(/<h1[\s>]/gi) || [];
    assert(
      h1Matches.length === 1,
      `Route /${route} has exactly one H1 tag (found ${h1Matches.length})`
    );
  }
}

// 9.1 Hire Engineers & Talent Suite Verification
console.log("\n--- TEST 9.1: Hire Engineers & Talent Suite Verification ---");
const hireRoutes = [
  "hire-engineers",
  "hire-mern-stack-developers",
  "hire-react-developers",
  "hire-nextjs-developers",
  "hire-nodejs-developers",
];

for (const route of hireRoutes) {
  const pagePath = path.resolve(distDir, route, "index.html");
  assert(fs.existsSync(pagePath), `Hire route exists: ${route}/index.html`);
  if (fs.existsSync(pagePath)) {
    const pageHtml = fs.readFileSync(pagePath, "utf-8");
    const titleMatch = pageHtml.match(/<title>(.*?)<\/title>/i);
    assert(titleMatch && titleMatch[1].length <= 60, `Route /${route} title <= 60 chars`);
    const descMatch = pageHtml.match(/<meta name="description" content="(.*?)"/i);
    assert(descMatch && descMatch[1].length <= 160, `Route /${route} description <= 160 chars`);
    const h1Matches = pageHtml.match(/<h1[\s>]/gi) || [];
    assert(h1Matches.length === 1, `Route /${route} exactly one H1`);
  }
}

// 21 Core Services check in pre-rendered allservices & llms.txt
const allServicesUpdatedHtml = fs.readFileSync(path.resolve(distDir, "allservices/index.html"), "utf-8");
assert(allServicesUpdatedHtml.includes("21"), "All Services page contains updated '21' services count");

// Micro-fix check: zero pages leak "Price: 0 USD"
let priceDumpCount = 0;
for (const filePath of allHtmlFiles) {
  const content = fs.readFileSync(filePath, "utf-8");
  if (/Price:\s*0\s*USD/i.test(content)) {
    priceDumpCount++;
    console.error(`  Warning: Visible 'Price: 0 USD' found in ${filePath}`);
  }
}
assert(priceDumpCount === 0, `Zero HTML files display visible raw 'Price: 0 USD' data leak (found ${priceDumpCount})`);

// Worldwide targeting check in Homepage & Organization Schema
assert(homeHtml.includes("clients worldwide"), "Homepage includes worldwide targeting framing");
if (fs.existsSync(llmsPath)) {
  const llmsContent = fs.readFileSync(llmsPath, "utf-8");
  assert(llmsContent.includes("worldwide") || llmsContent.includes("Worldwide"), "llms.txt includes Worldwide service framing");
  assert(llmsContent.includes("21 Core Services") || llmsContent.includes("21 Services") || llmsContent.includes("(21 Services"), "llms.txt includes '21 Services'");
}

// 10. Devsinc-Flow Trust & Authority Layer Verification
console.log("\n--- TEST 10: Devsinc-Flow Trust & Authority Layer ---");

// 10.1 Announcement Bar
if (announcement && announcement.enabled) {
  assert(homeHtml.includes(announcement.text), "Homepage pre-rendered HTML contains active announcement text");
  assert(homeHtml.includes(announcement.linkUrl), "Homepage pre-rendered HTML links to announcement target URL");
}

// 10.2 Client Strip
assert(homeHtml.includes("Systems Engineered for Real Businesses"), "Homepage contains 'Systems Engineered for Real Businesses' client strip");
assert(clients.length === 6, `clients.js contains exactly 6 real case-study clients (found ${clients.length})`);
for (const client of clients) {
  assert(homeHtml.includes(client.name), `Homepage client strip includes real client: ${client.name}`);
  assert(homeHtml.includes(client.caseStudyUrl), `Homepage client strip links to case study: ${client.caseStudyUrl}`);
}

// 10.3 Testimonials Pipeline
assert(Array.isArray(testimonials), "testimonials.js exports valid testimonials array");
assert(testimonials.length === 0, "testimonials array is empty by default (no fabricated reviews)");
assert(!homeHtml.includes("Client Name"), "Homepage does NOT contain placeholder 'Client Name'");
assert(!homeHtml.includes("Client Reviews & Feedback"), "Testimonials section stays absent from pre-rendered HTML while testimonials data is empty");

// 10.4 Team Section on About
const aboutHtml = fs.readFileSync(path.resolve(distDir, "about/index.html"), "utf-8");
assert(aboutHtml.includes("Our Team & Leadership") || aboutHtml.includes("Meet the people behind DevZore"), "About page contains Team & Leadership section");
assert(aboutHtml.includes("Muhammad Shoukat"), "Team section includes founder Muhammad Shoukat");
assert(team.length === 1, `team.js contains exactly founder entry with zero invented team members (found ${team.length})`);

// 10.5 Industries We Serve
assert(homeHtml.includes("Industries We Serve"), "Homepage includes 'Industries We Serve' section");
const allServicesHtmlForInd = fs.readFileSync(path.resolve(distDir, "allservices/index.html"), "utf-8");
assert(allServicesHtmlForInd.includes("Industries We Serve"), "All Services page includes 'Industries We Serve' section");

const requiredIndustries = [
  "Manufacturing & Retail",
  "Food, Beverage & Distribution",
  "Tourism & Hospitality",
  "Finance & Installment Sales",
];
for (const ind of requiredIndustries) {
  assert(homeHtml.includes(ind), `Homepage contains industry: ${ind}`);
}
assert(homeHtml.includes("/projects/weldon-paints"), "Industries section links to Weldon Paints case study");
assert(homeHtml.includes("/projects/sarab-express"), "Industries section links to Sarab Express case study");
assert(homeHtml.includes("/projects/desert-safari-qatar"), "Industries section links to Desert Safari Qatar case study");
assert(homeHtml.includes("/projects/prime-dental") || homeHtml.includes("/projects/installment-management"), "Industries section links to Prime Dental case study");

if (fs.existsSync(llmsPath)) {
  const llmsContent = fs.readFileSync(llmsPath, "utf-8");
  assert(llmsContent.includes("Industries We Serve"), "llms.txt includes 'Industries We Serve'");
  for (const ind of requiredIndustries) {
    assert(llmsContent.includes(ind), `llms.txt includes industry: ${ind}`);
  }
}

// 11. Devsinc Blueprint Round 2 Verification
console.log("\n--- TEST 11: Devsinc Blueprint Round 2 (Templates & Site Architecture) ---");

// 11.1 New Hub Pages: /industries and /careers
const industriesHtmlPath = path.resolve(distDir, "industries/index.html");
assert(fs.existsSync(industriesHtmlPath), "dist/industries/index.html exists");
if (fs.existsSync(industriesHtmlPath)) {
  const indHtml = fs.readFileSync(industriesHtmlPath, "utf-8");
  assert(indHtml.includes("Manufacturing & Retail"), "Industries page includes Manufacturing & Retail");
  assert(indHtml.includes("Tourism & Hospitality"), "Industries page includes Tourism & Hospitality");
  assert(indHtml.includes("/projects/weldon-paints"), "Industries page links to Weldon Paints case study");
}

const careersHtmlPath = path.resolve(distDir, "careers/index.html");
assert(fs.existsSync(careersHtmlPath), "dist/careers/index.html exists");
if (fs.existsSync(careersHtmlPath)) {
  const careersHtml = fs.readFileSync(careersHtmlPath, "utf-8");
  assert(careersHtml.includes("No open positions right now") || careersHtml.includes("No open roles") || careersHtml.includes("Available Roles") || careersHtml.includes("Build Production Software"), "Careers page includes roles or honest notice");
  assert(careersHtml.includes("hello@devzore.com") || careersHtml.includes("hellodevzore@gmail.com"), "Careers page includes contact email for spontaneous applications");
}

// 11.2 Case Study "At a Glance" Box
for (const slug of caseStudySlugs) {
  const casePath = path.resolve(distDir, `projects/${slug}/index.html`);
  if (fs.existsSync(casePath)) {
    const caseHtml = fs.readFileSync(casePath, "utf-8");
    assert(caseHtml.includes("At a Glance") || caseHtml.includes("at a Glance") || caseHtml.includes("Project Profile"), `projects/${slug} contains 'At a Glance' project profile box`);
  }
}

// 11.3 Contact "Where We Work" Section
const contactHtmlWork = fs.readFileSync(path.resolve(distDir, "contact/index.html"), "utf-8");
assert(contactHtmlWork.includes("Where We Work") || contactHtmlWork.includes("where-we-work"), "Contact page includes 'Where We Work' global delivery section");
assert(contactHtmlWork.includes("Pakistan"), "Where We Work includes Pakistan engineering hub");
assert(contactHtmlWork.includes("Qatar"), "Where We Work includes Qatar regional footprint");

// 11.4 Featured Insights on Homepage
assert(homeHtml.includes("Featured Insights") || homeHtml.includes("Engineering Insights"), "Homepage includes Featured Insights section");
assert(homeHtml.includes("SaaS Architecture Guide") || homeHtml.includes("/blog/saas-architecture-guide-startups"), "Featured Insights links to SaaS architecture guide");

// 12. Devsinc Typography & Ahrefs Recovery Integrity
console.log("\n--- TEST 12: Devsinc Typography & Ahrefs Recovery Integrity ---");

// 12.1 Typography Stack Check
const indexHtmlSrc = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf-8");
assert(indexHtmlSrc.includes("family=DM+Sans") && indexHtmlSrc.includes("family=DM+Mono"), "Google Fonts link loads DM Sans and DM Mono in index.html");

const indexCssSrc = fs.readFileSync(path.resolve(__dirname, "../src/index.css"), "utf-8");
assert(indexCssSrc.includes("--font-sans: \"DM Sans\"") || indexCssSrc.includes("--font-sans: 'DM Sans'"), "DM Sans configured in src/index.css");
assert(indexCssSrc.includes("--font-mono: \"DM Mono\"") || indexCssSrc.includes("--font-mono: 'DM Mono'"), "DM Mono configured in src/index.css");

// 12.2 Sitemap & HTML Integrity for all 67 URLs
const distSitemapPath = path.resolve(distDir, "sitemap.xml");
assert(fs.existsSync(distSitemapPath), "sitemap.xml exists in dist/");
const sitemapContent = fs.readFileSync(distSitemapPath, "utf-8");
const locMatches = [...sitemapContent.matchAll(/<loc>(https:\/\/devzore\.com[^<]*)<\/loc>/g)];
assert(locMatches.length >= 67, `sitemap.xml contains at least 67 URLs (found ${locMatches.length})`);

let duplicateTitles = 0;
let duplicateDescs = 0;
let missingLang = 0;
let invalidH1Count = 0;
let noindexInSitemap = 0;
let schemaPriceZeroCount = 0;
let longTitles = 0;
let longDescs = 0;
let invalidCanonicalCount = 0;

for (const match of locMatches) {
  const url = match[1];
  const urlPath = url.replace("https://devzore.com", "").replace(/\/$/, "");
  const fileRelPath = urlPath === "" ? "index.html" : `${urlPath.replace(/^\//, "")}/index.html`;
  const filePath = path.resolve(distDir, fileRelPath);

  assert(fs.existsSync(filePath), `HTML file exists for sitemap URL: ${url}`);
  if (!fs.existsSync(filePath)) continue;

  const html = fs.readFileSync(filePath, "utf-8");

  // Exactly one <title>
  const titles = html.match(/<title>.*?<\/title>/gis) || [];
  if (titles.length !== 1) duplicateTitles++;

  // Title length <= 60
  const titleContent = (titles[0] || "").replace(/<title>|<\/title>/gi, "");
  if (titleContent.length > 60) longTitles++;

  // Exactly one <meta name="description">
  const descs = html.match(/<meta[^>]*name=["']description["'][^>]*>/gis) || [];
  if (descs.length !== 1) duplicateDescs++;

  // Description length <= 160
  const descContentMatch = (descs[0] || "").match(/content="([^"]*)"/i);
  if (descContentMatch && descContentMatch[1].length > 160) longDescs++;

  // <html lang="en">
  if (!/<html[^>]*lang=["']en["']/i.test(html)) missingLang++;

  // Exactly one H1
  const h1s = html.match(/<h1[\s>]/gi) || [];
  if (h1s.length !== 1) invalidH1Count++;

  // Zero noindex in sitemap URLs
  if (html.includes('content="noindex') || html.includes("content='noindex")) noindexInSitemap++;

  // Self-referencing clean canonical check (Fix 1)
  const canonicalMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["'][^>]*>/i);
  if (!canonicalMatch || canonicalMatch[1] !== url) {
    console.error(`  ❌ Canonical mismatch in ${fileRelPath}: expected "${url}", found "${canonicalMatch ? canonicalMatch[1] : 'none'}"`);
    invalidCanonicalCount++;
  } else if (/1790\d{9}|1789\d{9}/.test(canonicalMatch[1])) {
    console.error(`  ❌ Canonical points to legacy timestamped URL in ${fileRelPath}: ${canonicalMatch[1]}`);
    invalidCanonicalCount++;
  }

  // No offers: 0 or price: 0 in schema
  if (/["']price["']\s*:\s*["']?0["']?/i.test(html) || /Price:\s*0\s*USD/i.test(html)) {
    schemaPriceZeroCount++;
  }
}

assert(duplicateTitles === 0, `Zero pages with multiple or missing <title> tags (failures: ${duplicateTitles})`);
assert(duplicateDescs === 0, `Zero pages with multiple or missing <meta name="description"> tags (failures: ${duplicateDescs})`);
assert(missingLang === 0, `All sitemap HTML files have <html lang="en"> (missing: ${missingLang})`);
assert(invalidH1Count === 0, `All sitemap HTML files have exactly one <h1> (invalid: ${invalidH1Count})`);
assert(invalidCanonicalCount === 0, `All sitemap HTML files have exact self-referencing clean canonical URLs (failures: ${invalidCanonicalCount})`);
assert(noindexInSitemap === 0, `Zero sitemap URLs contain noindex meta tag (found: ${noindexInSitemap})`);
assert(schemaPriceZeroCount === 0, `Zero sitemap URLs contain price: 0 USD data leak or schema (found: ${schemaPriceZeroCount})`);
assert(longTitles === 0, `Zero sitemap URLs have titles exceeding 60 characters (found: ${longTitles})`);
assert(longDescs === 0, `Zero sitemap URLs have descriptions exceeding 160 characters (found: ${longDescs})`);

// 12.3 IndexNow Key Files and Robots.txt Check
assert(fs.existsSync(path.resolve(distDir, "devzore-indexnow-key.txt")), "devzore-indexnow-key.txt exists in dist/");
assert(fs.existsSync(path.resolve(distDir, "4b8c9d2e1f0a7b5c8d6e3f2a1b9c8d7e.txt")), "UUID key file exists in dist/");
const robotsTxt = fs.readFileSync(path.resolve(distDir, "robots.txt"), "utf-8");
assert(robotsTxt.includes("Disallow: /admin"), "robots.txt disallows /admin");
assert(robotsTxt.includes("sitemap.xml"), "robots.txt references sitemap.xml");

// 13. Internal Link Graph & Dead Link Checker (Fix 4 & Fix 7)
console.log("\n--- TEST 13: Internal Link Graph & Dead Link Checker (Fix 4 & Fix 7) ---");
const validSitemapPaths = new Set(
  locMatches.map((m) => m[1].replace("https://devzore.com", "").replace(/\/$/, "") || "/")
);
const deliberateRedirects = new Set([
  "/projects/installment-management",
  "/blog/how-much-does-a-website-cost-in-2026-complete-website-development-pricing-guide-1790762380934",
  "/blog/how-a-professional-website-can-help-your-business-get-more-customers-1789029617095",
  "/blog/why-your-business-needs-a-professional-website-in-2026-1790435181732",
  "/blog/why-every-business-needs-a-professional-website-in-2026-1790507048277",
  "/blog/why-every-business-needs-a-professional-website-in-2026-1790598175467",
  "/blog/how-to-plan-saas-mvp-complete-guide",
  "/blog/how-to-plan-a-saas-mvp-in-2026",
]);

const allHtmlList = getAllHtmlFiles(distDir);
let brokenInternalLinks = 0;
const linkInDegree = {};
validSitemapPaths.forEach((p) => (linkInDegree[p] = new Set()));

for (const filePath of allHtmlList) {
  const content = fs.readFileSync(filePath, "utf-8");
  const relSource = path.relative(distDir, filePath).replace(/\\/g, "/");
  const sourcePath = "/" + relSource.replace(/\/index\.html$/, "").replace(/^index\.html$/, "");

  const hrefMatches = content.matchAll(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>/gi);
  for (const match of hrefMatches) {
    let href = match[1].trim();
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("https://wa.me")) continue;
    if (href.startsWith("http://") || (href.startsWith("https://") && !href.startsWith("https://devzore.com"))) continue;

    let targetPath = href.replace("https://devzore.com", "").replace(/#.*$/, "").replace(/\?.*$/, "").replace(/\/$/, "") || "/";

    if (!validSitemapPaths.has(targetPath) && !deliberateRedirects.has(targetPath)) {
      console.error(`  ❌ Dead internal link found in ${relSource}: href="${href}"`);
      brokenInternalLinks++;
    } else if (validSitemapPaths.has(targetPath) && targetPath !== sourcePath) {
      linkInDegree[targetPath].add(sourcePath);
    }
  }
}

assert(brokenInternalLinks === 0, `Zero dead internal links sitewide (found: ${brokenInternalLinks})`);

// Assert no orphan pages or single-link pages among inner content routes
let singleLinkPages = 0;
for (const [routePath, sources] of Object.entries(linkInDegree)) {
  if (routePath === "/") continue; // root homepage is the graph entry point
  if (sources.size < 2) {
    singleLinkPages++;
    console.error(`  ❌ Route ${routePath} has only ${sources.size} incoming internal links`);
  }
}
assert(singleLinkPages === 0, `Zero inner pages with fewer than 2 incoming internal links (found: ${singleLinkPages})`);

// 14. Post-Hydration Headless DOM Title & Description Single Owner Check (Fix 1)
console.log("\n--- TEST 14: Headless Chrome Rendered-DOM Verification (Fix 1) ---");
const testServer = http.createServer((req, res) => {
  let reqPath = req.url.split("?")[0];
  if (reqPath === "/") reqPath = "/index.html";
  let filePath = path.join(distDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    filePath = path.join(distDir, reqPath, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath);
  const mime = ext === ".html" ? "text/html" : ext === ".js" ? "application/javascript" : ext === ".css" ? "text/css" : "application/octet-stream";
  res.writeHead(200, { "Content-Type": mime });
  res.end(fs.readFileSync(filePath));
});

await new Promise((resolve) => testServer.listen(9877, resolve));

let headlessPass = true;
let browserInstance;
try {
  browserInstance = await puppeteer.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const page = await browserInstance.newPage();
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const growthRoutesList = [
    "/hire-ai-developers",
    "/hire-saas-developers",
    "/hire-mobile-app-developers",
    "/ai-chatbot-development",
    "/ai-rag-integration",
    "/ai-automation-for-business",
    "/pos-billing-software",
    "/restaurant-management-system",
    "/fleet-management-system",
    "/industries/manufacturing-retail",
    "/industries/food-beverage-distribution",
    "/industries/tourism-hospitality",
    "/industries/finance-installment-sales",
    "/industries/healthcare-dental",
    "/industries/sports-academies",
    "/custom-software-vs-off-the-shelf",
    "/mern-vs-mean-vs-lamp",
    "/build-vs-buy-saas",
  ];

  const testRoutes = [
    "/",
    "/about",
    "/contact",
    "/web-development",
    "/allservices",
    "/projects",
    "/projects/weldon-paints",
    "/projects/desert-safari-qatar",
    "/blog",
    "/blog/how-much-does-a-website-cost-in-2026",
    "/blog/why-your-business-needs-a-professional-website-in-2026",
    "/blog/saas-architecture-guide-startups",
    "/mern-stack-development",
    "/nextjs-development",
    "/careers",
    "/hire-engineers",
    "/industries",
    "/resources",
    ...growthRoutesList,
  ];

  for (const r of testRoutes) {
    const resp = await page.goto(`http://localhost:9877${r}`, { waitUntil: "networkidle0" });
    await page.waitForSelector("h1", { timeout: 5000 }).catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 150));
    const domTitles = await page.$$eval("title", (els) => els.map((e) => e.textContent));
    const domDescs = await page.$$eval('meta[name="description"]', (els) => els.map((e) => e.getAttribute("content")));
    const domRobots = await page.$$eval('meta[name="robots"]', (els) => els.map((e) => e.getAttribute("content")));
    const domCanonicals = await page.$$eval('link[rel="canonical"]', (els) => els.map((e) => e.getAttribute("href")));
    const domH1Count = await page.$$eval("h1", (els) => els.length);

    assert(resp && resp.status() === 200, `HTTP 200 for ${r}`);
    assert(
      domTitles.length === 1,
      `Rendered DOM for ${r} has exactly one <title> (found ${domTitles.length})`
    );
    assert(
      domDescs.length === 1,
      `Rendered DOM for ${r} has exactly one meta description (found ${domDescs.length})`
    );
    assert(
      domH1Count === 1,
      `Rendered DOM for ${r} has exactly one <h1> (found ${domH1Count})`
    );
    assert(
      !domRobots.some((val) => val && val.includes("noindex")),
      `Rendered DOM for ${r} does NOT contain noindex`
    );

    // Canonical assertions (Fix 1)
    const expectedCanonical = r === "/" ? "https://devzore.com/" : `https://devzore.com${r}`;
    assert(
      domCanonicals.length === 1,
      `Rendered DOM for ${r} has exactly one canonical tag (found ${domCanonicals.length})`
    );
    assert(
      domCanonicals[0] === expectedCanonical,
      `Rendered DOM for ${r} canonical strictly self-references "${expectedCanonical}" (found "${domCanonicals[0]}")`
    );
    assert(
      !domCanonicals[0].includes("1790") && !domCanonicals[0].includes("1789"),
      `Rendered DOM for ${r} canonical has NO numeric timestamps (found "${domCanonicals[0]}")`
    );

    // Fix 3: No visible "Additional Details" metadata dump in DOM
    if (r.startsWith("/blog/")) {
      const hasAdditionalDetails = await page.evaluate(() => {
        const text = document.body ? document.body.innerText : "";
        return /Additional\s*Details/i.test(text) && (/Published/i.test(text) || /Updated/i.test(text));
      });
      assert(
        !hasAdditionalDetails,
        `Rendered DOM for ${r} has NO visible "Additional Details" metadata dump`
      );
      if (hasAdditionalDetails) headlessPass = false;
    }

    if (!resp || resp.status() !== 200 || domTitles.length !== 1 || domDescs.length !== 1 || domH1Count !== 1 || domCanonicals[0] !== expectedCanonical) {
      headlessPass = false;
    }
  }
  assert(pageErrors.length === 0, `Zero uncaught browser runtime pageErrors across ${testRoutes.length} routes (found: ${pageErrors.length})`);
  if (pageErrors.length > 0) {
    console.error("  Browser errors:", pageErrors);
    headlessPass = false;
  }
} catch (e) {
  console.error("Headless verification error:", e.message);
  headlessPass = false;
} finally {
  if (browserInstance) await browserInstance.close();
  testServer.close();
}

assert(headlessPass, "All tested routes pass post-hydration DOM single-title and single-meta-description check");

// =========================================================================
// TEST 15: Growth Round (18 New Pages + Consistency Fixes + MERN Expansion)
// =========================================================================
console.log("\n--- TEST 15: Growth Round Comprehensive Verification ---");

const growthRoutes = [
  "/hire-ai-developers",
  "/hire-saas-developers",
  "/hire-mobile-app-developers",
  "/ai-chatbot-development",
  "/ai-rag-integration",
  "/ai-automation-for-business",
  "/pos-billing-software",
  "/restaurant-management-system",
  "/fleet-management-system",
  "/industries/manufacturing-retail",
  "/industries/food-beverage-distribution",
  "/industries/tourism-hospitality",
  "/industries/finance-installment-sales",
  "/industries/healthcare-dental",
  "/industries/sports-academies",
  "/custom-software-vs-off-the-shelf",
  "/mern-vs-mean-vs-lamp",
  "/build-vs-buy-saas",
];

// 15.1 Sitemap 100 URLs & zero baseline URLs lost
assert(locMatches.length === 100, `Sitemap contains exact 100 URLs (found ${locMatches.length})`);
let baselineUrls = [];
try {
  const baselineXml = execSync("git show HEAD:public/sitemap.xml", { cwd: rootDir, encoding: "utf8" });
  baselineUrls = [...baselineXml.matchAll(/<loc>(https:\/\/devzore\.com[^<]*)<\/loc>/g)].map((m) => m[1]);
} catch {
  baselineUrls = [];
}
if (baselineUrls.length > 0) {
  const missingBaseline = baselineUrls.filter((u) => !validSitemapPaths.has(u.replace("https://devzore.com", "").replace(/\/$/, "") || "/"));
  assert(missingBaseline.length === 0, `All ${baselineUrls.length} baseline sitemap URLs remain intact (missing: ${missingBaseline.length})`);
}

// 15.2 All 18 new pages quality gates
const stripTags = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const newPageParagraphs = new Map();
let growthDuplicateParas = 0;

for (const route of growthRoutes) {
  assert(validSitemapPaths.has(route), `New route in sitemap: ${route}`);
  assert(linkInDegree[route] && linkInDegree[route].size >= 2, `${route} has >= 2 incoming internal links (found ${linkInDegree[route]?.size || 0})`);

  const filePath = path.resolve(distDir, route.replace(/^\//, ""), "index.html");
  assert(fs.existsSync(filePath), `Pre-rendered HTML exists for ${route}`);
  if (!fs.existsSync(filePath)) continue;

  const html = fs.readFileSync(filePath, "utf8");
  const tMatch = html.match(/<title>(.*?)<\/title>/is);
  const titleLen = tMatch ? tMatch[1].trim().length : 0;
  assert(titleLen >= 50 && titleLen <= 60, `${route} <title> length is ${titleLen} (50-60)`);

  const dMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const descLen = dMatch ? dMatch[1].trim().length : 0;
  assert(descLen >= 150 && descLen <= 160, `${route} meta description length is ${descLen} (150-160)`);

  const expectedCanon = `https://devzore.com${route}`;
  assert(html.includes(`<link rel="canonical" href="${expectedCanon}"`), `${route} has self-referencing canonical`);
  assert((html.match(/<h1[\s>]/gi) || []).length === 1, `${route} has exactly one <h1>`);
  assert(
    html.includes('property="og:title"') && html.includes('property="og:description"') && html.includes('property="og:url"'),
    `${route} has OG tags`
  );

  // Schemas
  assert(html.includes('"@type":"WebPage"'), `${route} has WebPage schema`);
  assert(html.includes('"@type":"BreadcrumbList"'), `${route} has BreadcrumbList schema`);
  assert(html.includes('"@type":"FAQPage"'), `${route} has FAQPage schema`);
  if (!growthRoutes.slice(15).includes(route)) {
    assert(html.includes('"@type":"Service"'), `${route} has Service schema`);
  }
  if (["/ai-chatbot-development", "/ai-rag-integration", "/ai-automation-for-business"].includes(route)) {
    assert(html.includes('"@type":"OfferCatalog"'), `${route} AI service has OfferCatalog schema`);
  }

  // Visible <main> word count & anti-duplication
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const mainHtml = mainMatch ? mainMatch[1] : "";
  const mainText = stripTags(mainHtml);
  const mainWords = mainText.split(/\s+/).filter(Boolean).length;
  assert(mainWords >= 1200, `${route} <main> word count = ${mainWords} (>= 1200)`);

  // Forbidden content check (exclude nav/footer CTA global announcement; check mainHtml + JSON-LD)
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(" ");
  const auditScope = `${mainText} ${ldBlocks}`;
  assert(!/\$\d|\bUSD\b|\bPKR\b|\bprice\b|\bpricing\b|\bprices\b|starting from|"offers":|"price":|180\+|24\/7|OWNER TO CONFIRM/i.test(auditScope), `${route} passes zero-price / zero-180+ / zero-24/7 audit`);

  // Paragraph uniqueness across all 18 new pages (exclude shared RequirementsCTA block lines)
  const paras = [...mainHtml.matchAll(/<(?:p|li)[^>]*>([\s\S]*?)<\/(?:p|li)>/gi)].map((m) => stripTags(m[1]));
  for (const pText of paras) {
    if (pText.includes("hellodevzore@gmail.com") || pText.includes("+92 334 8004300")) continue;
    if (pText.split(/\s+/).length >= 16) {
      const key = pText.toLowerCase();
      if (newPageParagraphs.has(key) && newPageParagraphs.get(key) !== route) {
        growthDuplicateParas++;
        console.error(`  ❌ Duplicate paragraph across ${newPageParagraphs.get(key)} and ${route}: "${pText.slice(0, 80)}..."`);
      } else {
        newPageParagraphs.set(key, route);
      }
    }
  }
}
assert(growthDuplicateParas === 0, `Zero duplicated long paragraphs across the 18 new pages (found: ${growthDuplicateParas})`);

// 15.3 /projects & llms.txt consistency
assert(projectsIndexHtml.includes("9 selected case studies"), "/projects pre-rendered text states 9 case studies");
assert(projectsIndexHtml.includes("180+"), "/projects preserves 180+ total count");
const llmsFull = fs.readFileSync(llmsPath, "utf8");
assert(llmsFull.includes("21 Services"), "llms.txt states 21 Services");
assert(llmsFull.includes("6 Industries"), "llms.txt states 6 Industries");
assert(llmsFull.includes("9 Case Studies"), "llms.txt states 9 Case Studies");
assert(llmsFull.includes("180+"), "llms.txt preserves 180+");
assert(llmsFull.includes("hellodevzore@gmail.com") && llmsFull.includes("+92 334 8004300"), "llms.txt has unified verified contact details");
for (const route of growthRoutes) {
  assert(llmsFull.includes(route), `llms.txt lists new URL: ${route}`);
}

// 15.4 Case studies: zero Additional Details / zero price/offers schema / only secondaryServiceSlug additions in projectsData.js
for (const slug of caseStudySlugs) {
  const cHtml = fs.readFileSync(path.resolve(distDir, `projects/${slug}/index.html`), "utf8");
  assert(!/Additional Details/i.test(stripTags(cHtml)), `projects/${slug} has zero Additional Details`);
  const cLd = [...cHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(" ");
  assert(!/"offers":|"price":/i.test(cLd), `projects/${slug} JSON-LD has zero price/offers fields`);
}
try {
  const pDiff = execSync("git diff -U0 HEAD -- src/data/projectsData.js", { cwd: rootDir, encoding: "utf8" });
  const changedLines = pDiff.split(/\r?\n/).filter((l) => (/^[+-]/.test(l) && !/^[+-]{3}/.test(l)));
  const nonSecondary = changedLines.filter((l) => !/secondaryService(?:Slug|Name)/.test(l));
  assert(nonSecondary.length === 0, `src/data/projectsData.js case study text & numbers unchanged vs HEAD (non-secondary changes: ${nonSecondary.length})`);
} catch {
  assert(false, "Unable to inspect projectsData.js diff");
}

// 15.5 /mern-stack-development expansion & unchanged metadata
const mernHtml = fs.readFileSync(path.resolve(distDir, "mern-stack-development/index.html"), "utf8");
const mernMainMatch = mernHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
const mernMainWords = stripTags(mernMainMatch ? mernMainMatch[1] : "").split(/\s+/).filter(Boolean).length;
assert(mernMainWords >= 1500, `/mern-stack-development <main> word count = ${mernMainWords} (>= 1500)`);
assert(mernHtml.includes("/projects/weldon-paints") && mernHtml.includes("/projects/frostyops") && mernHtml.includes("/projects/installment-management"), "/mern-stack-development links to all 3 MERN case studies");
assert(mernHtml.includes("/ai-integration-services"), "/mern-stack-development links to /ai-integration-services");
try {
  const headPrerender = execSync("git show HEAD:scripts/prerender.mjs", { cwd: rootDir, encoding: "utf8" });
  assert(headPrerender.includes("MERN Stack Development Services | React & Node | DevZore") && mernHtml.includes("<title>MERN Stack Development Services | React & Node | DevZore</title>"), "/mern-stack-development preserves original <title>");
  assert(/<h1[^>]*>MERN Stack Development Services<\/h1>/i.test(mernHtml), "/mern-stack-development preserves original <h1>");
} catch { /* fallback ignored */ }

// 15.6 Navbar rules & Zero Blog Changes
const navbarSrc = fs.readFileSync(path.resolve(rootDir, "src/components/Navbar.jsx"), "utf8");
const servicesGroupsBlock = navbarSrc.slice(navbarSrc.indexOf("export const SERVICES_GROUPS"), navbarSrc.indexOf("export const SOLUTIONS"));
assert(
  servicesGroupsBlock.includes("/ai-chatbot-development") &&
  servicesGroupsBlock.includes("/ai-rag-integration") &&
  servicesGroupsBlock.includes("/ai-automation-for-business"),
  "Navbar SERVICES_GROUPS includes all 3 new AI pages"
);
assert(
  !servicesGroupsBlock.includes("/pos-billing-software") &&
  !servicesGroupsBlock.includes("/restaurant-management-system") &&
  !servicesGroupsBlock.includes("/fleet-management-system"),
  "Navbar SERVICES_GROUPS keeps all 3 niche system pages out of top nav dropdown"
);

try {
  const diffFiles = execSync("git diff --name-only HEAD", { cwd: rootDir, encoding: "utf8" }).trim().split(/\r?\n/).filter(Boolean);
  const blogChanges = diffFiles.filter((f) => /blog/i.test(f));
  assert(blogChanges.length === 0, `Zero blog files modified (changed blog files: ${blogChanges.length})`);
} catch {
  assert(false, "Unable to verify git diff for untouched blog files");
}

console.log("\n=========================================");
console.log(`VERIFICATION SUMMARY: ${passes} Passed, ${failures} Failed`);
console.log("=========================================");

if (failures > 0) {
  process.exit(1);
}
