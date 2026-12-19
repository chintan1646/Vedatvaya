/**
 * Global site settings. Everything marked TODO is a placeholder —
 * replace before launch. Components read from here, never hard-code.
 */

export const site = {
  name: "Vedatvaya Technologies",
  shortName: "Vedatvaya",
  devanagari: "वेदत्वय",
  tagline: { lead: "Ancient Wisdom.", accent: "Future Intelligence." },
  description:
    "Vedatvaya Technologies is a focused technology studio building AI agents, web and mobile apps, backends, cloud platforms and digital growth.",
  // TODO: set the production domain once it is registered.
  url: "https://vedatvaya.com",
  locale: "en_IN",

  contact: {
    // TODO: real inbox.
    email: "hello@vedatvaya.com",
    // TODO: real WhatsApp number in international format, digits only.
    whatsapp: "910000000000",
    // TODO: real Calendly (or Cal.com) link.
    calendly: "https://calendly.com/vedatvaya/intro",
    location: "India",
  },

  // TODO: real profile URLs. Set a value to "" to hide that icon.
  socials: {
    linkedin: "https://www.linkedin.com/company/vedatvaya",
    instagram: "https://www.instagram.com/vedatvaya",
    github: "https://github.com/vedatvaya",
    x: "https://x.com/vedatvaya",
  },

  features: {
    // Keep false until /content/testimonials.ts has real, approved quotes.
    showTestimonials: false,
  },
} as const;

export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
  { label: "Services", href: "/#services" },
  { label: "Work", href: "/#work" },
  { label: "Process", href: "/#process" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export const primaryCta: NavLink = { label: "Start a Project", href: "/#contact" };

export const footerLinks: { title: string; links: NavLink[] }[] = [
  {
    title: "Studio",
    links: [
      { label: "Services", href: "/#services" },
      { label: "Process", href: "/#process" },
      { label: "About", href: "/#about" },
      { label: "Contact", href: "/#contact" },
    ],
  },
  {
    title: "Work",
    links: [
      { label: "Featured", href: "/#work" },
      { label: "All Projects", href: "/work" },
    ],
  },
];
