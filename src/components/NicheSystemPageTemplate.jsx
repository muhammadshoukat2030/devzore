import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Server,
  ShieldCheck,
  Target,
} from "lucide-react";
import SEO from "./SEO";
import RequirementsCTA from "./RequirementsCTA";

export default function NicheSystemPageTemplate({ data }) {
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

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `https://devzore.com${data.route}#service`,
    name: data.h1,
    serviceType: data.eyebrow,
    description: data.description,
    url: `https://devzore.com${data.route}`,
    provider: {
      "@type": "Organization",
      "@id": "https://devzore.com/#organization",
      name: "DevZore",
      url: "https://devzore.com/",
    },
    areaServed: "Worldwide",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://devzore.com/" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://devzore.com/allservices" },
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
        schema={[webPageSchema, serviceSchema, breadcrumbSchema, faqSchema]}
      />

      <div className="min-h-screen bg-[#061923] text-white antialiased">
        {/* BREADCRUMB */}
        <div className="border-b border-white/[0.08] bg-[#030d14] pt-[82px] sm:pt-[84px] pb-3">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center gap-2 text-xs text-slate-400">
            <Link to="/" className="hover:text-white transition">Home</Link>
            <span>/</span>
            <Link to="/allservices" className="hover:text-white transition">Services</Link>
            <span>/</span>
            <span className="text-[#1bbac8]">{data.breadcrumbLabel}</span>
          </div>
        </div>

        {/* HERO */}
        <section className="relative overflow-hidden py-14 sm:py-20 border-b border-white/[0.08] bg-gradient-to-b from-[#030d14] to-[#061923]">
          <div className="absolute -top-32 right-[10%] w-[520px] h-[360px] rounded-full bg-[#0796A8]/12 blur-[150px] pointer-events-none" />
          <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-cyan-400/20 bg-cyan-400/10 text-xs font-bold tracking-wider uppercase text-[#1bbac8] mb-5">
                <Server size={13} />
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

            <div className="lg:col-span-4 rounded-2xl border border-white/[0.09] bg-[#04111a] p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1bbac8] mb-3">
                <Award size={14} />
                <span>Verified Production Reference</span>
              </div>
              <h2 className="text-lg font-extrabold text-white">{data.proofCaseStudy.name}</h2>
              <p className="text-xs text-[#1bbac8] font-semibold mt-0.5 mb-3">
                {data.proofCaseStudy.subtitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                {data.proofCaseStudy.summary}
              </p>
              <Link
                to={data.proofCaseStudy.slug}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1bbac8] hover:underline"
              >
                Read {data.proofCaseStudy.name} Case Study <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </section>

        {/* PROBLEM & SOLUTION */}
        <section className="py-14 sm:py-16 bg-white text-slate-900">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#07899a] mb-2">
                {data.challengeLabel}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-5">
                {data.challengeHeading}
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {data.challengeParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#f8fbfc] p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#07899a] mb-2">
                {data.solutionLabel}
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-4">
                {data.solutionHeading}
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {data.solutionParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CORE MODULES */}
        <section className="py-14 sm:py-16 bg-[#f4f9fb] border-y border-slate-200 text-slate-900">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-[#07899a] mb-2">
                System Modules
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {data.modulesHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.modules.map((mod, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:border-[#0796A8]/40 transition"
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <CheckCircle2 size={18} className="text-[#0796A8] shrink-0" />
                    <h3 className="text-base font-bold text-slate-900">{mod.title}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PROOF CASE STUDY HIGHLIGHT */}
        <section className="py-14 sm:py-16 bg-[#061923] border-b border-white/[0.08]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="rounded-2xl border border-white/[0.1] bg-[#04111a] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1bbac8] mb-2">
                  <ShieldCheck size={14} />
                  <span>Proven DevZore Implementation</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
                  See How We Delivered {data.proofCaseStudy.name}
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-5">
                  {data.proofCaseStudy.summary}
                </p>
                <Link
                  to={data.proofCaseStudy.slug}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0796A8] hover:bg-[#057d8c] text-white text-sm font-bold transition"
                >
                  Explore {data.proofCaseStudy.name} Case Study
                  <ArrowRight size={15} />
                </Link>
              </div>
              <div className="lg:col-span-5 grid grid-cols-1 gap-3">
                {data.proofCaseStudy.highlights.map((pt, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-4 py-3 text-sm text-slate-200 flex items-center gap-2.5"
                  >
                    <CheckCircle2 size={15} className="text-[#1bbac8] shrink-0" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* OPERATIONAL FIT */}
        <section className="py-14 sm:py-16 bg-[#04111a] border-b border-white/[0.08]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1bbac8] mb-2">
              <Target size={14} />
              <span>Ideal Business Profiles</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-10">
              {data.fitCheckHeading}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.fitScenarios.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/[0.08] bg-[#061923] p-6"
                >
                  <h3 className="text-lg font-bold text-[#1bbac8] mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WORKFLOW & ARCHITECTURE */}
        <section className="py-14 sm:py-16 bg-[#061923] border-b border-white/[0.08]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-10">
              {data.workflowHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.workflowSteps.map((st, idx) => (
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

            {data.operationalGovernance && (
              <div className="mt-12">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-6">
                  {data.operationalGovernanceTitle}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {data.operationalGovernance.map((gov, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.08] bg-[#04111a] p-6"
                    >
                      <h4 className="text-base font-bold text-[#1bbac8] mb-2">{gov.title}</h4>
                      <p className="text-sm text-slate-300 leading-relaxed">{gov.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RELATED SYSTEMS & INDUSTRIES */}
        <section className="py-14 sm:py-16 bg-[#04111a] border-b border-white/[0.08]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1bbac8] mb-2">
              <Layers size={14} />
              <span>Connected Platforms & Industries</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-8">
              Related Systems & Software Capabilities
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.relatedSystems.map((item, idx) => (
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
                    View Details <ArrowRight size={13} />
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

        {/* CTA */}
        <section className="py-14 sm:py-16 bg-[#04111a]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <RequirementsCTA
              heading={data.ctaHeading}
              subheading={data.ctaSubtext}
              contextLabel={data.breadcrumbLabel}
              whatsappMessage={data.whatsappText}
            />
          </div>
        </section>
      </div>
    </>
  );
}
