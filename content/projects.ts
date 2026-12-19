/**
 * Project showcase data.
 *
 * ⚠️ PLACEHOLDERS: every project below is a clearly-marked sample so the
 * layouts work. Replace them with real case studies — add an object, drop
 * images into /public/projects, and the grid, carousel and /work/[slug]
 * pages update automatically. Do not ship invented clients or metrics.
 */

export type ProjectCategory =
  "ai-agents" | "web" | "mobile" | "backend" | "cloud" | "digital-marketing";

export interface Project {
  slug: string;
  title: string;
  client?: string;
  industry?: string;
  category: ProjectCategory;
  year: number;
  featured: boolean; // shows in the 3D cylinder carousel
  thumbnail: string; // 16:9 image for grid
  portrait?: string; // 9:14 image for carousel (fallback: thumbnail cropped)
  summary: string; // one line for cards
  role?: string;
  challenge?: string;
  solution?: string;
  results?: { label: string; value: string }[];
  tech: string[];
  gallery?: string[];
  caseStudyPdf?: string;
  liveUrl?: string;
  placeholder?: boolean;
}

export const categoryLabels: Record<ProjectCategory, string> = {
  "ai-agents": "AI Agents",
  web: "Web",
  mobile: "Mobile Apps",
  backend: "Backend",
  cloud: "Cloud",
  "digital-marketing": "Digital Marketing",
};

const img = (slug: string) => ({
  thumbnail: `/projects/${slug}-16x9.webp`,
  portrait: `/projects/${slug}-9x14.webp`,
  gallery: [`/projects/${slug}-16x9.webp`, `/projects/${slug}-9x14.webp`],
});

export const projects: Project[] = [
  {
    slug: "sample-ai-support-agent",
    title: "Support Copilot (Sample)",
    client: "Placeholder client",
    industry: "E-commerce",
    category: "ai-agents",
    year: 2026,
    featured: true,
    ...img("sample-ai-support-agent"),
    summary: "PLACEHOLDER — an AI agent that drafts and resolves support tickets.",
    role: "Agent design, integrations, evaluation",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["Claude", "LangGraph", "Python", "FastAPI"],
    placeholder: true,
  },
  {
    slug: "sample-studio-website",
    title: "Brand Website (Sample)",
    client: "Placeholder client",
    industry: "Hospitality",
    category: "web",
    year: 2026,
    featured: true,
    ...img("sample-studio-website"),
    summary: "PLACEHOLDER — an immersive marketing site with 3D motion.",
    role: "Design, front-end build, SEO",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["Next.js", "Three.js", "GSAP", "Tailwind CSS"],
    placeholder: true,
  },
  {
    slug: "sample-fitness-app",
    title: "Habit Tracker App (Sample)",
    client: "Placeholder client",
    industry: "Health & Fitness",
    category: "mobile",
    year: 2026,
    featured: true,
    ...img("sample-fitness-app"),
    summary: "PLACEHOLDER — a cross-platform app for daily routines.",
    role: "Product, mobile build, store release",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["React Native", "Expo", "Node.js"],
    placeholder: true,
  },
  {
    slug: "sample-booking-api",
    title: "Booking Platform API (Sample)",
    client: "Placeholder client",
    industry: "Travel",
    category: "backend",
    year: 2025,
    featured: true,
    ...img("sample-booking-api"),
    summary: "PLACEHOLDER — a scalable REST API with payments and queues.",
    role: "API design, data modelling, testing",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["Node.js", "PostgreSQL", "Redis", "Docker"],
    placeholder: true,
  },
  {
    slug: "sample-cloud-migration",
    title: "Cloud Migration (Sample)",
    client: "Placeholder client",
    industry: "Fintech",
    category: "cloud",
    year: 2025,
    featured: true,
    ...img("sample-cloud-migration"),
    summary: "PLACEHOLDER — moving a monolith to managed AWS services.",
    role: "Architecture, IaC, CI/CD",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["AWS", "Terraform", "Kubernetes", "GitHub Actions"],
    placeholder: true,
  },
  {
    slug: "sample-knowledge-assistant",
    title: "Knowledge Assistant (Sample)",
    client: "Placeholder client",
    industry: "Legal services",
    category: "ai-agents",
    year: 2026,
    featured: true,
    ...img("sample-knowledge-assistant"),
    summary: "PLACEHOLDER — a retrieval agent that answers from internal documents.",
    role: "Retrieval design, evaluation, deployment",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["OpenAI", "LangChain", "PostgreSQL", "FastAPI"],
    placeholder: true,
  },
  {
    slug: "sample-saas-dashboard",
    title: "Analytics Dashboard (Sample)",
    client: "Placeholder client",
    industry: "SaaS",
    category: "web",
    year: 2025,
    featured: true,
    ...img("sample-saas-dashboard"),
    summary: "PLACEHOLDER — a data-heavy dashboard that stays fast.",
    role: "UX, front-end build, charts",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["Next.js", "TypeScript", "Node.js", "PostgreSQL"],
    placeholder: true,
  },
  {
    slug: "sample-growth-campaign",
    title: "Launch Campaign (Sample)",
    client: "Placeholder client",
    industry: "D2C Retail",
    category: "digital-marketing",
    year: 2025,
    featured: true,
    ...img("sample-growth-campaign"),
    summary: "PLACEHOLDER — search and social campaigns for a product launch.",
    role: "Strategy, ads, analytics",
    challenge: "PLACEHOLDER — describe the client's problem here.",
    solution: "PLACEHOLDER — describe what was built and why.",
    tech: ["Google Ads", "Meta Ads", "GA4", "SEO"],
    placeholder: true,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
