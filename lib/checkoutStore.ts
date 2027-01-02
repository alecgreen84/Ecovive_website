"use client";
import { emptyDetails, type Details } from "./checkout";
import type { CartBox, Method } from "./delivery";
import { DAYS } from "./lunchbox";
import { useLunchbox } from "./lunchboxStore";
import { entries } from "./nutrition";
import { persisted } from "./persisted";

/** The days in the cart. The boxes themselves stay in the builder, so a change there shows here. */
const cart = persisted<{ days: number[] }>("ecovive-lunchbox-cart-v1", { days: [] }, (raw) => {
  const days = (raw as { days?: unknown }).days;
  return { days: DAYS.map((_, i) => i).filter((i) => Array.isArray(days) && days.includes(i)) };
});
export const setCartDays = (days: number[]) => cart.update(() => ({ days: [...days].sort() }));
export const addToCart = (day: number) => cart.update((s) => ({ days: [...new Set([...s.days, day])].sort() }));
export const takeFromCart = (day: number) => cart.update((s) => ({ days: s.days.filter((d) => d !== day) }));

export function useCart(): CartBox[] {
  const { days } = cart.use();
  const { week } = useLunchbox();
  return days.map((day) => ({ day, box: week[day] })).filter(({ box }) => entries(box).length > 0);
}

interface Order { method: Method; slot: Record<Method, string>; date: string | null; split: boolean; details: Details }

/** Names, numbers and addresses stay in memory. They are gone when the page closes, and nothing is sent to us. */
const order = persisted<Order>(null, { method: "school", slot: { school: "early", home: "morning" }, date: null, split: false, details: emptyDetails });
export const useOrder = order.use;
export const setOrder = (change: Partial<Order>) => order.update((s) => ({ ...s, ...change }));
export const setDetails = (change: Partial<Details>) => order.update((s) => ({ ...s, details: { ...s.details, ...change } }));
