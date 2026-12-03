import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  EyeOff,
  HelpCircle,
  ImageIcon,
  Link2,
  MessageSquareQuote,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from "lucide-react";

import ChipsInput from "./ChipsInput";
import {
  SITE_HOST,
  countWords,
  generateSlug,
  getPostPublicUrl,
  includesKeyword,
  isAbsoluteHttpUrl,
  truncateText,
} from "./editorUtils";

const SEO_TITLE_MAX = 70;
const SEO_DESCRIPTION_MAX = 160;
const DIRECT_ANSWER_MAX = 600;
const FAQ_MAX = 20;
const FAQ_QUESTION_MAX = 200;
const FAQ_ANSWER_MAX = 1000;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#0796A8] focus:ring-4 focus:ring-[#0796A8]/10";

// ======================================================
// SMALL PIECES
// ======================================================

/*
 * tone: "good" inside the ideal range, "warn" outside,
 * "bad" over the hard limit or empty.
 */
const rangeTone = (value, min, max, hardMax) => {
  if (!value) return "bad";
  if (hardMax && value > hardMax) return "bad";
  if (value >= min && value <= max) return "good";
  return "warn";
};

const toneClass = {
  good: "text-emerald-600 bg-emerald-50 border-emerald-200",
  warn: "text-amber-700 bg-amber-50 border-amber-200",
  bad: "text-red-600 bg-red-50 border-red-200",
};

const Counter = ({ value, min, max, hardMax, unit = "chars" }) => {
  const tone = rangeTone(value, min, max, hardMax);

  return (
    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${toneClass[tone]}`}>
      {value}
      {hardMax ? ` / ${hardMax}` : ""} {unit} · ideal {min}–{max}
    </span>
  );
};

const CounterBar = ({ value, min, max, hardMax }) => {
  const tone = rangeTone(value, min, max, hardMax);
  const width = Math.min(100, (value / (hardMax || max)) * 100);
  const color = tone === "good" ? "bg-emerald-500" : tone === "warn" ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${width}%` }} />
    </div>
  );
};

const Section = ({ icon: Icon, title, subtitle, children, right }) => (
  <section className="rounded-xl border border-slate-200 bg-white p-4">
    <div className="mb-3 flex items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        {Icon && <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#0796A8]" />}
        <div>
          <h3 className="text-sm font-bold text-[#071923]">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[11px] leading-5 text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
    {children}
  </section>
);

const CheckItem = ({ ok, label, hint }) => (
  <li className="flex items-start gap-2 text-[11px]">
    {ok ? (
      <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-500" />
    ) : (
      <Circle className="mt-px h-3.5 w-3.5 shrink-0 text-slate-300" />
    )}
    <span className={ok ? "text-slate-700" : "text-slate-500"}>
      {label}
      {hint && !ok && <span className="block text-[10px] text-slate-400">{hint}</span>}
    </span>
  </li>
);

// ======================================================
// PREVIEWS
// ======================================================

const SerpPreview = ({ title, description, slug }) => {
  const url = getPostPublicUrl(slug);
  const path = url.replace(/^https:\/\//, "").split("/").filter(Boolean);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 font-[arial,sans-serif]">
      <div className="mb-1 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#071923] text-[10px] font-bold text-white">
          D
        </span>
        <div className="min-w-0 leading-tight">
          <p className="text-[12px] text-[#202124]">DevZore</p>
          <p className="truncate text-[11px] text-[#4d5156]">
            {`https://${path[0]}`}
            {path.slice(1).map((part) => ` › ${part}`)}
          </p>
        </div>
      </div>
      <p className="line-clamp-1 text-[18px] leading-6 text-[#1a0dab]">
        {truncateText(title || "Your post title", 60)}
      </p>
      <p className="mt-0.5 line-clamp-2 text-[13px] leading-5 text-[#4d5156]">
        {truncateText(description || "Add a meta description to control the snippet shown on Google and Bing.", 160)}
      </p>
    </div>
  );
};

const SocialPreview = ({ image, title, description }) => (
  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
    <div>
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        Facebook / LinkedIn (Open Graph)
      </p>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="aspect-[1.91/1] bg-slate-100">
          {image ? (
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-300">
              <ImageIcon className="h-8 w-8" />
            </div>
          )}
        </div>
        <div className="border-t border-slate-200 bg-[#f2f3f5] px-3 py-2">
          <p className="text-[10px] uppercase text-[#606770]">{SITE_HOST}</p>
          <p className="line-clamp-1 text-[13px] font-semibold text-[#1d2129]">{title || "Post title"}</p>
          <p className="line-clamp-1 text-[11px] text-[#606770]">{description || "Post description"}</p>
        </div>
      </div>
    </div>

    <div>
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        X (summary_large_image)
      </p>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="relative aspect-[1.91/1] bg-slate-100">
          {image ? (
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-300">
              <ImageIcon className="h-8 w-8" />
            </div>
          )}
          <span className="absolute bottom-2 left-2 max-w-[85%] truncate rounded bg-black/70 px-1.5 py-0.5 text-[11px] text-white">
            {title || "Post title"}
          </span>
        </div>
      </div>
      <p className="mt-1 text-[11px] text-slate-500">From {SITE_HOST}</p>
    </div>
  </div>
);

