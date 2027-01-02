"use client";
import { useSyncExternalStore } from "react";

/** State kept in this browser only, or, with no key, in memory until the page is closed. `clean` turns whatever was stored into a valid state. */
export function persisted<S>(key: string | null, initial: S, clean: (raw: unknown) => S = () => initial) {
  let state = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  function load() {
    loaded = true;
    if (!key) return;
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      state = raw ? clean(raw) : initial;
    } catch {
      // Storage can be blocked or hold bad data. Keep what we have.
    }
  }
  function get() {
    if (!loaded) load();
    return state;
  }
  function onStorage(e: StorageEvent) {
    if (!key || (e.key !== key && e.key !== null)) return;
    load();
    listeners.forEach((l) => l());
  }
  function subscribe(listener: () => void) {
    if (!listeners.size) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener("storage", onStorage);
    };
  }
  return {
    use: () => useSyncExternalStore(subscribe, get, () => initial),
    update(change: (s: S) => S) {
      state = change(get());
      if (key) try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* still works for this visit */ }
      listeners.forEach((l) => l());
    },
  };
}
