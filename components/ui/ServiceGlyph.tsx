import type { ServiceIconKey } from "@/content/services";

/**
 * Static gold line icons for the services: used when 3D is off (reduced
 * motion / no WebGL) and in the service drawer.
 */
const paths: Record<ServiceIconKey, React.ReactNode> = {
  agents: (
    <>
      <circle cx="24" cy="24" r="4.5" />
      <ellipse cx="24" cy="24" rx="17" ry="7" />
      <ellipse cx="24" cy="24" rx="17" ry="7" transform="rotate(60 24 24)" />
      <ellipse cx="24" cy="24" rx="17" ry="7" transform="rotate(-60 24 24)" />
      <circle cx="41" cy="24" r="1.8" fill="currentColor" />
      <circle cx="15.5" cy="38.7" r="1.8" fill="currentColor" />
      <circle cx="15.5" cy="9.3" r="1.8" fill="currentColor" />
    </>
  ),
  web: (
    <>
      <rect x="12" y="8" width="28" height="19" rx="2" opacity="0.45" />
      <rect x="6" y="16" width="30" height="21" rx="2" />
      <path d="M6 22h30M11 28h14M11 32h18" />
      <circle cx="9.5" cy="19" r="0.6" fill="currentColor" />
      <circle cx="12.5" cy="19" r="0.6" fill="currentColor" />
    </>
  ),
  app: (
    <>
      <rect x="15" y="5" width="18" height="38" rx="3.5" />
      <rect x="17.5" y="8" width="13" height="32" rx="1.5" opacity="0.45" />
      <path d="M21 10.5h6M20 30h8" />
      <rect x="19.5" y="18" width="9" height="8" rx="1" />
    </>
  ),
  backend: (
    <>
      <rect x="9" y="8" width="30" height="8" rx="1.5" opacity="0.6" />
      <rect x="9" y="20" width="30" height="8" rx="1.5" />
      <rect x="9" y="32" width="30" height="8" rx="1.5" opacity="0.6" />
      <circle cx="14" cy="12" r="1" fill="currentColor" />
      <circle cx="14" cy="24" r="1" fill="currentColor" />
      <circle cx="14" cy="36" r="1" fill="currentColor" />
    </>
  ),
  cloud: (
    <>
      <path d="M14 32h21a7 7 0 0 0 0-14 10 10 0 0 0-19-2 8 8 0 0 0-2 16Z" />
      <ellipse cx="24" cy="26" rx="20" ry="6" opacity="0.45" transform="rotate(-12 24 26)" />
      <circle cx="43.5" cy="22" r="1.6" fill="currentColor" />
    </>
  ),
  marketing: (
    <>
      <path d="M8 40h32" opacity="0.45" />
      <rect x="10" y="31" width="5" height="9" />
      <rect x="19" y="25" width="5" height="15" />
      <rect x="28" y="18" width="5" height="22" />
      <path d="M10 26l9-6 9 3 10-11" />
      <path d="M33 12h5v5" />
    </>
  ),
};

export function ServiceGlyph({ icon, className }: { icon: ServiceIconKey; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {paths[icon]}
    </svg>
  );
}
