
import React, { useEffect, lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Link,
  Navigate,
} from "react-router-dom";

import { Helmet } from "react-helmet-async";

// ======================================================
// GLOBAL COMPONENTS
// ======================================================

import AnnouncementBar from "./components/AnnouncementBar";
import Navbar, { ScrollToTopButton } from "./components/Navbar";
import Footer from "./components/Footer";
import TrustBar from "./components/TrustBar";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import StatsStrip from "./components/StatsStrip";
import ClientStrip from "./components/ClientStrip";
import IndustriesWeServe from "./components/IndustriesWeServe";
import FeaturedInsights from "./components/FeaturedInsights";
import SEO from "./components/SEO";
import FinalCTA from "./components/FinalCTA";

// ======================================================
// HOME SECTIONS - KEEP NORMAL IMPORTS
// ======================================================

import Hero from "./sections/Hero";
import Services from "./sections/Services";
import Solutions from "./sections/Solutions";
import Projects from "./sections/Projects";
import WhyUs from "./sections/WhyUs";
import TechStack from "./sections/TechStack";
import Testimonials from "./sections/Testimonials";
import FAQ from "./sections/FAQ";

// ======================================================
// PUBLIC PAGES - LAZY LOADING
// ======================================================

const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const ThankYou = lazy(() => import("./pages/ThankYou"));

const BlogPost = lazy(() => import("./pages/BlogPost"));
const BlogDetails = lazy(() => import("./pages/BlogDetails"));

// ======================================================
// SERVICE PAGES - LAZY LOADING
// ======================================================

const AllServices = lazy(() => import("./pages/AllServices"));
const GenerativeAIDevelopment = lazy(() => import("./pages/GenerativeAIDevelopment"));
const WebDevelopment = lazy(() => import("./pages/WebDevelopment"));
const MobileApp = lazy(() => import("./pages/MobileApp"));
const ECommerce = lazy(() => import("./pages/ECommerce"));
const BackendApi = lazy(() => import("./pages/BackendApi"));
const MernStackDevelopment = lazy(() => import("./pages/MernStackDevelopment"));
const SaaSProductDevelopment = lazy(() => import("./pages/SaaSProductDevelopment"));
const ReactDevelopment = lazy(() => import("./pages/ReactDevelopment"));
const UiUxDesign = lazy(() => import("./pages/UiUxDesign"));
const Maintenance = lazy(() => import("./pages/Maintenance"));
const StartupMVP = lazy(() => import("./pages/StartupMVP"));
const CloudDeployment = lazy(() => import("./pages/CloudDeployment"));
const SeoServices = lazy(() => import("./pages/SeoServices"));
const DigitalMarketing = lazy(() => import("./pages/DigitalMarketing"));
const AiIntegrationServices = lazy(() => import("./pages/AiIntegrationServices"));
const InventoryManagementSystem = lazy(() => import("./pages/InventoryManagementSystem"));
const DistributionManagementSystem = lazy(() => import("./pages/DistributionManagementSystem"));
const InstallmentManagementSoftware = lazy(() => import("./pages/InstallmentManagementSoftware"));
const TourBookingSystem = lazy(() => import("./pages/TourBookingSystem"));
const FoodOrderingSystem = lazy(() => import("./pages/FoodOrderingSystem"));
const NextjsDevelopment = lazy(() => import("./pages/NextjsDevelopment"));
const QatarSoftwareDevelopment = lazy(() => import("./pages/QatarSoftwareDevelopment"));
const TaekwondoAcademyManagementSystem = lazy(() => import("./pages/TaekwondoAcademyManagementSystem"));
const AiChatbotDevelopment = lazy(() => import("./pages/AiChatbotDevelopment"));
const AiRagIntegration = lazy(() => import("./pages/AiRagIntegration"));
const AiAutomationForBusiness = lazy(() => import("./pages/AiAutomationForBusiness"));
const PosBillingSoftware = lazy(() => import("./pages/PosBillingSoftware"));
const RestaurantManagementSystem = lazy(() => import("./pages/RestaurantManagementSystem"));
const FleetManagementSystem = lazy(() => import("./pages/FleetManagementSystem"));

// ======================================================
// PROJECT & CASE STUDY PAGES - LAZY LOADING
// ======================================================

const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));

// ======================================================
// SOLUTION PAGES - LAZY LOADING
// ======================================================

const StartupSolutions = lazy(() => import("./pages/StartupSolutions"));
const BusinessSolutions = lazy(() => import("./pages/BusinessSolutions"));
const EcommerceSolutions = lazy(() => import("./pages/EcommerceSolutions"));
const SaaSSolutions = lazy(() => import("./pages/SaaSSolutions"));
const ManagementSystems = lazy(() => import("./pages/ManagementSystems"));
const CustomSoftwareSolutions = lazy(() => import("./pages/CustomSoftwareSolutions"));

// ======================================================
// RESOURCE PAGES - LAZY LOADING
// ======================================================

const DevelopmentGuides = lazy(() => import("./pages/DevelopmentGuides"));
const FAQs = lazy(() => import("./pages/FAQs"));
const Resources = lazy(() => import("./pages/Resources"));
const CustomSoftwareVsOffTheShelf = lazy(() => import("./pages/CustomSoftwareVsOffTheShelf"));
const MernVsMeanVsLamp = lazy(() => import("./pages/MernVsMeanVsLamp"));
const BuildVsBuySaas = lazy(() => import("./pages/BuildVsBuySaas"));

// ======================================================
// COMPANY PAGES - LAZY LOADING
// ======================================================

const OurProcess = lazy(() => import("./pages/OurProcess"));
const Technologies = lazy(() => import("./pages/Technologies"));
const Industries = lazy(() => import("./pages/Industries"));
const IndustryManufacturingRetail = lazy(() => import("./pages/IndustryManufacturingRetail"));
const IndustryFoodBeverageDistribution = lazy(() => import("./pages/IndustryFoodBeverageDistribution"));
const IndustryTourismHospitality = lazy(() => import("./pages/IndustryTourismHospitality"));
const IndustryFinanceInstallmentSales = lazy(() => import("./pages/IndustryFinanceInstallmentSales"));
const IndustryHealthcareDental = lazy(() => import("./pages/IndustryHealthcareDental"));
const IndustrySportsAcademies = lazy(() => import("./pages/IndustrySportsAcademies"));
const Careers = lazy(() => import("./pages/Careers"));
const JobDetail = lazy(() => import("./pages/JobDetail"));
const HireEngineers = lazy(() => import("./pages/HireEngineers"));
const HireMernDevelopers = lazy(() => import("./pages/HireMernDevelopers"));
const HireReactDevelopers = lazy(() => import("./pages/HireReactDevelopers"));
const HireNextjsDevelopers = lazy(() => import("./pages/HireNextjsDevelopers"));
const HireNodejsDevelopers = lazy(() => import("./pages/HireNodejsDevelopers"));
const HireAiDevelopers = lazy(() => import("./pages/HireAiDevelopers"));
const HireSaasDevelopers = lazy(() => import("./pages/HireSaasDevelopers"));
const HireMobileAppDevelopers = lazy(() => import("./pages/HireMobileAppDevelopers"));

