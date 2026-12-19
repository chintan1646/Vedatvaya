type Network = "linkedin" | "instagram" | "github" | "x";

const paths: Record<Network, React.ReactNode> = {
  linkedin: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.83v1.5h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13v5.43h-4v-4.82c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.9h-4v-11Z" />
  ),
  instagram: (
    <path d="M12 2.8c3 0 3.36.01 4.54.07 3.05.14 4.47 1.58 4.61 4.61.05 1.18.06 1.54.06 4.53s-.01 3.36-.06 4.54c-.14 3.02-1.56 4.47-4.61 4.6-1.18.06-1.54.07-4.54.07s-3.36-.01-4.53-.07c-3.06-.13-4.47-1.58-4.61-4.6C2.8 15.36 2.8 15 2.8 12s.01-3.35.06-4.53C3 4.44 4.43 3 7.47 2.87 8.65 2.81 9 2.8 12 2.8Zm0 4.5a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.75a3.05 3.05 0 1 1 0-6.1 3.05 3.05 0 0 1 0 6.1Zm4.9-8.98a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z" />
  ),
  github: (
    <path d="M12 2.25a9.75 9.75 0 0 0-3.08 19c.49.09.66-.21.66-.47v-1.65c-2.71.59-3.29-1.31-3.29-1.31-.44-1.13-1.08-1.43-1.08-1.43-.89-.61.07-.6.07-.6.98.07 1.5 1.01 1.5 1.01.87 1.5 2.29 1.06 2.85.81.09-.63.34-1.06.62-1.31-2.17-.25-4.44-1.08-4.44-4.82 0-1.07.38-1.94 1-2.62-.1-.25-.43-1.24.1-2.58 0 0 .82-.26 2.68 1a9.3 9.3 0 0 1 4.88 0c1.86-1.26 2.68-1 2.68-1 .53 1.34.2 2.33.1 2.58.62.68 1 1.55 1 2.62 0 3.75-2.28 4.57-4.45 4.81.35.3.66.9.66 1.81v2.68c0 .26.17.57.67.47A9.75 9.75 0 0 0 12 2.25Z" />
  ),
  x: (
    <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
  ),
};

const labels: Record<Network, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  github: "GitHub",
  x: "X (Twitter)",
};

export function SocialIcon({ network, href }: { network: Network; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={labels[network]}
      data-cursor="link"
      className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/25 text-slate-400 transition-colors duration-500 hover:border-gold-500 hover:text-gold-300"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        {paths[network]}
      </svg>
    </a>
  );
}

export type { Network };
