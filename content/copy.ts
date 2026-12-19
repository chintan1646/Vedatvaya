/**
 * Page copy. Edit text here — components only render it.
 * In `manifesto.words`, wrap a word in *asterisks* to make it gold italic.
 */

export const hero = {
  eyebrow: "Technology Studio · India",
  titleLead: "Ancient Wisdom.",
  titleAccent: "Future Intelligence.",
  subhead: "AI agents, apps, cloud and growth — crafted by one focused studio.",
  primaryCta: { label: "Start a Project", href: "/#contact" },
  secondaryCta: { label: "See Our Work", href: "/#work" },
  ghostWord: "VEDATVAYA",
  /** Shown while the hero is pinned and the mandala morphs into the network. */
  morphCaptions: [
    { kicker: "I · Yantra", lead: "Sacred geometry —", accent: "the oldest model of order." },
    { kicker: "II · Neural Net", lead: "Intelligence —", accent: "its newest form." },
  ],
  sceneDescription:
    "Animated illustration: a gold mandala of sacred geometry that transforms into a glowing neural network as you scroll.",
};

export const preloader = {
  word: "VEDATVAYA",
  skip: "Skip",
  loading: "Loading Vedatvaya",
};

export const manifesto = {
  label: "Manifesto",
  /** Faint Devanagari texture behind the paragraph: "tattva" (essence). */
  watermark: "तत्त्व",
  text: "We blend *timeless* principles of *clarity* and *craft* with modern *intelligence* — building AI agents, products and platforms that *think*, *scale* and *perform*.",
};

export const sections = {
  services: {
    label: "Services",
    title: "What we",
    accent: "craft",
    intro:
      "Six disciplines, one focused studio. Pick a card to see what we deliver and the tools we use.",
    cardCta: "Explore",
    drawerDeliverables: "What you get",
    drawerTech: "Built with",
    drawerCta: "Discuss this",
  },
  work: {
    label: "Featured Work",
    title: "Selected",
    accent: "work",
    hint: "Scroll or drag to turn",
    keyboardHint: "Use the left and right arrow keys to turn the ring.",
  },
  projects: {
    label: "All Projects",
    title: "Beyond the Code",
    filterLabel: "Filter projects by category",
    all: "All",
    viewCase: "View Case Study",
    viewAll: "View All Projects",
    empty: "No projects in this category yet.",
  },
  process: { label: "Process", title: "How we", accent: "work" },
  toolkit: { label: "Toolkit", title: "Tools of the", accent: "craft" },
  why: { label: "Why Vedatvaya", title: "Built on", accent: "principle" },
  contact: {
    label: "Contact",
    titleLead: "Great Ideas Deserve",
    titleAccent: "Intelligent Execution.",
  },
};

export const processSteps = [
  {
    n: "01",
    title: "Discover",
    sanskrit: "जिज्ञासा",
    body: "We start with your goals, users and constraints — and agree on what success looks like before a line of code is written.",
  },
  {
    n: "02",
    title: "Design",
    sanskrit: "रचना",
    body: "Flows, interfaces and architecture take shape together, validated with clickable prototypes and technical spikes.",
  },
  {
    n: "03",
    title: "Build",
    sanskrit: "निर्माण",
    body: "Short, visible iterations. You see working software every week, with tests and reviews built into the rhythm.",
  },
  {
    n: "04",
    title: "Scale",
    sanskrit: "विस्तार",
    body: "Launch, measure and improve — monitoring, performance tuning and growth experiments after go-live.",
  },
];

export const toolkit = {
  rowA: [
    "OpenAI",
    "Claude",
    "LangChain",
    "LangGraph",
    "Python",
    "FastAPI",
    "Node.js",
    "Next.js",
    "React",
    "React Native",
    "Flutter",
    "Kotlin",
  ],
  rowB: [
    "Swift",
    "PostgreSQL",
    "MongoDB",
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "Terraform",
    "Google Ads",
    "Meta Ads",
    "SEO",
  ],
};

export const whyUs = [
  {
    title: "Transparent pricing",
    body: "Clear estimates and milestones up front. No surprise invoices, no padded hours.",
    icon: "scale",
  },
  {
    title: "AI-first engineering",
    body: "We use modern AI tooling to move faster — and know where it should not be trusted.",
    icon: "spark",
  },
  {
    title: "Direct access to engineers",
    body: "You talk to the people building your product, not a chain of account managers.",
    icon: "link",
  },
  {
    title: "Post-launch support",
    body: "We stay on after go-live for fixes, monitoring and the next round of improvements.",
    icon: "shield",
  },
] as const;

export const contactForm = {
  services: [
    "AI Agents",
    "Web",
    "Mobile App",
    "Backend",
    "Cloud",
    "Digital Marketing",
    "Not sure yet",
  ],
  // TODO: confirm currency and ranges.
  budgets: ["< ₹1L", "₹1L – 3L", "₹3L – 8L", "₹8L +", "Let's discuss"],
  successTitle: "Message received.",
  success: "Thank you — your message is on its way. We reply within one working day.",
  successAgain: "Send another message",
  intro:
    "Tell us what you are building. A short note is enough — we will reply with questions, not a sales pitch.",
  labels: {
    name: "Your name",
    email: "Email",
    company: "Company",
    optional: "optional",
    services: "What do you need?",
    budget: "Budget range",
    message: "Tell us about the project",
  },
  placeholders: {
    name: "Full name",
    email: "you@company.com",
    company: "Company or project",
    message: "Goals, timeline, anything we should know…",
  },
  errors: {
    name: "Please tell us your name.",
    email: "Please enter a valid email address.",
    services: "Pick at least one.",
    message: "A few more words, please (20 characters or more).",
    tooLong: "That is a little too long.",
  },
  submit: "Send message",
  sending: "Sending…",
  failed:
    "Something went wrong and the message was not sent. Please try again, or email us directly.",
  rateLimited: "Too many messages in a short time. Please wait a minute and try again.",
  channelsTitle: "Prefer to talk?",
  channels: {
    whatsapp: "WhatsApp",
    email: "Email",
    call: "Book a call",
  },
};

/** Labels inside the custom cursor (desktop, fine pointer only). */
export const cursorLabels: Record<string, string> = {
  view: "View",
  drag: "Drag",
};

/** Screen-reader text while the route curtain covers the page. */
export const pageTransition = { loading: "Loading page" };

export const footer = {
  blurb: "A focused technology studio crafting AI agents, products and platforms.",
  crafted: "Crafted in India",
};

/** Labels on /work and /work/[slug]. */
export const projectPage = {
  workIntro:
    "Every project here started with a conversation. Filter by discipline, or open one for the full story.",
  back: "All work",
  meta: { category: "Category", client: "Client", year: "Year", role: "Role" },
  tech: "Tech stack",
  challenge: "Challenge",
  solution: "Solution",
  results: "Results",
  gallery: "Gallery",
  caseStudy: "Open case study (PDF)",
  live: "Visit live site",
  next: "Next project",
  placeholderNotice:
    "Sample project — placeholder content shown until real case studies are added.",
};
