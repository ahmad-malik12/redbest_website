"use client";

import { useSyncExternalStore } from "react";

export type Store<T> = {
  get: () => T;
  getServer: () => T;
  set: (next: T | ((prev: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * A tiny localStorage-backed store for useSyncExternalStore.
 * The server (and the first hydration render) sees `initial`, so markup always matches.
 */
export function createPersistentStore<T>(key: string, initial: T, storage: "local" | "session" = "local"): Store<T> {
  let state = initial;
  let loaded = false;
  const listeners = new Set<() => void>();
  const area = () => (storage === "local" ? window.localStorage : window.sessionStorage);

  function load() {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = area().getItem(key);
      if (raw !== null) state = JSON.parse(raw) as T;
    } catch {
      state = initial;
    }
  }

  return {
    get() {
      load();
      return state;
    },
    getServer() {
      return initial;
    },
    set(next) {
      load();
      state = typeof next === "function" ? (next as (p: T) => T)(state) : next;
      try {
        area().setItem(key, JSON.stringify(state));
      } catch {
        /* storage full or blocked: keep in memory */
      }
      listeners.forEach((l) => l());
    },
    subscribe(listener) {
      listeners.add(listener);
      const onStorage = (e: StorageEvent) => {
        if (e.key !== key) return;
        loaded = false;
        load();
        listener();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

const noop = () => () => {};
/** false during SSR and hydration, true afterwards: guards redirects that depend on storage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
