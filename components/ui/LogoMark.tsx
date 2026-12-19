import { LOGO_STROKES, LOGO_STROKE_WIDTH, diamondPath, strokePath } from "@/lib/logo";

type Props = {
  className?: string;
  /** Accessible name. Omit for decorative use (aria-hidden). */
  title?: string;
  /** Gradient id must be unique per page when several marks render. */
  id?: string;
};

/**
 * The "V" mark as inline SVG. Every stroke uses pathLength=1 so GSAP can
 * draw it with strokeDashoffset 1 → 0. Hooks for animation:
 *   [data-logo-stroke]  – the three strokes
 *   [data-logo-diamond] – the diamond
 */
export function LogoMark({ className, title, id = "veda-logo" }: Props) {
  const grad = `${id}-gold`;
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="90" y2="90">
          <stop offset="0" stopColor="#E9CF8F" />
          <stop offset="0.55" stopColor="#D4B06A" />
          <stop offset="1" stopColor="#A8853F" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke={`url(#${grad})`}
        strokeWidth={LOGO_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {LOGO_STROKES.map((s, i) => (
          <path key={i} d={strokePath(s)} pathLength={1} data-logo-stroke="" />
        ))}
      </g>
      <path d={diamondPath()} fill={`url(#${grad})`} data-logo-diamond="" />
    </svg>
  );
}

/** Mark + "VEDATVAYA / TECHNOLOGIES" lockup used in the nav and footer. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <LogoMark className="h-9 w-9 shrink-0" id={compact ? "logo-compact" : "logo-full"} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.15rem] font-medium tracking-[0.22em] text-ivory-100">
          VEDATVAYA
        </span>
        {!compact && (
          <span className="label mt-1 text-[0.5rem] tracking-[0.42em] text-gold-500">
            Technologies
          </span>
        )}
      </span>
    </span>
  );
}
