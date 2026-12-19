import { mandalaShapes } from "@/lib/mandala";

/**
 * Static gold line-art of the hero mandala. Used when 3D is off
 * (reduced motion, no WebGL) and as faint decoration elsewhere.
 */
export function MandalaSVG({
  className,
  strokeWidth = 0.004,
  opacity = 0.7,
}: {
  className?: string;
  strokeWidth?: number;
  opacity?: number;
}) {
  const shapes = mandalaShapes();
  const f = (n: number) => n.toFixed(4);
  return (
    <svg viewBox="-1.32 -1.32 2.64 2.64" className={className} aria-hidden>
      {/* y is flipped: the geometry is y-up, SVG is y-down. */}
      <g
        transform="scale(1,-1)"
        fill="none"
        stroke="var(--gold-500)"
        strokeOpacity={opacity}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      >
        {shapes.map((s, i) => {
          if (s.kind === "circle") return <circle key={i} r={s.r} />;
          if (s.kind === "quad")
            return (
              <path
                key={i}
                d={`M${f(s.p0[0])} ${f(s.p0[1])} Q${f(s.p1[0])} ${f(s.p1[1])} ${f(s.p2[0])} ${f(s.p2[1])}`}
              />
            );
          const pts = s.pts.map((p) => `${f(p[0])},${f(p[1])}`).join(" ");
          return s.closed ? <polygon key={i} points={pts} /> : <polyline key={i} points={pts} />;
        })}
        <circle
          r={0.025}
          fill="var(--gold-300)"
          fillOpacity={Math.min(1, opacity * 1.6)}
          stroke="none"
        />
      </g>
    </svg>
  );
}
