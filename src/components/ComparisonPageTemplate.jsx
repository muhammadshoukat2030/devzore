import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Scale,
} from "lucide-react";
import SEO from "./SEO";
import RequirementsCTA from "./RequirementsCTA";

export default function ComparisonPageTemplate({ data }) {
  const [openFaq, setOpenFaq] = useState(0);

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `https://devzore.com${data.route}#webpage`,
    url: `https://devzore.com${data.route}`,
    name: data.title,
    description: data.description,
    isPartOf: { "@id": "https://devzore.com/#website" },
    about: { "@id": "https://devzore.com/#organization" },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://devzore.com/" },
      { "@type": "ListItem", position: 2, name: "Resources", item: "https://devzore.com/resources" },
      { "@type": "ListItem", position: 3, name: data.breadcrumbLabel, item: `https://devzore.com${data.route}` },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  const whatsappUrl = `https://wa.me/923348004300?text=${encodeURIComponent(data.whatsappText)}`;

  return (
    <>
      <SEO
        title={data.title}
        description={data.description}
        canonical={data.route}
        keywords={data.keywords}
        schema={[webPageSchema, breadcrumbSchema, faqSchema]}
      />

      <div className="min-h-screen bg-[#061923] text-white antialiased">
        {/* BREADCRUMB */}
        <div className="border-b border-white/[0.08] bg-[#030d14] pt-[82px] sm:pt-[84px] pb-3">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center gap-2 text-xs text-slate-400">
            <Link to="/" className="hover:text-white transition">Home</Link>
            <span>/</span>
            <Link to="/resources" className="hover:text-white transition">Resources</Link>
            <span>/</span>
            <span className="text-[#1bbac8]">{data.breadcrumbLabel}</span>
          </div>
        </div>

        {/* HERO */}
        <section className="relative overflow-hidden py-14 sm:py-20 border-b border-white/[0.08] bg-gradient-to-b from-[#030d14] to-[#061923]">
          <div className="absolute -top-32 right-[10%] w-[520px] h-[360px] rounded-full bg-[#0796A8]/12 blur-[150px] pointer-events-none" />
          <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-cyan-400/20 bg-cyan-400/10 text-xs font-bold tracking-wider uppercase text-[#1bbac8] mb-5">
                <Scale size={13} />
                <span>{data.eyebrow}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.08]">
                {data.h1}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {data.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#0796A8] hover:bg-[#057d8c] text-white font-bold text-sm transition"
                >
                  Discuss Your Requirements
                  <ArrowRight size={16} />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-white font-semibold text-sm transition"
                >
                  Get a Free Consultation
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* EDITORIAL INTRODUCTION */}
        <section className="py-14 sm:py-16 bg-white text-slate-900 border-b border-slate-200">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#07899a] mb-2">
              <BookOpen size={14} />
              <span>Technical Perspective</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">
              {data.introTitle}
            </h2>
            <div className="space-y-4 text-base text-slate-700 leading-relaxed">
              {data.introParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* COMPARISON TABLE */}
        <section className="py-14 sm:py-16 bg-[#f4f9fb] border-b border-slate-200 text-slate-900">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-8">
              {data.comparisonTitle}
            </h2>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#061923] text-white text-xs sm:text-sm uppercase tracking-wider">
                    <th className="py-4 px-5 font-bold">{data.tableHeaders[0]}</th>
                    <th className="py-4 px-5 font-bold text-[#1bbac8]">{data.tableHeaders[1]}</th>
                    <th className="py-4 px-5 font-bold">{data.tableHeaders[2]}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {data.comparisonRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 px-5 font-bold text-slate-900 align-top w-1/4">
                        {row.factor}
                      </td>
                      <td className="py-4 px-5 text-slate-700 align-top leading-relaxed">
                        {row.optionA}
                      </td>
                      <td className="py-4 px-5 text-slate-600 align-top leading-relaxed">
                        {row.optionB}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* BALANCED SCENARIO BREAKDOWN */}
        <section className="py-14 sm:py-16 bg-white text-slate-900 border-b border-slate-200">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            <div className="rounded-2xl border border-slate-200 bg-[#f8fbfc] p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
                Option Fit · Packaged / Alternative
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3">
                {data.whenWinsLeftTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {data.whenWinsLeftIntro}
              </p>
              <div className="space-y-4">
                {data.whenWinsLeftPoints.map((pt, idx) => (
                  <div key={idx} className="border-t border-slate-200 pt-4">
                    <h3 className="text-base font-bold text-slate-900 mb-1">{pt.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{pt.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#0796A8]/30 bg-[#061923] text-white p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#1bbac8] mb-2">
                Option Fit · Custom / Owned Stack
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-3">
                {data.whenWinsRightTitle}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                {data.whenWinsRightIntro}
              </p>
              <div className="space-y-4">
                {data.whenWinsRightPoints.map((pt, idx) => (
                  <div key={idx} className="border-t border-white/[0.08] pt-4">
                    <h3 className="text-base font-bold text-[#1bbac8] mb-1 flex items-center gap-2">
                      <CheckCircle2 size={16} className="shrink-0" />
                      <span>{pt.title}</span>
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{pt.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DECISION FRAMEWORK */}
        <section className="py-14 sm:py-16 bg-[#061923] border-b border-white/[0.08]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-10">
              {data.decisionFrameworkTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.decisionSteps.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/[0.08] bg-[#04111a] p-6"
                >
                  <div className="text-xs font-black tracking-widest text-[#1bbac8] mb-3">
                    STEP {st.step}
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{st.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>

            {data.realWorldScenarios && (
              <div className="mt-12">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-6">
                  {data.realWorldScenariosTitle}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {data.realWorldScenarios.map((sc, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.08] bg-[#04111a] p-6"
                    >
                      <h4 className="text-base font-bold text-[#1bbac8] mb-2">{sc.title}</h4>
                      <p className="text-sm text-slate-300 leading-relaxed">{sc.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RELATED LINKS */}
        <section className="py-14 sm:py-16 bg-[#04111a] border-b border-white/[0.08]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1bbac8] mb-2">
              <Layers size={14} />
              <span>Continue Exploring</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-8">
              Related Technical Guides & Services
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.relatedLinks.map((item, idx) => (
                <Link
                  key={idx}
                  to={item.path}
                  className="group rounded-xl border border-white/[0.08] bg-[#061923] p-5 hover:border-[#1bbac8]/40 transition flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#1bbac8] transition mb-2">
                      {item.label}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1bbac8]">
                    Read More <ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQS */}
        <section className="py-14 sm:py-16 bg-[#061923] border-b border-white/[0.08]">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-8 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {data.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/[0.08] bg-[#04111a] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                    >
                      <span className="text-sm sm:text-base font-bold text-white">{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp size={18} className="text-[#1bbac8] shrink-0" />
                      ) : (
                        <ChevronDown size={18} className="text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-slate-300 leading-relaxed border-t border-white/[0.06] pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SOFT CTA */}
        <section className="py-14 sm:py-16 bg-[#04111a]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <RequirementsCTA
              heading={data.ctaHeading}
              subheading={data.ctaSubtext}
              contextLabel={data.breadcrumbLabel}
              whatsappMessage={data.whatsappText}
              soft={true}
            />
          </div>
        </section>
      </div>
    </>
  );
}
