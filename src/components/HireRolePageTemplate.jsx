import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import SEO from "./SEO";
import RequirementsCTA from "./RequirementsCTA";
import { hireHiringWorkflow } from "../data/growthHirePages";

export default function HireRolePageTemplate({ data }) {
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
      { "@type": "ListItem", position: 2, name: "Hire Engineers", item: "https://devzore.com/hire-engineers" },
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
            <Link to="/hire-engineers" className="hover:text-white transition">Hire Engineers</Link>
            <span>/</span>
            <span className="text-[#1bbac8]">{data.breadcrumbLabel}</span>
          </div>
        </div>

        {/* HERO */}
        <section className="relative overflow-hidden py-14 sm:py-20 border-b border-white/[0.08] bg-gradient-to-b from-[#030d14] to-[#061923]">
          <div className="absolute -top-32 right-[8%] w-[480px] h-[360px] rounded-full bg-[#0796A8]/12 blur-[150px] pointer-events-none" />
          <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-cyan-400/20 bg-cyan-400/10 text-xs font-bold tracking-wider uppercase text-[#1bbac8] mb-5">
                <Code2 size={13} />
                <span>{data.eyebrow}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.08]">
                {data.h1}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {data.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#hire-requirements"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0796A8] hover:bg-[#1bbac8] text-white font-bold text-sm transition shadow-lg shadow-[#0796A8]/20"
                >
                  <Users size={15} />
                  <span>Discuss Your Requirements</span>
                  <ArrowRight size={14} />
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 font-semibold text-sm transition"
                >
                  <MessageSquare size={15} />
                  <span>WhatsApp +92 334 8004300</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* WHO YOU GET */}
        <section className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#05141c]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1bbac8]">
                Engineering Alignment
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {data.overviewTitle}
              </h2>
              {data.overviewParagraphs.map((para, i) => (
                <p key={i} className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {para}
                </p>
              ))}
            </div>

            <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl border border-white/[0.08] bg-[#030d14] space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1bbac8] flex items-center gap-2">
                <ShieldCheck size={15} />
                <span>What Companies Expect & Receive</span>
              </div>
              <ul className="space-y-3">
                {data.whoYouGetTraits.map((trait) => (
                  <li key={trait} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                    <CheckCircle2 size={15} className="text-[#1bbac8] shrink-0 mt-0.5" />
                    <span>{trait}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CORE SKILLS MATRIX */}
        <section className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#061923]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1bbac8]">
                Technical Capabilities
              </div>
              <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Core Engineering Skills & Practice Areas
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {data.skillGroups.map((group) => (
                <article
                  key={group.heading}
                  className="p-6 sm:p-7 rounded-2xl border border-white/[0.08] bg-[#030d14]"
                >
                  <h3 className="text-lg font-bold text-white mb-2">{group.heading}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                    {group.desc}
                  </p>
                  <ul className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                    {group.skills.map((skill) => (
                      <li key={skill} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                        <CheckCircle2 size={14} className="text-[#1bbac8] shrink-0 mt-0.5" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* HOW HIRING WORKS & ENGAGEMENT OPTIONS */}
        <section className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#05141c]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1bbac8]">
                Collaboration Model
              </div>
              <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                How Hiring Through DevZore Works
              </h2>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                A transparent, direct path designed for technical founders, CTOs, and operations leaders:
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
              {(data.workflowSteps || hireHiringWorkflow).map((w) => (
                <div
                  key={w.step}
                  className="p-6 rounded-2xl border border-white/[0.08] bg-[#030d14]"
                >
                  <div className="text-xl font-black font-mono text-[#1bbac8] mb-3">{w.step}</div>
                  <h3 className="text-base font-bold text-white mb-2">{w.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{w.desc}</p>
                </div>
              ))}
            </div>

            {data.deliveryScenarios && (
              <div className="mb-12">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-6">
                  {data.deliveryScenariosTitle}
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {data.deliveryScenarios.map((sc) => (
                    <div
                      key={sc.title}
                      className="p-6 rounded-2xl border border-white/[0.08] bg-[#030d14]"
                    >
                      <h4 className="text-base font-bold text-[#1bbac8] mb-2">{sc.title}</h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{sc.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.engineeringStandards && (
              <div className="mb-12">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-6">
                  {data.engineeringStandardsTitle}
                </h3>
                <div className="grid sm:grid-cols-2 gap-5">
                  {data.engineeringStandards.map((st) => (
                    <div
                      key={st.title}
                      className="p-5 rounded-xl border border-white/[0.08] bg-[#04111a]"
                    >
                      <h4 className="text-sm font-bold text-white mb-1.5 flex items-center gap-2">
                        <ShieldCheck size={15} className="text-[#1bbac8] shrink-0" />
                        <span>{st.title}</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{st.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6">
              {data.engagementOptions.map((opt) => (
                <div
                  key={opt.name}
                  className="p-6 rounded-2xl border border-cyan-500/20 bg-white/[0.02]"
                >
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1bbac8] mb-2">
                    <Layers size={13} />
                    <span>Engagement Track</span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{opt.name}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{opt.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PROOF CASE STUDIES */}
        <section className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#061923]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#1bbac8]">
                  Production Proof
                </div>
                <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Live Client Case Studies
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1bbac8] hover:text-white transition"
              >
                <span>Explore All Case Studies</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {data.proofCaseStudies.map((cs) => (
                <article
                  key={cs.url}
                  className="p-6 rounded-2xl border border-white/[0.08] bg-[#030d14] flex flex-col justify-between"
                >
                  <div>
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-cyan-500/15 text-[#1bbac8] border border-cyan-500/30">
                      {cs.tag}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-3 mb-2">{cs.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{cs.desc}</p>
                  </div>
                  <div className="pt-5 mt-5 border-t border-white/[0.08]">
                    <Link
                      to={cs.url}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1bbac8] hover:text-white transition"
                    >
                      <span>Read Case Study</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="p-6 sm:p-8 rounded-2xl border border-white/[0.08] bg-[#030d14]">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1bbac8] mb-3 flex items-center gap-2">
                <Sparkles size={13} />
                <span>Related Engineering Services</span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.relatedServices.map((srv) => (
                  <Link
                    key={srv.path}
                    to={srv.path}
                    className="p-4 rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-[#1bbac8]/40 transition block"
                  >
                    <div className="text-sm font-bold text-white mb-1">{srv.name}</div>
                    <p className="text-xs text-slate-400 leading-relaxed mb-2">{srv.desc}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1bbac8]">
                      <span>Explore Service</span>
                      <ArrowRight size={11} />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQS */}
        <section className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#05141c]">
          <div className="max-w-[920px] mx-auto px-4 sm:px-6">
            <div className="mb-10">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1bbac8]">
                Questions & Answers
              </div>
              <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Common Hiring Questions
              </h2>
            </div>

            <div className="space-y-3">
              {data.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl border border-white/[0.08] bg-[#030d14] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 text-sm sm:text-base font-bold text-white"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp size={18} className="text-[#1bbac8] shrink-0" />
                      ) : (
                        <ChevronDown size={18} className="text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-2 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/[0.06]">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* REQUIREMENTS CTA */}
        <div id="hire-requirements">
          <RequirementsCTA
            heading={data.ctaLabel}
            subheading="Share your stack, team workflow, and hiring priorities directly with founder Muhammad Shoukat. We discuss requirements thoroughly before matching engineers."
            contextLabel={data.breadcrumbLabel}
            primaryCtaText="Discuss Your Requirements"
            secondaryCtaText="Get a Free Consultation"
            whatsappMessage={data.whatsappText}
          />
        </div>
      </div>
    </>
  );
}
