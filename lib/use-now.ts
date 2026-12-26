"use client";

import { useSyncExternalStore } from "react";

let now: Date | null = null;
const listeners = new Set<() => void>();
let timer: number | undefined;

function tick() {
  now = new Date();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) timer = window.setInterval(tick, 30_000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.clearInterval(timer);
  };
}

/** Current time, refreshed every 30s. `null` on the server and during hydration. */
export function useNow(): Date | null {
  return useSyncExternalStore(
    subscribe,
    () => (now ??= new Date()),
    () => null,
  );
}
