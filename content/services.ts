/**
 * Services. Copy is a first draft — TODO: review wording before launch.
 * `icon` selects the live 3D icon in components/three/ServiceIcons.
 * `gradient` is the card's bottom band: gold → a hue harmonised with navy.
 */

export type ServiceIconKey = "agents" | "web" | "app" | "backend" | "cloud" | "marketing";

export interface Service {
  slug: string;
  title: string;
  short: string;
  description: string;
  deliverables: string[];
  tech: string[];
  icon: ServiceIconKey;
  gradient: [string, string];
}

export const services: Service[] = [
  {
    slug: "ai-agents",
    title: "AI Agent Development",
    short: "Agents that reason, use tools and get work done.",
    description:
      "Custom AI agents and assistants wired into your data and tools — from support copilots to multi-step workflow automation, with evaluation and guardrails built in.",
    deliverables: [
      "Use-case discovery and agent design",
      "Tool / API integrations and retrieval (RAG)",
      "Evaluation suite and guardrails",
      "Deployment, monitoring and cost controls",
    ],
    tech: ["Claude", "OpenAI", "LangChain", "LangGraph", "Python", "FastAPI"],
    icon: "agents",
    gradient: ["#D4B06A", "#7B5CC9"],
  },
  {
    slug: "web",
    title: "Web Development",
    short: "Fast, beautiful, search-ready websites and web apps.",
    description:
      "Marketing sites, dashboards and SaaS front-ends built for speed, accessibility and search — with motion and 3D where it earns its place.",
    deliverables: [
      "UX flows and interface design",
      "Next.js / React build",
      "CMS integration",
      "Performance, accessibility and SEO",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js"],
    icon: "web",
    gradient: ["#D4B06A", "#3E7BD6"],
  },
  {
    slug: "app",
    title: "App Development",
    short: "Android & iOS apps people keep on their home screen.",
    description:
      "Cross-platform and native mobile apps — from first prototype to store release — with offline support, push notifications and analytics.",
    deliverables: [
      "Product scoping and prototypes",
      "Android and iOS builds",
      "App Store / Play Store release",
      "Crash reporting and analytics",
    ],
    tech: ["React Native", "Flutter", "Kotlin", "Swift"],
    icon: "app",
    gradient: ["#D4B06A", "#2FA39A"],
  },
  {
    slug: "backend",
    title: "Backend Development",
    short: "APIs and data layers that stay calm under load.",
    description:
      "Secure, well-documented APIs, background jobs and data models designed to scale — with tests, observability and clean handover.",
    deliverables: [
      "API design and documentation",
      "Database modelling",
      "Auth, queues and background jobs",
      "Testing and observability",
    ],
    tech: ["Node.js", "Python", "FastAPI", "PostgreSQL", "MongoDB"],
    icon: "backend",
    gradient: ["#D4B06A", "#C45A4A"],
  },
  {
    slug: "cloud",
    title: "Cloud Services",
    short: "AWS & Azure infrastructure, automated end to end.",
    description:
      "Cloud architecture, migration and DevOps on AWS and Azure — infrastructure as code, CI/CD pipelines and sensible cost management.",
    deliverables: [
      "Architecture and migration plan",
      "Infrastructure as code",
      "CI/CD pipelines",
      "Monitoring and cost optimisation",
    ],
    tech: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform"],
    icon: "cloud",
    gradient: ["#D4B06A", "#4C9BD4"],
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    short: "Measured growth across search, social and ads.",
    description:
      "Performance marketing grounded in data — SEO, paid campaigns and analytics set up so every rupee spent can be traced to an outcome.",
    deliverables: [
      "SEO audit and roadmap",
      "Google and Meta ad campaigns",
      "Analytics and conversion tracking",
      "Monthly reporting",
    ],
    tech: ["SEO", "Google Ads", "Meta Ads", "GA4"],
    icon: "marketing",
    gradient: ["#D4B06A", "#C9568E"],
  },
];
