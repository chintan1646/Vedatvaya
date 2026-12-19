"use client";

/**
 * Route curtain hand-off. <PageCurtain> registers how to cover the page;
 * <AnchorLink> asks it to run before a client navigation to another route.
 * Nothing is registered with reduced motion, so links then navigate plainly.
 */

type Cover = (href: string) => void;

let cover: Cover | null = null;

export function registerCurtain(fn: Cover | null) {
  cover = fn;
}

/** Returns true when the curtain took over the navigation. */
export function navigateWithCurtain(href: string): boolean {
  if (!cover) return false;
  cover(href);
  return true;
}
