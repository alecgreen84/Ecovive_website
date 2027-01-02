"use client";
import { persisted } from "./persisted";
import { clampPeople, cleanPack, type Pack } from "./scale";

interface State { people: number; pack: Pack }

const store = persisted<State>("ecovive-pack-v1", { people: 4, pack: {} }, (raw) => {
  const r = raw as { people?: number; pack?: unknown };
  return { people: clampPeople(r.people as number), pack: cleanPack(r.pack) };
});

export const useStore = store.use;
export const setPeople = (n: number) => store.update((s) => ({ ...s, people: clampPeople(n) }));
export const setInPack = (slug: string, n: number) =>
  store.update((s) => ({ ...s, pack: { ...s.pack, [slug]: clampPeople(n) } }));
export const removeFromPack = (slug: string) =>
  store.update((s) => {
    const pack = { ...s.pack };
    delete pack[slug];
    return { ...s, pack };
  });
