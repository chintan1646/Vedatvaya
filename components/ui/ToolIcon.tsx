import {
  siClaude,
  siDocker,
  siFastapi,
  siFlutter,
  siGoogleads,
  siKotlin,
  siKubernetes,
  siLangchain,
  siLanggraph,
  siMeta,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siSwift,
  siTerraform,
  type SimpleIcon,
} from "simple-icons";

/**
 * Monochrome tool marks (simple-icons, CC0 paths; trademarks belong to
 * their owners). Tools simple-icons no longer carries get a monogram.
 */
const ICONS: Record<string, SimpleIcon> = {
  Claude: siClaude,
  LangChain: siLangchain,
  LangGraph: siLanggraph,
  Python: siPython,
  FastAPI: siFastapi,
  "Node.js": siNodedotjs,
  "Next.js": siNextdotjs,
  React: siReact,
  "React Native": siReact,
  Flutter: siFlutter,
  Kotlin: siKotlin,
  Swift: siSwift,
  PostgreSQL: siPostgresql,
  MongoDB: siMongodb,
  Docker: siDocker,
  Kubernetes: siKubernetes,
  Terraform: siTerraform,
  "Google Ads": siGoogleads,
  "Meta Ads": siMeta,
};

const MONOGRAMS: Record<string, string> = { OpenAI: "AI", AWS: "AWS", Azure: "Az" };

export function ToolIcon({ name, className }: { name: string; className?: string }) {
  const icon = ICONS[name];
  if (icon) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
        <path d={icon.path} />
      </svg>
    );
  }
  if (name === "SEO") {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5 21 21M7.5 12l2-2.5 2 1.5 2.5-3.5" />
      </svg>
    );
  }
  const mono = MONOGRAMS[name] ?? name.slice(0, 2);
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <text
        x="12"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontFamily="var(--font-label), sans-serif"
        fontSize={mono.length > 2 ? 6.4 : 8}
        fontWeight="600"
        letterSpacing="0.4"
      >
        {mono}
      </text>
    </svg>
  );
}
