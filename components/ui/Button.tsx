import type { ButtonHTMLAttributes, ReactNode } from "react";
import { AnchorLink } from "./AnchorLink";
import { MagneticButton } from "./MagneticButton";

type Variant = "gold" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-3 rounded-full font-label uppercase tracking-[0.22em] transition-[background-color,color,border-color,box-shadow] duration-500 ease-veda focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  gold: "bg-gold-500 text-navy-950 hover:bg-gold-300 hover:shadow-[0_0_40px_-8px_var(--gold-500)]",
  outline:
    "border border-gold-500/60 text-ivory-100 hover:border-gold-300 hover:text-gold-300 hover:shadow-[0_0_30px_-12px_var(--gold-500)]",
  ghost: "text-ivory-100 hover:text-gold-300",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-5 text-[0.62rem]",
  md: "h-12 px-7 text-[0.68rem]",
  lg: "h-14 px-9 text-[0.72rem]",
};

type Common = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  magnetic?: boolean;
  className?: string;
};

type AsLink = Common & { href: string; external?: boolean };
type AsButton = Common & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;

function Arrow() {
  return (
    <span
      aria-hidden
      className="inline-block transition-transform duration-500 ease-veda group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    >
      ↗
    </span>
  );
}

export function Button(props: AsLink | AsButton) {
  const {
    children,
    variant = "gold",
    size = "md",
    arrow = false,
    magnetic = true,
    className,
  } = props;
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className ?? ""}`;
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );

  let el: ReactNode;
  if (props.href !== undefined) {
    const { href, external } = props as AsLink;
    el = external ? (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" data-cursor="link">
        {inner}
      </a>
    ) : (
      <AnchorLink href={href} className={cls} data-cursor="link">
        {inner}
      </AnchorLink>
    );
  } else {
    const rest: Record<string, unknown> = { ...props };
    for (const k of ["children", "variant", "size", "arrow", "magnetic", "className", "href"]) {
      delete rest[k];
    }
    el = (
      <button
        className={cls}
        data-cursor="link"
        {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {inner}
      </button>
    );
  }

  return magnetic ? <MagneticButton>{el}</MagneticButton> : el;
}
