import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
} from "lucide-react";
import { trackLeadSubmission, trackWhatsAppClick } from "../utils/analytics";

/**
 * RequirementsCTA — Growth Round Conversion Component
 * Hard Rules Compliant:
 * - Zero budgets, rates, packages, or fixed timelines.
 * - Zero invented claims or commitments.
 * - Identical verified contact details: +92 334 8004300, hellodevzore@gmail.com, devzore.com.
 */
export default function RequirementsCTA({
  heading = "Discuss Your Requirements",
  subheading = "Share your workflow, technical architecture goals, and software requirements directly with founder Muhammad Shoukat and our senior engineering team.",
  contextLabel = "Project Discussion",
  primaryCtaText = "Discuss Your Requirements",
  secondaryCtaText = "Get a Free Consultation",
  whatsappMessage = "Hi DevZore, I would like to discuss my software requirements.",
  soft = false,
  className = "",
}) {
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    company: "",
    requirements: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const whatsappUrl = `https://wa.me/923348004300?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    trackLeadSubmission("requirements_cta_form", { context: contextLabel });

    const subject = encodeURIComponent(
      `DevZore Consultation Request - ${contextLabel}`
    );
    const body = encodeURIComponent(
      `Name: ${formData.name}\nContact (Email / WhatsApp): ${formData.contact}\nOrganization: ${
        formData.company || "Not specified"
      }\nArea of Interest: ${contextLabel}\n\nRequirements:\n${
        formData.requirements
      }`
    );

    setSubmitted(true);
    if (typeof window !== "undefined") {
      window.location.href = `mailto:hellodevzore@gmail.com?subject=${subject}&body=${body}`;
    }
  };

  return (
    <section
      aria-labelledby="requirements-cta-heading"
      className={`relative overflow-hidden py-14 sm:py-20 ${
        soft
          ? "bg-[#f7f9fa] text-[#071923] border-t border-slate-200"
          : "bg-[#06151d] text-white border-t border-white/[0.08]"
      } ${className}`}
    >
      {!soft && (
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[360px] bg-[#0796A8]/10 rounded-full blur-[140px] pointer-events-none"
        />
      )}

      <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-5 space-y-5">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                soft
                  ? "bg-[#0796A8]/10 text-[#07899a] border border-[#0796A8]/20"
                  : "bg-white/[0.06] text-[#22bdca] border border-white/[0.12]"
              }`}
            >
              <ShieldCheck size={13} />
              <span>{contextLabel}</span>
            </div>

            <h2
              id="requirements-cta-heading"
              className={`text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-snug ${
                soft ? "text-[#071923]" : "text-white"
              }`}
            >
              {heading}
            </h2>

            <p
              className={`text-sm sm:text-base leading-relaxed ${
                soft ? "text-slate-600" : "text-slate-300"
              }`}
            >
              {subheading}
            </p>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick(`req_cta_${contextLabel}`)}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-[#061923] font-bold text-sm shadow-lg shadow-[#25D366]/15 transition"
              >
                <MessageSquare size={17} />
                <span>{primaryCtaText} on WhatsApp</span>
                <ArrowRight size={14} />
              </a>

              <Link
                to="/contact"
                className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm border transition ${
                  soft
                    ? "border-slate-300 bg-white text-[#071923] hover:border-[#0796A8]"
                    : "border-white/20 bg-white/[0.04] text-white hover:bg-white/[0.09]"
                }`}
              >
                <span>{secondaryCtaText}</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              className={`pt-5 border-t space-y-2.5 text-xs ${
                soft
                  ? "border-slate-200 text-slate-600"
                  : "border-white/[0.08] text-slate-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-[#0796A8] shrink-0" />
                <span>100% source code handover and IP ownership</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-[#0796A8] shrink-0" />
                <span>Direct engineering guidance with Post-Launch Support</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-[#0796A8] shrink-0" />
                <a
                  href="mailto:hellodevzore@gmail.com"
                  className="hover:underline"
                >
                  hellodevzore@gmail.com
                </a>
                <span>•</span>
                <span>WhatsApp: +92 334 8004300</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: FORM */}
          <div className="lg:col-span-7">
            <div
              className={`p-6 sm:p-8 rounded-2xl border shadow-xl ${
                soft
                  ? "border-slate-200 bg-white text-[#071923]"
                  : "border-white/[0.1] bg-[#04111a]/90 text-white"
              }`}
            >
              <div
                className={`flex items-center justify-between mb-5 pb-4 border-b ${
                  soft ? "border-slate-200" : "border-white/[0.08]"
                }`}
              >
                <div>
                  <h3
                    className={`text-base sm:text-lg font-bold ${
                      soft ? "text-[#071923]" : "text-white"
                    }`}
                  >
                    {secondaryCtaText}
                  </h3>
                  <p
                    className={`text-xs mt-0.5 ${
                      soft ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    Describe your goals and current workflow. No obligation.
                  </p>
                </div>
                <div
                  className={`hidden sm:flex items-center gap-1 text-xs font-medium ${
                    soft ? "text-slate-500" : "text-slate-400"
                  }`}
                >
                  <Lock size={12} className="text-[#0796A8]" />
                  <span>Direct Inquiry</span>
                </div>
              </div>

              {submitted ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#0796A8]/15 text-[#1BBAC8] flex items-center justify-center mx-auto">
                    <CheckCircle2 size={24} />
                  </div>
                  <h4
                    className={`text-lg font-bold ${
                      soft ? "text-[#071923]" : "text-white"
                    }`}
                  >
                    Email Client Opened
                  </h4>
                  <p
                    className={`text-xs sm:text-sm max-w-md mx-auto ${
                      soft ? "text-slate-600" : "text-slate-300"
                    }`}
                  >
                    Your inquiry draft for DevZore (hellodevzore@gmail.com) is
                    ready. You can also connect directly on WhatsApp at +92 334
                    8004300.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        className={`block text-xs font-semibold mb-1.5 ${
                          soft ? "text-slate-700" : "text-slate-300"
                        }`}
                      >
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Your full name"
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm focus:outline-none focus:border-[#0796A8] transition ${
                          soft
                            ? "border-slate-300 bg-[#f8fafb] text-[#071923]"
                            : "border-white/10 bg-white/[0.04] text-white"
                        }`}
                      />
                    </div>
                    <div>
                      <label
                        className={`block text-xs font-semibold mb-1.5 ${
                          soft ? "text-slate-700" : "text-slate-300"
                        }`}
                      >
                        Work Email or WhatsApp *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.contact}
                        onChange={(e) =>
                          setFormData({ ...formData, contact: e.target.value })
                        }
                        placeholder="you@company.com"
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm focus:outline-none focus:border-[#0796A8] transition ${
                          soft
                            ? "border-slate-300 bg-[#f8fafb] text-[#071923]"
                            : "border-white/10 bg-white/[0.04] text-white"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className={`block text-xs font-semibold mb-1.5 ${
                        soft ? "text-slate-700" : "text-slate-300"
                      }`}
                    >
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) =>
                        setFormData({ ...formData, company: e.target.value })
                      }
                      placeholder="Your organization"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm focus:outline-none focus:border-[#0796A8] transition ${
                        soft
                          ? "border-slate-300 bg-[#f8fafb] text-[#071923]"
                          : "border-white/10 bg-white/[0.04] text-white"
                      }`}
                    />
                  </div>

                  <div>
                    <label
                      className={`block text-xs font-semibold mb-1.5 ${
                        soft ? "text-slate-700" : "text-slate-300"
                      }`}
                    >
                      Project Requirements *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={formData.requirements}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          requirements: e.target.value,
                        })
                      }
                      placeholder="Briefly outline your business process, users, or integrations..."
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm focus:outline-none focus:border-[#0796A8] transition ${
                        soft
                          ? "border-slate-300 bg-[#f8fafb] text-[#071923]"
                          : "border-white/10 bg-white/[0.04] text-white"
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0796A8] hover:bg-[#1BBAC8] text-white font-bold text-sm transition shadow-lg shadow-[#0796A8]/20"
                  >
                    <Send size={15} />
                    <span>{primaryCtaText}</span>
                    <ArrowRight size={14} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
