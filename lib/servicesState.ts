"use client";

import { useSyncExternalStore } from "react";

/** Which service card the pointer is over; the 3D icons read it every frame. */
export const servicesUi = { hovered: null as string | null };

/*
 * Contact intent: "Discuss this" in a service drawer records the service
 * here so the contact form (step e) can pre-select it.
 */
let intent: string | null = null;
const subscribers = new Set<() => void>();

export function setContactIntent(service: string | null) {
  intent = service;
  subscribers.forEach((fn) => fn());
}

export function useContactIntent() {
  return useSyncExternalStore(
    (fn) => {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
    () => intent,
    () => null,
  );
}
