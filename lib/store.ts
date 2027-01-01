"use client";
import { useSyncExternalStore } from "react";
import { clampPeople, cleanPack, type Pack } from "./scale";

interface State { people: number; pack: Pack }
const KEY = "ecovive-pack-v1";
const initial: State = { people: 4, pack: {} };
let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    state = raw ? { people: clampPeople(raw.people), pack: cleanPack(raw.pack) } : initial;
  } catch {
    // Storage can be blocked or hold bad data. Keep what we have.
  }
}

function update(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* still works for this visit */ }
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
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

function snapshot() {
  if (!loaded) { loaded = true; load(); }
  return state;
}

export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => initial);

export const setPeople = (n: number) => update({ ...state, people: clampPeople(n) });
export const setInPack = (slug: string, n: number) =>
  update({ ...state, pack: { ...state.pack, [slug]: clampPeople(n) } });
export function removeFromPack(slug: string) {
  const pack = { ...state.pack };
  delete pack[slug];
  update({ ...state, pack });
}
