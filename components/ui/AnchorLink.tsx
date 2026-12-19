"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { scrollToTarget } from "@/lib/lenis";
import { navigateWithCurtain } from "@/lib/pageTransition";

type Props = ComponentProps<typeof Link> & { href: string };

/**
 * next/link for every internal link:
 * - a section on the current page ("/#services" while on "/") smooth-scrolls via Lenis;
 * - another route plays the navy curtain (<PageCurtain>) before navigating.
 */
export function AnchorLink({ href, onClick, ...rest }: Props) {
  const pathname = usePathname();

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const [path, hash] = href.split("#");
    if (rest.target === "_blank") return;
    const route = path.split("?")[0] || pathname;
    if (hash && route === pathname) {
      e.preventDefault();
      scrollToTarget(`#${hash}`);
      history.replaceState(null, "", `#${hash}`);
      return;
    }
    if (route !== pathname && href.startsWith("/") && navigateWithCurtain(href)) {
      e.preventDefault();
    }
  };

  return <Link href={href} onClick={handle} {...rest} />;
}
