"use client";
import { useSyncExternalStore } from "react";

/** State kept in this browser only. `clean` turns whatever was stored into a valid state. */
export function persisted<S>(key: string, initial: S, clean: (raw: unknown) => S) {
  let state = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  function load() {
    loaded = true;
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
    if (e.key !== key && e.key !== null) return;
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
      try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* still works for this visit */ }
      listeners.forEach((l) => l());
    },
  };
}
