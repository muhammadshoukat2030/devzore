import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  Phone,
} from "lucide-react";

const Footer = () => {
  const year = new Date().getFullYear();

  // ======================================================
  // SCROLL TO TOP
  // ======================================================

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  };

  // ======================================================
  // NAVIGATION GROUPS
  // ------------------------------------------------------
  // Two balanced rows of four columns (5–8 links each).
  // Every route appears once.
  // ======================================================

  const linkGroups = [
    {
      title: "AI Services",
      links: [
        { label: "Generative AI Development", path: "/generative-ai-development" },
        { label: "AI Integration & LLMs", path: "/ai-integration-services" },
        { label: "AI Chatbot Development", path: "/ai-chatbot-development" },
        { label: "AI RAG Integration", path: "/ai-rag-integration" },
        { label: "AI Automation", path: "/ai-automation-for-business" },
      ],
    },
    {
      title: "Development",
      links: [
        { label: "Web Development", path: "/web-development" },
        { label: "React Development", path: "/reactdevelopment" },
        { label: "Next.js Development", path: "/nextjs-development" },
        { label: "MERN Stack Development", path: "/mern-stack-development" },
        { label: "Mobile App Development", path: "/mobile-apps" },
        { label: "SaaS Product Development", path: "/saas-product-development" },
        { label: "Backend & API Development", path: "/backend-api" },
        { label: "E-Commerce Development", path: "/ecommerce" },
      ],
    },
    {
      title: "Business Systems",
      links: [
        { label: "Management Systems", path: "/management-systems" },
        { label: "Inventory Management", path: "/inventory-management-system" },
        { label: "Distribution Management", path: "/distribution-management-system" },
        { label: "Installment Software", path: "/installment-management-software" },
        { label: "Tour Booking Systems", path: "/tour-booking-system" },
        { label: "Food Ordering Systems", path: "/food-ordering-system" },
        { label: "Academy Management", path: "/taekwondo-academy-management-system" },
      ],
    },
    {
      title: "Design & Growth",
      links: [
        { label: "UI/UX Design", path: "/ui-ux-design" },
        { label: "Startup MVP Development", path: "/startup-mvp" },
        { label: "SEO Services", path: "/seo-services" },
        { label: "Digital Marketing", path: "/digital-marketing" },
        { label: "Cloud & Deployment", path: "/cloud-deployment" },
        { label: "Maintenance & Support", path: "/maintenance" },
        { label: "All Services", path: "/allservices", emphasis: true },
      ],
    },
    {
      title: "Solutions",
      links: [
        { label: "Startup Solutions", path: "/startup-solutions" },
        { label: "Business Solutions", path: "/business-solutions" },
        { label: "E-Commerce Solutions", path: "/ecommerce-solutions" },
        { label: "SaaS Solutions", path: "/saas-solutions" },
        { label: "Custom Software", path: "/custom-software-solutions" },
        { label: "Qatar & GCC Software", path: "/qatar-software-development" },
      ],
    },
    {
      title: "Hire Talent",
      links: [
        { label: "Hire Dedicated Engineers", path: "/hire-engineers" },
        { label: "MERN Stack Developers", path: "/hire-mern-stack-developers" },
        { label: "React Developers", path: "/hire-react-developers" },
        { label: "Next.js Developers", path: "/hire-nextjs-developers" },
        { label: "Node.js Developers", path: "/hire-nodejs-developers" },
        { label: "AI Developers", path: "/hire-ai-developers" },
        { label: "SaaS Developers", path: "/hire-saas-developers" },
        { label: "Mobile App Developers", path: "/hire-mobile-app-developers" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About DevZore", path: "/about" },
        { label: "Industries We Serve", path: "/industries" },
        { label: "Our Process", path: "/our-process" },
        { label: "Technologies", path: "/technologies" },
        { label: "Careers", path: "/careers" },
        { label: "Contact Us", path: "/contact" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Case Studies", path: "/projects" },
        { label: "DevZore Journal (Blog)", path: "/blog" },
        { label: "Resources Hub", path: "/resources" },
        { label: "Development Guides", path: "/guides" },
        { label: "FAQs", path: "/faqs" },
      ],
    },
  ];

  // ======================================================
  // BOTTOM BAR LINKS
  // ======================================================

  const legalLinks = [
    { label: "Privacy Policy", path: "/privacy-policy" },
    { label: "Terms & Conditions", path: "/terms-and-conditions" },
  ];

  // ======================================================
  // SOCIAL LINKS
  // ======================================================

  const socials = [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/dev-zore-833893418/",
      icon: <Linkedin size={17} aria-hidden="true" />,
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/profile.php?id=61591616471858",
      icon: <Facebook size={17} aria-hidden="true" />,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/devz.ore/",
      icon: <Instagram size={17} aria-hidden="true" />,
    },
    {
      label: "TikTok",
      href: "https://www.tiktok.com/@dev_zore",
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.29 6.29 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.75a4.85 4.85 0 01-1.01-.06z" />
        </svg>
      ),
    },
  ];

  // ======================================================
  // STYLES
  // ======================================================

  // Subtle colour change + 2px shift; motion is disabled globally
  // for visitors who prefer reduced motion.
  const linkClass =
    "inline-block text-[13px] leading-snug text-[#8BA7B5] transition-[color,transform] duration-200 ease-out hover:text-[#20C7C7] hover:translate-x-0.5";

  const contactClass =
    "group flex w-fit items-center gap-3 text-[13px] text-[#B4C7D1] transition-colors duration-200 hover:text-[#20C7C7]";

  const bottomLinkClass =
    "text-xs text-[#6F8A98] transition-colors duration-200 hover:text-[#20C7C7]";

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <footer
      aria-label="DevZore website footer"
      className="relative mt-6 bg-[#02090D] text-white border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-14 sm:pt-16">
        <div className="grid gap-12 xl:grid-cols-[minmax(0,300px)_1fr] xl:gap-16">
          {/* ==================================================
              BRAND, CONTACT & SOCIAL
          ================================================== */}

          <div className="max-w-sm xl:max-w-none">
            <Link
              to="/"
              onClick={scrollTop}
              aria-label="DevZore home"
              className="inline-flex items-center"
            >
              <img
                src="/logo.png"
                alt="DevZore Software Agency"
                width="55"
                height="55"
                loading="lazy"
                className="h-[55px] w-[55px] object-contain"
              />

              <div className="-ml-2">
                <div className="text-xl font-black text-white">
                  Dev<span className="text-[#20C7C7]">Zore</span>
                </div>
                <div className="text-xs uppercase tracking-[0.18em] mt-0.5 text-[#6F8A98]">
                  Software Agency
                </div>
              </div>
            </Link>

            <p className="mt-5 text-[13px] leading-6 text-[#8BA7B5]">
              Web, mobile, SaaS and AI software for businesses worldwide,
              built by a Pakistan-based engineering team.
            </p>

            <address className="mt-7 not-italic space-y-3.5">
              <a href="mailto:hellodevzore@gmail.com" className={contactClass}>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#20C7C7]">
                  <Mail size={14} aria-hidden="true" />
                </span>
                hellodevzore@gmail.com
              </a>

              <a
                href="https://wa.me/923348004300"
                target="_blank"
                rel="noopener noreferrer"
                className={contactClass}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#20C7C7]">
                  <Phone size={14} aria-hidden="true" />
                </span>
                <span>
                  +92 334 8004300
                  <span className="ml-1.5 text-[11px] text-[#6F8A98]">WhatsApp</span>
                </span>
              </a>
            </address>

            <ul className="mt-8 flex flex-wrap gap-3" aria-label="DevZore on social media">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`DevZore on ${social.label}`}
                    title={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.03] text-[#8BA7B5] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#20C7C7] hover:bg-[#20C7C7] hover:text-[#061923]"
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ==================================================
              NAVIGATION: 2 ROWS × 4 COLUMNS
          ================================================== */}

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8"
          >
            {linkGroups.map((group) => (
              <div key={group.title} className="min-w-0">
                <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                  {group.title}
                </h2>

                <ul className="space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.path}>
                      <Link
                        to={link.path}
                        onClick={scrollTop}
                        className={
                          link.emphasis
                            ? "group inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#20C7C7] transition-colors duration-200 hover:text-white"
                            : linkClass
                        }
                      >
                        {link.label}
                        {link.emphasis && (
                          <ArrowRight
                            size={13}
                            aria-hidden="true"
                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                          />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* ==================================================
            BOTTOM BAR
            Extra bottom/right padding keeps the floating
            WhatsApp and scroll-to-top buttons clear of the text.
        ================================================== */}

        <div className="mt-14 border-t border-white/[0.08] pt-6 pb-28 pr-16 sm:pb-24 sm:pr-20 lg:pb-10 lg:pr-56">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <p className="text-xs text-[#6F8A98]">
                © {year}{" "}
                <span className="font-semibold text-[#8BA7B5]">DevZore</span>.
                All rights reserved.
              </p>
              <p className="flex items-center gap-1.5 text-xs text-[#6F8A98]">
                <Globe size={12} aria-hidden="true" />
                Serving clients in Pakistan, Qatar &amp; the GCC, and worldwide
              </p>
            </div>

            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {legalLinks.map((item) => (
                <li key={item.label}>
                  {item.path ? (
                    <Link to={item.path} onClick={scrollTop} className={bottomLinkClass}>
                      {item.label}
                    </Link>
                  ) : (
                    <a href={item.href} className={bottomLinkClass}>
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;