// ======================================================
// LEGAL PAGES - LAZY LOADING
// ======================================================

const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Terms = lazy(() => import("./pages/Terms"));

// ======================================================
// ADMIN - LAZY LOADING
// ======================================================

const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminPosts = lazy(() => import("./pages/admin/AdminPosts"));
const AdminPostEditor = lazy(() => import("./pages/admin/AdminPostEditor"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminComments = lazy(() => import("./pages/admin/AdminComments"));
const AdminMedia = lazy(() => import("./pages/admin/AdminMedia"));
const AdminSEO = lazy(() => import("./pages/admin/AdminSEO"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));

// ======================================================
// SITE CONFIG
// ======================================================

const BASE_URL = "https://devzore.com";

const DEFAULT_OG_IMAGE = `${BASE_URL}/logo.png`;

const INDEX_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

// ======================================================
// STATIC SEO DATA - ORIGINAL CONTENT PRESERVED
// ======================================================

const seoData = {
  // HOME

  "/": {
    title:
      "Software & Web Development Company | DevZore",

    description:
      "DevZore builds custom business websites, scalable SaaS platforms, mobile apps and AI solutions. Engineered for high performance and growth.",

    keywords:
      "software development company, web development company, website development company, professional website development, business website development, custom software development, custom web development, web application development, website developer, web developer, website design company, web development agency, software development agency, digital solutions company",
  },

  // ABOUT

  "/about": {
    title:
      "About DevZore | Software & Web Development Company",

    description:
      "Learn about DevZore, a software development agency founded by Muhammad Shoukat, building web applications, SaaS platforms, and mobile apps worldwide.",

    keywords:
      "DevZore, DevZore software company, DevZore software development, DevZore web development, software development company, software engineering company, digital solutions company, technology company, software development team, web development team, digital product development company",
  },

  // CONTACT

  "/contact": {
    title:
      "Contact DevZore | Hire Web & Software Developers Today",

    description:
      "Contact DevZore to discuss your website, web application, SaaS, mobile app, e-commerce or custom software project and request a development quote.",

    keywords:
      "contact software development company, contact web development company, hire software development company, hire web developer, hire website developer, hire web development company, get website development quote, website development consultation, software development consultation, custom software consultation, web development quote, website development quote",
  },

  // ALL SERVICES

  "/allservices": {
    title:
      "Software Development Services | Web, Mobile & SaaS | DevZore",

    description:
      "Explore DevZore services: web development, mobile apps, generative AI, e-commerce, MERN stack, React, SaaS, cloud deployment, UI/UX, SEO and support.",

    keywords:
      "software development services, web development services, website development services, mobile app development services, generative AI development, custom software development, SaaS development services, ecommerce development, backend development services, API development services, MERN stack development, React development services, UI UX design services, MVP development services, website maintenance services",
  },

  // WEB DEVELOPMENT

  "/web-development": {
    title:
      "Custom Web Development Services Company | DevZore",

    description:
      "High-performance modern business websites and custom web applications. Fast Core Web Vitals, mobile-first UX, and SEO foundations built in.",

    keywords:
      "web development, web development services, web development company, web development agency, web developer, website development, website development services, website development company, website developer, custom web development, custom website development, professional web development, professional website development, business web development, business website development, business website design, corporate web development, responsive web development, modern web development, full stack web development, frontend development, backend development, dynamic website development, secure web development, scalable web development, mobile responsive web development, small business website development, startup website development, custom web application development, web application development, business web application",
  },

  // MOBILE APP DEVELOPMENT

  "/mobile-apps": {
    title:
      "Mobile App Development Services | iOS & Android | DevZore",

    description:
      "Custom mobile app development for startups and businesses, including iOS, Android and cross-platform applications built for modern digital products.",

    keywords:
      "mobile app development, mobile app development company, mobile application development, mobile application development company, app development company, app development agency, mobile app developer, mobile application developer, custom mobile app development, custom app development, Android app development, iOS app development, Android application development, iPhone app development, cross platform app development, mobile software development, business mobile app development, startup app development, enterprise mobile app development, mobile app design, mobile UI UX, app UI UX design, mobile app development services, mobile application development services, hire mobile app developer, mobile app developer for startup, mobile app development for business, custom mobile app for business, mobile app development company worldwide",
  },

  // GENERATIVE AI DEVELOPMENT

  "/generative-ai-development": {
    title:
      "Generative AI Development Services | AI Solutions | DevZore",

    description:
      "Custom generative AI development for startups and businesses. We build AI apps, intelligent chatbots, LLM integrations and automated business workflows.",

    keywords:
      "generative AI development, generative AI development services, generative AI development company, generative AI solutions, AI development services, AI development company, artificial intelligence development, artificial intelligence development company, custom AI development, custom AI solutions, AI application development, generative AI applications, AI software development, AI chatbot development, AI assistant development, custom AI chatbot, AI agent development, AI automation, intelligent automation, LLM development, LLM integration, large language model development, large language model integration, AI API integration, OpenAI API integration, ChatGPT integration, AI powered applications, AI powered software, AI SaaS development, generative AI SaaS development, business AI solutions, AI solutions for businesses, startup AI development, enterprise AI development, AI product development, AI web application development, generative AI consulting, hire AI developer, hire generative AI developer, generative AI development company worldwide",
  },

  // E-COMMERCE

  "/ecommerce": {
    title:
      "E-Commerce Development Services | Online Stores | DevZore",

    description:
      "Build custom e-commerce websites and online stores with product management, secure checkout, payments, inventory and scalable shopping experiences.",

    keywords:
      "ecommerce development, ecommerce website development, ecommerce development company, ecommerce website developer, ecommerce website design, online store development, custom ecommerce development, ecommerce solutions, ecommerce platform development",
  },

  // BACKEND & API

  "/backend-api": {
    title:
      "Backend & REST API Development Services | DevZore",

    description:
      "High-throughput REST and GraphQL backend architectures, database schemas, and microservices powering enterprise web platforms. Fast and secure.",

    keywords:
      "backend development, backend development company, backend development services, custom backend development, web backend development, application backend development, API development, API development company, API development services, custom API development, REST API development, RESTful API development, backend API development, API integration, third party API integration, database development, database integration, server side development, Node.js development, Express.js development, secure backend development, scalable backend development",
  },

  // MERN STACK

  "/mern-stack-development": {
    title:
      "MERN Stack Development Services Company | DevZore",

    description:
      "Custom MERN stack development for scalable SaaS platforms, business dashboards, and REST APIs. MongoDB, Express, React, Node.js. Hire experts.",

    keywords:
      "MERN stack development, MERN stack development company, MERN stack developer, MERN development company, MERN stack agency, MERN stack web development, MERN stack application development, MERN stack services, MERN stack development services, custom MERN application, MERN web application development, MERN software development, MongoDB React Node Express development, React Node MongoDB development, full stack MERN development, MERN stack developer for startup, MERN stack developer for business, hire MERN developer",
  },

  // SAAS PRODUCT DEVELOPMENT

  "/saas-product-development": {
    title:
      "SaaS Product Development Services & MVP | DevZore",

    description:
      "Full-cycle SaaS product development: multi-tenant architecture, Stripe billing, admin portals, and secure APIs. Launch your startup MVP in weeks.",

    keywords:
      "SaaS development, SaaS development company, SaaS product development, SaaS application development, SaaS software development, SaaS development services, SaaS developer, SaaS product development company, custom SaaS development, SaaS platform development, SaaS application developer, B2B SaaS development, B2C SaaS development, SaaS MVP development, SaaS UI UX design, SaaS web application development, cloud software development, subscription software development",
  },

  // REACT DEVELOPMENT

  "/reactdevelopment": {
    title:
      "React Development Services | Web Applications | DevZore",

    description:
      "Professional React development for websites, dashboards, SaaS platforms and custom web applications using reusable components and modern frontend architecture.",

    keywords:
      "React development, React development company, React developer, React development services, React web development, React website development, React application development, React app development, React frontend development, React.js development, React JS development, React web developer, React application developer, custom React development, React UI development, React dashboard development, React SaaS development, React ecommerce development, hire React developer, React development agency",
  },

  // UI UX

  "/ui-ux-design": {
    title:
      "UI/UX Design Services | Website, App & SaaS Design | DevZore",

    description:
      "User-focused UI/UX design for websites, mobile apps, dashboards and SaaS products including wireframes, Figma interfaces, prototypes and design systems.",

    keywords:
      "UI UX design, UI UX design company, UI UX design agency, UI UX design services, UI design, UX design, website UI UX design, web design, website design, website designer, web designer, professional website design, custom website design, business website design, modern website design, responsive website design, mobile UI UX design, app UI UX design, SaaS UI UX design, dashboard UI UX design, user experience design, user interface design, product design, digital product design, UX research, website redesign, website redesign services",
  },

  // STARTUP MVP

  "/startup-mvp": {
    title:
      "Startup MVP Development Services Company | DevZore",

    description:
      "Turn your product idea into a market-ready MVP in 3 to 4 weeks. Lean architecture, rapid prototyping, investor-ready UI/UX, and scalable code.",

    keywords:
      "MVP development, MVP development company, MVP development services, startup MVP development, startup MVP developer, MVP software development, MVP app development, MVP web development, MVP product development, minimum viable product development, startup software development, startup web development, startup app development, startup product development, startup technology partner, startup development agency, prototype development, product prototype development, rapid MVP development, SaaS MVP development",
  },

  // CLOUD & DEPLOYMENT

  "/cloud-deployment": {
    title:
      "Cloud & Deployment Services | DevOps | DevZore",

    description:
      "Production cloud architecture, automated CI/CD pipelines, Docker containerization, AWS, and Vercel edge deployments. Fast, resilient and secure.",

    keywords:
      "cloud deployment services, cloud hosting, DevOps services, Vercel deployment, Cloudflare setup, MongoDB Atlas, AWS, cloud infrastructure, CI CD pipeline, cloud optimization, DevZore cloud",
  },

  // MAINTENANCE

  "/maintenance": {
    title:
      "Website Maintenance & Technical Support Services | DevZore",

    description:
      "Website and web application maintenance including bug fixes, updates, troubleshooting, performance optimization, monitoring and ongoing technical support.",

    keywords:
      "website maintenance, website maintenance services, website maintenance company, website support, website support services, website management, website management services, web maintenance, web support, technical website support, website security maintenance, website updates, website bug fixing, website troubleshooting, website performance optimization, website speed optimization, website security, website backup, website monitoring, software maintenance, software support, application maintenance, web application support",
  },

  // SEO

  "/seo-services": {
    title:
      "SEO Services | Technical SEO & Search Optimization | DevZore",

    description:
      "Improve search visibility with technical SEO, on-page optimization, crawlability, structured data, website performance and search monitoring.",

    keywords:
      "SEO services, SEO company, SEO agency, SEO consultant, SEO services company, search engine optimization services, website SEO services, technical SEO, technical SEO services, on page SEO, international SEO, ecommerce SEO, SEO for small business, SEO for startups, website optimization, Google SEO services, SEO strategy, SEO audit, SEO consulting, organic search optimization, search visibility optimization",
  },

  // DIGITAL MARKETING

  "/digital-marketing": {
    title:
      "Digital Marketing Services | Online Business Growth | DevZore",

    description:
      "Digital marketing services for businesses including strategy, social media, content marketing, campaigns, lead generation and performance reporting.",

    keywords:
      "digital marketing, digital marketing services, digital marketing company, digital marketing agency, online marketing, internet marketing, digital marketing solutions, social media marketing, content marketing, SEO marketing, search engine marketing, lead generation, online lead generation, business lead generation, digital advertising, brand marketing, performance marketing, marketing strategy, online business marketing, startup digital marketing, small business digital marketing",
  },

  // EXPANDED SERVICES & NICHE PLATFORMS

  "/ai-integration-services": {
    title: "AI Integration & LLM Services Company | DevZore",
    description:
      "Integrate custom LLMs, OpenAI ChatGPT, Claude, and Gemini APIs into your existing web apps, CRMs, and business systems. Production RAG pipelines.",
    keywords:
      "ai integration services, llm integration services, chatgpt integration services, openai api integration, claude integration, gemini api, rag knowledge base, ai chatbot integration",
  },

  "/inventory-management-system": {
    title: "Inventory Management System Development Services | DevZore",
    description:
      "Custom inventory management system and POS software development. Multi-warehouse stock tracking, billing, ledgers, and reporting built with MERN stack.",
    keywords:
      "inventory management system development, custom inventory software, warehouse management system, POS software development, dealer credit ledger software",
  },

  "/distribution-management-system": {
    title: "Distribution Management System Development | DevZore",
    description:
      "Custom distribution management software and ERP for wholesale logistics, field order booking, refrigerated fleet routing, and stock reconciliation.",
    keywords:
      "distribution management system, distribution ERP, wholesale distribution software, fleet route logistics, field salesman booking app",
  },

  "/installment-management-software": {
    title: "Financial Management & Installment Software | DevZore",
    description:
      "Custom financial management & installment credit software. Automate loan amortization, borrower KYC, collection queues, investor shares and audit ledgers.",
    keywords:
      "financial management software, installment credit software, consumer lending platform, loan amortization software, recovery management system, investor profit sharing ledger, credit underwriting software",
  },

  "/tour-booking-system": {
    title: "Tour Booking System & Safari Software Development | DevZore",
    description:
      "Custom tour booking systems, safari reservation portals, excursion catalogs, live calendars, and payment gateways for tour operators and agencies.",
    keywords:
      "tour booking system, safari booking software, excursion reservation platform, travel agency software, direct tour booking portal",
  },

  "/food-ordering-system": {
    title: "Online Food Ordering System Development | DevZore",
    description:
      "Custom online food ordering system development for restaurants, cafes, and chains. Commission-free visual menus, kitchen displays, and instant checkout.",
    keywords:
      "online food ordering system development, custom restaurant ordering software, commission-free food ordering, kitchen display system, digital menu platform",
  },

  "/taekwondo-academy-management-system": {
    title: "Taekwondo Academy Management System Development | DevZore",
    description:
      "Custom martial arts & taekwondo academy management software. Biometric attendance, bilingual Urdu admissions, baqaya fee ledgers, and PTF belt certificates.",
    keywords:
      "taekwondo academy management system, martial arts software, biometric attendance martial arts, student belt certificate generator, academy fee management, dojang management software",
  },

  "/nextjs-development": {
    title: "Next.js Development Services & Web Apps | DevZore",
    description:
      "Specialized Next.js development for startups and businesses. High-performance SSR, Server Components, App Router architecture, and edge deploys.",
    keywords:
      "nextjs development services, next.js developers, react server components, nextjs app router, nextjs saas development, server side rendering",
  },

  "/qatar-software-development": {
    title: "Software Development Company in Qatar | DevZore",
    description:
      "Custom web platforms, SaaS products, and booking systems for businesses in Qatar and the GCC. Local client experience, English/Arabic ready.",
    keywords:
      "software development company qatar, web development qatar, saas development qatar, tour booking software qatar, software agency doha, qatar software developers",
  },

  // PROJECTS & CASE STUDIES

  "/projects": {
    title:
      "Software Development Projects & Case Studies | DevZore",

    description:
      "Explore DevZore case studies and real client projects across MERN stack development, SaaS platforms, inventory systems and tourism portals.",

    keywords:
      "DevZore projects, software case studies, web development portfolio, MERN stack portfolio, client case studies, custom software projects",
  },

  // SOLUTIONS

  "/startup-solutions": {
    title:
      "Startup Software Development Solutions | DevZore",

    description:
      "Software development solutions for startups including MVPs, SaaS products, websites, mobile apps and scalable digital product development.",

    keywords:
      "startup software development, startup solutions, startup development company, startup MVP development, SaaS development for startups, startup web development, startup app development",
  },

  "/business-solutions": {
    title:
      "Business Software Development Solutions | DevZore",

    description:
      "Custom business software solutions including web applications, management systems, automation, dashboards and scalable digital platforms.",

    keywords:
      "business software solutions, custom business software, business software development, business web applications, business automation, digital business solutions",
  },

  "/ecommerce-solutions": {
    title:
      "E-Commerce Solutions for Online Businesses | DevZore",

    description:
      "Custom e-commerce solutions for businesses including online stores, product management, payments, inventory, dashboards and scalable commerce platforms.",

    keywords:
      "ecommerce solutions, ecommerce software solutions, online store solutions, ecommerce development, custom ecommerce platform, online business solutions",
  },

  "/saas-solutions": {
    title:
      "Custom SaaS Solutions for Businesses & Startups | DevZore",

    description:
      "Custom SaaS solutions including subscription platforms, dashboards, authentication, APIs, user management and scalable cloud-based software.",

    keywords:
      "SaaS solutions, custom SaaS solutions, SaaS software development, SaaS platform development, business SaaS solutions, startup SaaS solutions",
  },

  "/management-systems": {
    title:
      "Custom Management System Development | DevZore",

    description:
      "Custom management systems for businesses including inventory, sales, customers, employees, reporting, dashboards and workflow management.",

    keywords:
      "management system development, business management system, custom management software, inventory management system, sales management system, business software",
  },

  "/custom-software-solutions": {
    title:
      "Custom Software Solutions & Development Company | DevZore",

    description:
      "Custom software development solutions tailored to your operational workflows, business processes, customer portals and enterprise digital infrastructure.",

    keywords:
      "custom software solutions, custom software development, business software solutions, bespoke software development, custom application development",
  },

  // RESOURCES

  "/guides": {
    title:
      "Software & Web Development Guides | DevZore",

    description:
      "Explore practical DevZore guides covering web development, software development, SaaS, React, MERN, SEO, performance and digital products.",

    keywords:
      "software development guides, web development guides, React guides, MERN guides, SaaS guides, website development tutorials",
  },

  // FAQS

  "/faqs": {
    title:
      "Software Development FAQs | DevZore",

    description:
      "Find answers to common questions about DevZore software development, websites, mobile apps, SaaS products, project timelines and development services.",

    keywords:
      "software development FAQ, web development FAQ, website development questions, SaaS development questions, DevZore FAQ",
  },

  "/resources": {
    title:
      "Software Development Resources & Insights | DevZore",

    description:
      "Explore software development resources, technical insights and practical information for businesses, startups and digital product teams.",

    keywords:
      "software development resources, web development resources, technology insights, SaaS resources, business technology resources",
  },

  // COMPANY

  "/our-process": {
    title:
      "Our Software Development Process & Methodology | DevZore",

    description:
      "Discover DevZore's 4-step software development process: strategic planning, UI/UX prototyping, full-stack engineering, and launch with ongoing support.",

    keywords:
      "software development process, web development process, DevZore process, software project process, application development process",
  },

  "/technologies": {
    title:
      "Technologies & Development Tech Stack | DevZore",

    description:
      "Explore the technologies DevZore uses to build modern websites, web applications, mobile apps, SaaS products, APIs and custom software.",

    keywords:
      "software development technologies, web development technologies, technology stack, React, Node.js, MongoDB, Express, JavaScript, SaaS technology stack",
  },

  // PRIVACY

  "/privacy-policy": {
    title:
      "Privacy Policy | DevZore",

    description:
      "Read DevZore's Privacy Policy to understand how information may be collected, used, stored and protected when using our website and services.",

    keywords:
      "DevZore privacy policy, DevZore data privacy, website privacy policy",
  },

  // TERMS

  "/terms-and-conditions": {
    title:
      "Terms & Conditions | DevZore",

    description:
      "Read DevZore's Terms and Conditions covering website use, software development services, client responsibilities, payments, support and related policies.",

    keywords:
      "DevZore terms and conditions, DevZore terms of service, software development terms",
  },

  // INDUSTRIES
  "/industries": {
    title: "Industries We Serve | Specialized Software Engineering | DevZore",
    description:
      "Explore the sectors DevZore builds software for: manufacturing, food & wholesale distribution, tourism & hospitality, and consumer installment finance.",
    keywords:
      "industries we serve, manufacturing software, food ordering platform, tourism booking engine, installment software development, distribution ERP",
  },

  // CAREERS
  "/careers": {
    title: "Careers at DevZore | Software Engineering Roles",
    description:
      "Join DevZore's engineering team. Build production MERN, Next.js, and AI software for clients across Pakistan, Qatar, and worldwide.",
    keywords:
      "careers at devzore, software engineering jobs, remote developer jobs pakistan, react jobs, nodejs jobs, full stack developer careers",
  },

  // HIRE TALENT
  "/hire-engineers": {
    title: "Hire Dedicated Software Engineers | DevZore Talent",
    description:
      "Hire vetted senior MERN, React, Next.js, and Node.js developers. Dedicated monthly talent, team augmentation, and 100% IP ownership.",
    keywords:
      "hire software engineers, hire dedicated developers, hire remote engineers, staff augmentation pakistan, hire mern stack developers",
  },
  "/hire-mern-stack-developers": {
    title: "Hire MERN Stack Developers | Senior Dedicated Talent",
    description:
      "Hire dedicated full-stack MERN developers. Vetted experts in MongoDB, Express, React, and Node.js. 180+ projects delivered, 100% IP ownership.",
    keywords:
      "hire mern stack developers, hire react node developers, dedicated mern developer, remote mern engineers, hire mongodb express developer",
  },
  "/hire-react-developers": {
    title: "Hire React Developers | Dedicated React.js Engineers",
    description:
      "Hire dedicated React.js developers. Specialists in React 18, Tailwind CSS, high-speed single-page apps, and complex UI dashboards.",
    keywords:
      "hire react developers, hire react js engineer, dedicated frontend developer, remote react developer, hire react programmer",
  },
  "/hire-nextjs-developers": {
    title: "Hire Next.js Developers | Dedicated Next.js Engineers",
    description:
      "Hire dedicated Next.js developers. Specialists in App Router, Server Components, SSR/SSG, and Core Web Vitals. 100% IP ownership.",
    keywords:
      "hire nextjs developers, next.js agency, hire nextjs engineers, hire react server components developer, dedicated nextjs programmer",
  },
  "/hire-nodejs-developers": {
    title: "Hire Node.js Developers | Backend Software Engineers",
    description:
      "Hire dedicated Node.js backend developers. Experts in REST APIs, microservices, MongoDB, PostgreSQL, and high-throughput systems.",
    keywords:
      "hire nodejs developers, hire node js backend developer, dedicated node engineers, remote backend developer, hire express js developer",
  },
  "/hire-ai-developers": {
    title: "Hire AI Developers | Dedicated LLM Engineers | DevZore",
    description:
      "Hire dedicated AI developers from DevZore for LLM integration, RAG pipelines, AI chatbots, and OpenAI, Claude, or Gemini APIs. Discuss your project today.",
    keywords:
      "hire AI developers, hire LLM engineers, hire RAG developers, hire OpenAI developers, dedicated AI software engineers",
  },
  "/hire-saas-developers": {
    title: "Hire SaaS Developers | Multi-Tenant Engineers | DevZore",
    description:
      "Hire dedicated SaaS developers from DevZore for multi-tenant architecture, subscription billing, user dashboards, and APIs. Get a free consultation today.",
    keywords:
      "hire SaaS developers, multi-tenant SaaS engineers, hire React Node SaaS developers, dedicated SaaS software developers",
  },
  "/hire-mobile-app-developers": {
    title: "Hire Mobile App Developers | iOS & Android | DevZore",
    description:
      "Hire dedicated mobile app developers from DevZore for cross-platform iOS and Android apps with React Native and backend APIs. Discuss your requirements.",
    keywords:
      "hire mobile app developers, hire React Native developers, dedicated iOS Android developers, cross-platform mobile engineers",
  },
  "/ai-chatbot-development": {
    title: "AI Chatbot Development | Business AI Agents | DevZore",
    description:
      "Custom AI chatbot development and autonomous AI agents for business websites, customer support, and internal workflows using OpenAI, Claude, and Gemini.",
    keywords:
      "AI chatbot development, custom business AI chatbot, autonomous AI agents, WhatsApp AI assistant, OpenAI Claude Gemini agent",
  },
  "/ai-rag-integration": {
    title: "AI RAG Integration | Document Search & LLMs | DevZore",
    description:
      "Custom AI RAG integration connecting company documents and databases to LLMs for accurate private search, grounded answers, and controlled data access.",
    keywords:
      "AI RAG integration, Retrieval Augmented Generation, private document search AI, vector database LLM integration",
  },
  "/ai-automation-for-business": {
    title: "AI Automation for Business | Custom Workflows | DevZore",
    description:
      "Custom AI automation for business workflows including support routing, document data entry, automated reporting, and follow-ups built for your systems.",
    keywords:
      "AI automation for business, custom AI workflow automation, document extraction AI, business process AI automation",
  },
  "/pos-billing-software": {
    title: "POS Billing Software | Retail & Manufacturing | DevZore",
    description:
      "Custom POS billing software for retail stores and manufacturers with counter invoicing, thermal receipts, barcode checkout, and dealer credit ledgers.",
    keywords:
      "POS billing software, custom POS system, counter invoicing software, thermal receipt POS, retail inventory billing",
  },
  "/restaurant-management-system": {
    title: "Restaurant Management System | KDS & Ordering | DevZore",
    description:
      "Custom restaurant management system with digital menus, meal modifiers, kitchen display queues, counter billing, and direct commission-free food ordering.",
    keywords:
      "restaurant management system, custom restaurant POS KDS, kitchen display system, commission-free restaurant ordering",
  },
  "/fleet-management-system": {
    title: "Fleet Management System | Route Distribution | DevZore",
    description:
      "Custom fleet management system for wholesale distributors covering daily route manifests, vehicle loading, return stock audits, and logistics expenses.",
    keywords:
      "fleet management system, distribution fleet software, route manifest ERP, return stock audit, wholesale logistics software",
  },
  "/industries/manufacturing-retail": {
    title: "Manufacturing & Retail Software Engineering | DevZore",
    description:
      "Custom software for manufacturing and retail businesses covering multi-warehouse inventory, formula cataloging, POS billing, and e-commerce storefronts.",
    keywords:
      "manufacturing software development, retail ERP development, multi-warehouse inventory POS, custom commerce",
  },
  "/industries/food-beverage-distribution": {
    title: "Food, Beverage & Distribution Software Systems | DevZore",
    description:
      "Custom software for food, beverage, and wholesale distribution including direct food ordering, kitchen displays, route dispatching, and cold-chain ERP.",
    keywords:
      "food and beverage software, wholesale distribution ERP, restaurant KDS ordering, cold-chain route dispatch",
  },
  "/industries/tourism-hospitality": {
    title: "Tourism & Hospitality Booking Software Systems | DevZore",
    description:
      "Custom tourism and hospitality software featuring desert safari and excursion booking portals, live calendars, WhatsApp reservations, and technical SEO.",
    keywords:
      "tourism software development, safari booking portal, tour operator reservation system, hospitality booking web",
  },
  "/industries/finance-installment-sales": {
    title: "Finance & Installment Sales Software Systems | DevZore",
    description:
      "Custom finance and installment sales software featuring borrower KYC, dynamic EMI schedules, multi-investor equity ledgers, and overdue recovery queues.",
    keywords:
      "installment sales software, EMI ledger software, consumer finance software, multi-investor credit ERP",
  },
  "/industries/healthcare-dental": {
    title: "Healthcare & Dental Clinic Web Development | DevZore",
    description:
      "Custom web platforms for healthcare and dental clinics featuring online appointment booking, treatment catalogs, dentist profiles, and mobile patient UX.",
    keywords:
      "healthcare web development, dental clinic website, patient appointment booking portal, clinic digital UX",
  },
  "/industries/sports-academies": {
    title: "Sports & Martial Arts Academy ERP Software | DevZore",
    description:
      "Custom software for martial arts and sports academies featuring biometric attendance, bilingual admissions, fee arrears ledgers, and belt certificates.",
    keywords:
      "sports academy management software, taekwondo academy ERP, martial arts billing attendance software, belt certificate generator",
  },
  "/custom-software-vs-off-the-shelf": {
    title: "Custom Software vs Off-the-Shelf Comparison | DevZore",
    description:
      "Balanced guide comparing custom software vs off-the-shelf tools. Learn when each option wins, total-fit factors, ownership tradeoffs, and how to decide.",
    keywords:
      "custom software vs off-the-shelf, bespoke software vs packaged software, software build decision guide",
  },
  "/mern-vs-mean-vs-lamp": {
    title: "MERN vs MEAN vs LAMP Stack Comparison Guide | DevZore",
    description:
      "Technical comparison of MERN vs MEAN vs LAMP stacks for CTOs and product buyers. Compare architecture, databases, frontend ecosystems, and ideal fits.",
    keywords:
      "MERN vs MEAN vs LAMP, MERN vs LAMP, tech stack comparison, CTO architecture guide",
  },
  "/build-vs-buy-saas": {
    title: "Build vs Buy SaaS: Decision Guide for Teams | DevZore",
    description:
      "Honest build vs buy SaaS comparison for founders and operational teams. Evaluate workflow fit, source code ownership, integration control, and tradeoffs.",
    keywords:
      "build vs buy SaaS, custom platform vs SaaS subscription, SaaS ownership tradeoff guide",
  },
};

// ======================================================
// NORMALIZE PATH
// ======================================================

const normalizePathname = (pathname = "/") => {
  if (!pathname || pathname === "/") {
    return "/";
  }

  const cleaned = pathname.replace(/\/+$/, "");

  return cleaned || "/";
};

// ======================================================
// SEO MANAGER - ORIGINAL LOGIC PRESERVED
// ======================================================

function SEOManager() {
  const { pathname } = useLocation();

  const currentPath = normalizePathname(pathname);

  // ====================================================
  // ADMIN - NOINDEX
  // ====================================================

  if (currentPath.startsWith("/admin")) {
    return (
      <Helmet>
        <html lang="en" />

        <title>DevZore Admin</title>

        <meta
          name="robots"
          content="noindex, nofollow, noarchive"
        />

        <meta
          name="googlebot"
          content="noindex, nofollow, noarchive"
        />
      </Helmet>
    );
  }

  // ====================================================
  // THANK YOU - NOINDEX
  // ====================================================

  if (currentPath === "/thank-you") {
    return (
      <Helmet>
        <html lang="en" />

        <title>Thank You | DevZore</title>

        <meta
          name="description"
          content="Thank you for contacting DevZore. Your project inquiry has been received successfully."
        />

        <meta
          name="robots"
          content="noindex, nofollow, noarchive"
        />

        <meta
          name="googlebot"
          content="noindex, nofollow, noarchive"
        />
      </Helmet>
    );
  }

  // ====================================================
  // BLOG SEO
  // BlogPost handles /blog SEO.
  // BlogDetails handles /blog/:slug SEO.
  // Prevent duplicate title/meta/canonical.
  // ====================================================

  if (
    currentPath === "/blog" ||
    currentPath.startsWith("/blog/")
  ) {
    return null;
  }

  // ====================================================
  // STATIC PAGE
  // ====================================================

  const page = seoData[currentPath];

  // ====================================================
  // UNKNOWN / 404
  // ====================================================

  if (!page) {
    return (
      <Helmet>
        <html lang="en" />

        <title>Page Not Found | DevZore</title>

        <meta
          name="description"
          content="The requested page could not be found on DevZore."
        />

        <meta
          name="robots"
          content="noindex, follow"
        />

        <meta
          name="googlebot"
          content="noindex, follow"
        />
      </Helmet>
    );
  }

  // ====================================================
  // CANONICAL
  // ====================================================

  const canonical =
    currentPath === "/"
      ? `${BASE_URL}/`
      : `${BASE_URL}${currentPath}`;

  // ====================================================
  // SOCIAL IMAGE
  // ====================================================

  const socialImage =
    page.ogImage || DEFAULT_OG_IMAGE;

  // Direct DOM synchronization for client-side SPA navigation
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (page) {
      document.title = page.title;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute("content", page.description);
      const canonEl = document.querySelector('link[rel="canonical"]');
      if (canonEl) canonEl.setAttribute("href", canonical);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", page.ogTitle || page.title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", page.ogDescription || page.description);
      const ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) ogUrl.setAttribute("content", canonical);
    }
  }, [currentPath, page, canonical]);

  // ====================================================
  // OUTPUT
  // ====================================================

  return (
    <Helmet>
      <html lang="en" />

      <title>{page.title}</title>

      <meta
        name="description"
        content={page.description}
      />

      {page.keywords && (
        <meta
          name="keywords"
          content={page.keywords}
        />
      )}

      <meta
        name="robots"
        content={INDEX_ROBOTS}
      />

      <meta
        name="googlebot"
        content={INDEX_ROBOTS}
      />

      <link
        rel="canonical"
        href={canonical}
      />

      {/* OPEN GRAPH */}

      <meta
        property="og:type"
        content="website"
      />

      <meta
        property="og:site_name"
        content="DevZore"
      />

      <meta
        property="og:title"
        content={page.ogTitle || page.title}
      />

      <meta
        property="og:description"
        content={page.ogDescription || page.description}
      />

      <meta
        property="og:url"
        content={canonical}
      />

      <meta
        property="og:locale"
        content="en_US"
      />

      <meta
        property="og:image"
        content={socialImage}
      />

      <meta
        property="og:image:alt"
        content={page.ogImageAlt || `${page.title} - DevZore`}
      />

      {/* TWITTER */}

      <meta
        name="twitter:card"
        content="summary_large_image"
      />

      <meta
        name="twitter:title"
        content={page.ogTitle || page.title}
      />

      <meta
        name="twitter:description"
        content={page.ogDescription || page.description}
      />

      <meta
        name="twitter:image"
        content={socialImage}
      />

      <meta
        name="twitter:image:alt"
        content={page.ogImageAlt || `${page.title} - DevZore`}
      />
    </Helmet>
  );
}