// ======================================================
// MAIN PANEL
// ======================================================

/**
 * SEO / GEO / AEO editor panel.
 *
 * form.seoKeywords is an array here; the editor converts it
 * to a comma separated string when saving.
 * form.faqs is [{ key, question, answer }].
 */
const PostSeoPanel = ({ form, onField, analysis, onPickOgImage }) => {
  const keywords = useMemo(() => form.seoKeywords || [], [form.seoKeywords]);
  const primaryKeyword = keywords[0] || "";

  const effectiveTitle = form.seoTitle || form.title;
  const effectiveDescription = form.seoDescription || form.excerpt;
  const socialImage = form.ogImage || form.coverImage;

  const directAnswerWords = countWords(form.directAnswer);
  const faqs = useMemo(() => form.faqs || [], [form.faqs]);

  const canonicalInvalid =
    Boolean(form.canonicalUrl) && !isAbsoluteHttpUrl(form.canonicalUrl, { httpsOnly: true });

  const ogInvalid = Boolean(form.ogImage) && !isAbsoluteHttpUrl(form.ogImage);

  const keywordChecks = useMemo(() => {
    if (!primaryKeyword) return [];

    const keywordSlug = generateSlug(primaryKeyword);

    return [
      { label: "Keyword in meta title", ok: includesKeyword(effectiveTitle, primaryKeyword) },
      {
        label: "Keyword in first paragraph",
        ok: includesKeyword(analysis.firstParagraph, primaryKeyword),
        hint: "Mention it in the opening sentences.",
      },
      {
        label: "Keyword in slug",
        ok: Boolean(keywordSlug) && String(form.slug || "").includes(keywordSlug),
        hint: `Slug should contain "${keywordSlug}".`,
      },
      { label: "Keyword in meta description", ok: includesKeyword(effectiveDescription, primaryKeyword) },
      {
        label: "Keyword in at least one H2",
        ok: analysis.h2s.some((heading) => includesKeyword(heading, primaryKeyword)),
        hint: analysis.h2s.length ? `${analysis.h2s.length} H2 headings found.` : "No H2 headings yet.",
      },
    ];
  }, [primaryKeyword, effectiveTitle, effectiveDescription, form.slug, analysis]);

  const generalChecks = [
    { label: "Meta title 50–60 characters", ok: effectiveTitle.length >= 50 && effectiveTitle.length <= 60 },
    {
      label: "Meta description 120–160 characters",
      ok: effectiveDescription.length >= 120 && effectiveDescription.length <= 160,
    },
    { label: "Direct answer 40–60 words", ok: directAnswerWords >= 40 && directAnswerWords <= 60 },
    { label: "At least 2 H2 sections", ok: analysis.h2s.length >= 2 },
    { label: "At least one internal link", ok: analysis.internalLinks > 0 },
    { label: "Cover image has alt text", ok: Boolean(form.coverImage) && Boolean(form.coverImageAlt?.trim()) },
    {
      label: "All article images have alt text",
      ok: analysis.imagesMissingAlt === 0,
      hint: analysis.imagesMissingAlt ? `${analysis.imagesMissingAlt} image(s) missing alt.` : "",
    },
    { label: "FAQ section (3+ questions)", ok: faqs.filter((f) => f.question && f.answer).length >= 3 },
  ];

  const allChecks = [...keywordChecks, ...generalChecks];
  const passed = allChecks.filter((check) => check.ok).length;
  const score = allChecks.length ? Math.round((passed / allChecks.length) * 100) : 0;

  // ----------------------------------------------------
  // FAQ helpers
  // ----------------------------------------------------

  const setFaqs = (next) => onField("faqs", next);

  const addFaq = () => {
    if (faqs.length >= FAQ_MAX) return;
    setFaqs([
      ...faqs,
      { key: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, question: "", answer: "" },
    ]);
  };

  const updateFaq = (key, field, value) => {
    setFaqs(faqs.map((faq) => (faq.key === key ? { ...faq, [field]: value } : faq)));
  };

  const removeFaq = (key) => setFaqs(faqs.filter((faq) => faq.key !== key));

  const moveFaq = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= faqs.length) return;
    const next = [...faqs];
    [next[index], next[target]] = [next[target], next[index]];
    setFaqs(next);
  };

  return (
    <div className="space-y-3.5">
      {/* SCORE */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-gradient-to-r from-[#071923] to-[#0b3140] p-4 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">SEO · GEO · AEO</p>
          <p className="mt-1 text-sm font-semibold">
            {passed} of {allChecks.length} checks passed
          </p>
          <p className="text-[11px] text-slate-300">
            {primaryKeyword ? `Focus keyword: "${primaryKeyword}"` : "Add a focus keyword to unlock keyword checks."}
          </p>
        </div>
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 text-base font-bold ${
            score >= 80 ? "border-emerald-400" : score >= 50 ? "border-amber-400" : "border-red-400"
          }`}
        >
          {score}
        </div>
      </div>

      {/* SEARCH APPEARANCE */}
      <Section icon={Search} title="Search appearance" subtitle="How this post shows up on Google and Bing.">
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="seo-title" className="text-xs font-semibold text-slate-700">
                Meta title
              </label>
              <div className="flex items-center gap-2">
                {!form.seoTitle && form.title && (
                  <button
                    type="button"
                    onClick={() => onField("seoTitle", form.title.slice(0, SEO_TITLE_MAX))}
                    className="text-[10px] font-semibold text-[#07899a] hover:underline"
                  >
                    Use post title
                  </button>
                )}
                <Counter value={form.seoTitle.length} min={50} max={60} hardMax={SEO_TITLE_MAX} />
              </div>
            </div>
            <input
              id="seo-title"
              type="text"
              value={form.seoTitle}
              maxLength={SEO_TITLE_MAX}
              onChange={(event) => onField("seoTitle", event.target.value)}
              placeholder={form.title || "Primary keyword – compelling benefit | DevZore"}
              className={inputClass}
            />
            <CounterBar value={form.seoTitle.length} min={50} max={60} hardMax={SEO_TITLE_MAX} />
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="seo-description" className="text-xs font-semibold text-slate-700">
                Meta description
              </label>
              <div className="flex items-center gap-2">
                {!form.seoDescription && form.excerpt && (
                  <button
                    type="button"
                    onClick={() => onField("seoDescription", form.excerpt.slice(0, SEO_DESCRIPTION_MAX))}
                    className="text-[10px] font-semibold text-[#07899a] hover:underline"
                  >
                    Use excerpt
                  </button>
                )}
                <Counter
                  value={form.seoDescription.length}
                  min={120}
                  max={160}
                  hardMax={SEO_DESCRIPTION_MAX}
                />
              </div>
            </div>
            <textarea
              id="seo-description"
              rows={3}
              value={form.seoDescription}
              maxLength={SEO_DESCRIPTION_MAX}
              onChange={(event) => onField("seoDescription", event.target.value)}
              placeholder="Summarize the value of the article and include the focus keyword naturally."
              className={`${inputClass} resize-none leading-5`}
            />
            <CounterBar value={form.seoDescription.length} min={120} max={160} hardMax={SEO_DESCRIPTION_MAX} />
          </div>

          <div>
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Google preview
            </p>
            <SerpPreview title={effectiveTitle} description={effectiveDescription} slug={form.slug} />
          </div>
        </div>
      </Section>

      {/* KEYWORDS */}
      <Section
        icon={CheckCircle2}
        title="Focus keywords"
        subtitle="The first keyword is the primary one used for the checklist. Press Enter or comma to add."
      >
        <ChipsInput
          id="seo-keywords"
          values={keywords}
          onChange={(next) => onField("seoKeywords", next)}
          placeholder="e.g. custom crm development"
          maxItems={10}
          maxLength={80}
          lowercase
          highlightFirst
          ariaLabel="Focus keywords"
        />

        <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {keywordChecks.length === 0 ? (
            <li className="text-[11px] text-slate-400">Add a focus keyword to see keyword checks.</li>
          ) : (
            keywordChecks.map((check) => <CheckItem key={check.label} {...check} />)
          )}
        </ul>

        <div className="mt-3 border-t border-slate-100 pt-3">
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Content health</p>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {generalChecks.map((check) => (
              <CheckItem key={check.label} {...check} />
            ))}
          </ul>
        </div>
      </Section>

      {/* DIRECT ANSWER */}
      <Section
        icon={MessageSquareQuote}
        title="Direct answer (AEO / GEO)"
        subtitle="A concise 40–60 word answer shown at the top of the article. Used for featured snippets and AI answer engines (ChatGPT, Perplexity, Google AI Overviews)."
        right={<Counter value={directAnswerWords} min={40} max={60} unit="words" />}
      >
        <textarea
          rows={4}
          value={form.directAnswer}
          maxLength={DIRECT_ANSWER_MAX}
          onChange={(event) => onField("directAnswer", event.target.value)}
          placeholder="Answer the main question of the article directly in the first sentence, then add one or two supporting facts."
          className={`${inputClass} resize-y leading-5`}
        />
        <p className="mt-1 text-right text-[10px] text-slate-400">
          {form.directAnswer.length} / {DIRECT_ANSWER_MAX} characters
        </p>
      </Section>

      {/* FAQ */}
      <Section
        icon={HelpCircle}
        title={`FAQ (${faqs.length}/${FAQ_MAX})`}
        subtitle="Rendered as an accordion at the end of the article and generates FAQPage JSON-LD schema automatically."
        right={
          <button
            type="button"
            onClick={addFaq}
            disabled={faqs.length >= FAQ_MAX}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#071923] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0b2633] disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        }
      >
        {faqs.length === 0 ? (
          <button
            type="button"
            onClick={addFaq}
            className="w-full rounded-xl border-2 border-dashed border-slate-200 p-4 text-center text-[11px] text-slate-500 hover:border-[#0796A8] hover:text-[#0796A8]"
          >
            No questions yet. Add the questions readers actually search for.
          </button>
        ) : (
          <ol className="space-y-2.5">
            {faqs.map((faq, index) => {
              const incomplete = !faq.question.trim() || !faq.answer.trim();

              return (
                <li key={faq.key} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500">
                      Q{index + 1}
                      {incomplete && (
                        <span className="ml-2 font-medium text-amber-600">incomplete — will not be saved</span>
                      )}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveFaq(index, -1)}
                        disabled={index === 0}
                        aria-label="Move question up"
                        className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFaq(index, 1)}
                        disabled={index === faqs.length - 1}
                        aria-label="Move question down"
                        className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFaq(faq.key)}
                        aria-label="Remove question"
                        className="rounded p-1 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    maxLength={FAQ_QUESTION_MAX}
                    onChange={(event) => updateFaq(faq.key, "question", event.target.value)}
                    placeholder="Question (e.g. How much does a custom CRM cost?)"
                    className={`${inputClass} font-semibold`}
                  />
                  <textarea
                    rows={3}
                    value={faq.answer}
                    maxLength={FAQ_ANSWER_MAX}
                    onChange={(event) => updateFaq(faq.key, "answer", event.target.value)}
                    placeholder="Answer in 2–4 clear sentences."
                    className={`${inputClass} mt-2 resize-y leading-5`}
                  />
                  <p className="mt-1 text-right text-[10px] text-slate-400">
                    {faq.answer.length} / {FAQ_ANSWER_MAX}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </Section>

      {/* SOCIAL */}
      <Section
        icon={Share2}
        title="Social sharing"
        subtitle="Open Graph / X card image. Leave empty to use the cover image (1200×630 recommended)."
      >
        <div className="mb-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={form.ogImage}
            onChange={(event) => onField("ogImage", event.target.value.trim())}
            placeholder={form.coverImage ? "Using cover image" : "https://..."}
            className={`${inputClass} ${ogInvalid ? "border-red-300" : ""}`}
          />
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onPickOgImage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Media library
            </button>
            {form.ogImage && (
              <button
                type="button"
                onClick={() => onField("ogImage", "")}
                aria-label="Clear OG image"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-2.5 text-slate-500 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        {ogInvalid && <p className="mb-2 text-[11px] text-red-600">OG image must be an absolute http(s) URL.</p>}
        <SocialPreview image={socialImage} title={effectiveTitle} description={effectiveDescription} />
      </Section>

      {/* ADVANCED */}
      <Section icon={Link2} title="Indexing" subtitle="Canonical URL and search engine visibility.">
        <div className="space-y-4">
          <div>
            <label htmlFor="canonical-url" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Canonical URL
            </label>
            <input
              id="canonical-url"
              type="url"
              value={form.canonicalUrl}
              onChange={(event) => onField("canonicalUrl", event.target.value.trim())}
              placeholder={getPostPublicUrl(form.slug)}
              className={`${inputClass} ${canonicalInvalid ? "border-red-300" : ""}`}
            />
            {canonicalInvalid ? (
              <p className="mt-1 text-[11px] text-red-600">Canonical URL must be an absolute https:// URL.</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-400">
                Leave empty to use this post&apos;s own URL (self-referencing). Only set it when the content is
                syndicated from another page.
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200 p-3">
            <span className="flex items-start gap-2">
              <EyeOff className="mt-0.5 h-4 w-4 text-slate-500" />
              <span>
                <span className="block text-xs font-semibold text-slate-700">Hide from search engines (noindex)</span>
                <span className="block text-[11px] text-slate-500">
                  Adds a robots noindex tag and removes the post from the sitemap.
                </span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={Boolean(form.noindex)}
              onChange={(event) => onField("noindex", event.target.checked)}
              className="mt-1 h-4 w-4 accent-[#0796A8]"
            />
          </label>

          {form.noindex && (
            <p className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              This post will not appear in Google or Bing while noindex is on.
            </p>
          )}
        </div>
      </Section>
    </div>
  );
};

export default PostSeoPanel;
