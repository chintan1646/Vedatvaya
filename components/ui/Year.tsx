"use client";

/** Current year, evaluated in the browser so static pages never go stale. */
export function Year() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}