// ======================================================
// SCROLL TO TOP
// ======================================================

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Links like /#process or /projects/x#outcomes: land on the section
    // once the (lazy) page has rendered.
    if (hash) {
      let attempts = 0;
      let timer = null;

      const scrollToHash = () => {
        const target = document.getElementById(
          decodeURIComponent(hash.slice(1))
        );

        if (target) {
          target.scrollIntoView({ block: "start" });
        } else if (attempts < 20) {
          attempts += 1;
          timer = setTimeout(scrollToHash, 50);
        }
      };

      scrollToHash();

      return () => clearTimeout(timer);
    }

    // "instant" (not "auto"): the global smooth scroll-behavior would
    // otherwise animate every new page up from the old scroll position.
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    return undefined;
  }, [pathname, hash]);

  return null;
}

// Shown while a lazily loaded page chunk downloads. Keeps the page
// height so the footer doesn't jump up between routes.
function RouteLoading() {
  return (
    <div className="min-h-[70vh]" aria-busy="true" aria-live="polite">
      <div className="fixed top-0 left-0 right-0 z-[100] h-0.5 overflow-hidden bg-transparent">
        <div className="h-full w-1/3 bg-[#20C7C7] animate-[route-loading_1s_ease-in-out_infinite]" />
      </div>
      <span className="sr-only">Loading page…</span>
    </div>
  );
}

// ======================================================
// 404 PAGE
// ======================================================

function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-white">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#0796A8]">
        Error 404
      </p>

      <h1 className="mt-3 text-5xl sm:text-7xl font-black text-[#071923]">
        Page Not Found
      </h1>

      <p className="mt-4 max-w-lg text-slate-600">
        The page you're looking
        for doesn't exist or may
        have been moved.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#071923] px-6 py-3 font-bold text-white transition hover:bg-[#0A2430]"
      >
        Back to Home
      </Link>
    </div>
  );
}

// ======================================================
// HOME PAGE - KEEP EXISTING COMPONENTS
// ======================================================

function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedInsights />
      <StatsStrip />
      <ClientStrip />
      <Services />
      <IndustriesWeServe />
      <Projects />
      <WhyUs />
      <TechStack />
      <FAQ />
      <FinalCTA />
    </>
  );
}

// ======================================================
// APP CONTENT
// ======================================================

function AppContent() {
  const { pathname } = useLocation();

  const isAdminRoute =
    pathname.startsWith("/admin");

  return (
    <div className="min-h-screen font-sans flex flex-col bg-white text-[#071923] selection:bg-cyan-100">

      {/* ================================================
          PUBLIC NAVBAR & ANNOUNCEMENT
          ================================================ */}

      {!isAdminRoute && (
        <>
          <AnnouncementBar />
          <Navbar />
        </>
      )}

      {/* ================================================
          ROUTES WITH LAZY LOADING
          ================================================ */}

      <main className="flex-grow">
        <Suspense fallback={<RouteLoading />}>
          <Routes>

            {/* HOME */}

            <Route
              path="/"
              element={<HomePage />}
            />

            {/* ============================================
                SERVICES
                ============================================ */}

            <Route
              path="/allservices"
              element={<AllServices />}
            />

            <Route
              path="/web-development"
              element={<WebDevelopment />}
            />

            <Route
              path="/mobile-apps"
              element={<MobileApp />}
            />

            <Route
              path="/generative-ai-development"
              element={<GenerativeAIDevelopment />}
            />

            <Route
              path="/ecommerce"
              element={<ECommerce />}
            />

            <Route
              path="/mern-stack-development"
              element={<MernStackDevelopment />}
            />

            <Route
              path="/reactdevelopment"
              element={<ReactDevelopment />}
            />

            <Route
              path="/backend-api"
              element={<BackendApi />}
            />

            <Route
              path="/saas-product-development"
              element={<SaaSProductDevelopment />}
            />

            <Route
              path="/ui-ux-design"
              element={<UiUxDesign />}
            />

            <Route
              path="/startup-mvp"
              element={<StartupMVP />}
            />

            <Route
              path="/cloud-deployment"
              element={<CloudDeployment />}
            />

            <Route
              path="/seo-services"
              element={<SeoServices />}
            />

            <Route
              path="/digital-marketing"
              element={<DigitalMarketing />}
            />

            <Route
              path="/maintenance"
              element={<Maintenance />}
            />

            {/* ============================================
                EXPANDED SERVICES & NICHE PLATFORMS
                ============================================ */}

            <Route
              path="/ai-integration-services"
              element={<AiIntegrationServices />}
            />

            <Route
              path="/inventory-management-system"
              element={<InventoryManagementSystem />}
            />

            <Route
              path="/distribution-management-system"
              element={<DistributionManagementSystem />}
            />

            <Route
              path="/installment-management-software"
              element={<InstallmentManagementSoftware />}
            />

            <Route
              path="/tour-booking-system"
              element={<TourBookingSystem />}
            />

            <Route
              path="/food-ordering-system"
              element={<FoodOrderingSystem />}
            />

            <Route
              path="/nextjs-development"
              element={<NextjsDevelopment />}
            />

            <Route
              path="/qatar-software-development"
              element={<QatarSoftwareDevelopment />}
            />

            <Route
              path="/taekwondo-academy-management-system"
              element={<TaekwondoAcademyManagementSystem />}
            />

            <Route
              path="/ai-chatbot-development"
              element={<AiChatbotDevelopment />}
            />

            <Route
              path="/ai-rag-integration"
              element={<AiRagIntegration />}
            />

            <Route
              path="/ai-automation-for-business"
              element={<AiAutomationForBusiness />}
            />

            <Route
              path="/pos-billing-software"
              element={<PosBillingSoftware />}
            />

            <Route
              path="/restaurant-management-system"
              element={<RestaurantManagementSystem />}
            />

            <Route
              path="/fleet-management-system"
              element={<FleetManagementSystem />}
            />

            {/* ============================================
                SOLUTIONS
                ============================================ */}

            <Route
              path="/startup-solutions"
              element={<StartupSolutions />}
            />

            <Route
              path="/business-solutions"
              element={<BusinessSolutions />}
            />

            <Route
              path="/ecommerce-solutions"
              element={<EcommerceSolutions />}
            />

            <Route
              path="/saas-solutions"
              element={<SaaSSolutions />}
            />

            <Route
              path="/management-systems"
              element={<ManagementSystems />}
            />

            <Route
              path="/custom-software-solutions"
              element={<CustomSoftwareSolutions />}
            />

            {/* ============================================
                RESOURCES
                ============================================ */}

            <Route
              path="/guides"
              element={<DevelopmentGuides />}
            />

            <Route
              path="/faqs"
              element={<FAQs />}
            />

            <Route
              path="/resources"
              element={<Resources />}
            />

            <Route
              path="/custom-software-vs-off-the-shelf"
              element={<CustomSoftwareVsOffTheShelf />}
            />

            <Route
              path="/mern-vs-mean-vs-lamp"
              element={<MernVsMeanVsLamp />}
            />

            <Route
              path="/build-vs-buy-saas"
              element={<BuildVsBuySaas />}
            />

            {/* ============================================
                COMPANY
                ============================================ */}

            <Route
              path="/our-process"
              element={<OurProcess />}
            />

            <Route
              path="/technologies"
              element={<Technologies />}
            />

            <Route
              path="/industries"
              element={<Industries />}
            />

            <Route
              path="/industries/manufacturing-retail"
              element={<IndustryManufacturingRetail />}
            />

            <Route
              path="/industries/food-beverage-distribution"
              element={<IndustryFoodBeverageDistribution />}
            />

            <Route
              path="/industries/tourism-hospitality"
              element={<IndustryTourismHospitality />}
            />

            <Route
              path="/industries/finance-installment-sales"
              element={<IndustryFinanceInstallmentSales />}
            />

            <Route
              path="/industries/healthcare-dental"
              element={<IndustryHealthcareDental />}
            />

            <Route
              path="/industries/sports-academies"
              element={<IndustrySportsAcademies />}
            />

            <Route
              path="/careers"
              element={<Careers />}
            />

            <Route
              path="/careers/:slug"
              element={<JobDetail />}
            />

            <Route
              path="/hire-engineers"
              element={<HireEngineers />}
            />

            <Route
              path="/hire-mern-stack-developers"
              element={<HireMernDevelopers />}
            />

            <Route
              path="/hire-react-developers"
              element={<HireReactDevelopers />}
            />

            <Route
              path="/hire-nextjs-developers"
              element={<HireNextjsDevelopers />}
            />

            <Route
              path="/hire-nodejs-developers"
              element={<HireNodejsDevelopers />}
            />

            <Route
              path="/hire-ai-developers"
              element={<HireAiDevelopers />}
            />

            <Route
              path="/hire-saas-developers"
              element={<HireSaasDevelopers />}
            />

            <Route
              path="/hire-mobile-app-developers"
              element={<HireMobileAppDevelopers />}
            />

            {/* ============================================
                PUBLIC
                ============================================ */}

            <Route
              path="/about"
              element={<About />}
            />

            <Route
              path="/contact"
              element={<Contact />}
            />

            <Route
              path="/thank-you"
              element={<ThankYou />}
            />

            {/* ============================================
                PROJECTS & CASE STUDIES (WORKSTREAM F3)
                ============================================ */}

            <Route
              path="/projects"
              element={<ProjectsPage />}
            />

            <Route
              path="/projects/:slug"
              element={<ProjectDetail />}
            />

            {/* ============================================
                BLOG
                ============================================ */}

            <Route
              path="/blog"
              element={<BlogPost />}
            />

            <Route
              path="/blog/:slug"
              element={<BlogDetails />}
            />

            {/* ============================================
                PERMANENT 301 REDIRECTS (WORKSTREAM A6)
                ============================================ */}

            <Route
              path="/webdevelopment"
              element={
                <Navigate
                  to="/web-development"
                  replace
                />
              }
            />

            <Route
              path="/blog/how-much-does-a-website-cost-in-2026-complete-website-development-pricing-guide-1790762380934"
              element={
                <Navigate
                  to="/blog/how-much-does-a-website-cost-in-2026"
                  replace
                />
              }
            />

            <Route
              path="/blog/how-a-professional-website-can-help-your-business-get-more-customers-1789029617095"
              element={
                <Navigate
                  to="/blog/how-a-professional-website-helps-your-business-get-more-customers"
                  replace
                />
              }
            />

            <Route
              path="/blog/why-your-business-needs-a-professional-website-in-2026-1790435181732"
              element={
                <Navigate
                  to="/blog/why-your-business-needs-a-professional-website-in-2026"
                  replace
                />
              }
            />

            <Route
              path="/blog/why-every-business-needs-a-professional-website-in-2026-1790507048277"
              element={
                <Navigate
                  to="/blog/why-your-business-needs-a-professional-website-in-2026"
                  replace
                />
              }
            />

            <Route
              path="/blog/how-to-plan-saas-mvp-complete-guide"
              element={
                <Navigate
                  to="/blog/how-to-plan-saas-mvp-development"
                  replace
                />
              }
            />

            {/* ============================================
                LEGAL
                ============================================ */}

            <Route
              path="/privacy-policy"
              element={<PrivacyPolicy />}
            />

            <Route
              path="/terms-and-conditions"
              element={<Terms />}
            />

            {/* ============================================
                ADMIN LOGIN
                ============================================ */}

            <Route
              path="/admin/login"
              element={<AdminLogin />}
            />

            {/* ============================================
                ADMIN AREA
                ============================================ */}

            <Route
              path="/admin"
              element={<AdminLayout />}
            >
              <Route
                index
                element={
                  <Navigate
                    to="dashboard"
                    replace
                  />
                }
              />

              <Route
                path="dashboard"
                element={<AdminDashboard />}
              />

              <Route
                path="posts"
                element={<AdminPosts />}
              />

              <Route
                path="posts/new"
                element={<AdminPostEditor />}
              />

              <Route
                path="posts/edit/:id"
                element={<AdminPostEditor />}
              />

              <Route
                path="categories"
                element={<AdminCategories />}
              />

              <Route
                path="comments"
                element={<AdminComments />}
              />

              <Route
                path="media"
                element={<AdminMedia />}
              />

              <Route
                path="seo"
                element={<AdminSEO />}
              />

              <Route
                path="analytics"
                element={<AdminAnalytics />}
              />
            </Route>

            {/* ============================================
                404 - ALWAYS LAST
                ============================================ */}

            <Route
              path="*"
              element={<NotFound />}
            />

          </Routes>
        </Suspense>
      </main>

      {/* ================================================
          PUBLIC FOOTER
          ================================================ */}

      {!isAdminRoute && (
        <Footer />
      )}

      {/* ================================================
          FLOATING WHATSAPP CTA (MOBILE & DESKTOP)
          ================================================ */}

      {!isAdminRoute && (
        <FloatingWhatsApp />
      )}

      {/* Scroll-to-top button — stacks above WhatsApp with 12px gap */}
      {!isAdminRoute && (
        <ScrollToTopButton />
      )}
    </div>
  );
}

// ======================================================
// ROOT APP
// ======================================================

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppContent />
    </BrowserRouter>
  );
}

// ======================================================
// EXPORT
// ======================================================

export default App;
