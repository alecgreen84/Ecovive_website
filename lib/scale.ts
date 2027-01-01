import { ingredient, type IngredientId, type Unit } from "./ingredients";
import { findRecipe, type Amount, type Recipe } from "./recipes";

export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 10;
/** Sample flat fee in rand. The real one depends on the pilot area. */
export const DELIVERY = 60;

export type Pack = Record<string, number>;
export interface Line {
  id: IngredientId;
  /** What the recipes use. null means "to taste". */
  needed: number | null;
  /** What is packed or bought, after rounding. */
  buy: number | null;
  price: number;
}

export function clampPeople(n: number): number {
  if (!Number.isFinite(n)) return 4;
  return Math.min(MAX_PEOPLE, Math.max(MIN_PEOPLE, Math.round(n)));
}

export function amountFor(amount: Amount, people: number): number | null {
  const n = clampPeople(people);
  if ("toTaste" in amount) return null;
  if ("bySize" in amount) return amount.bySize[n - 1];
  return amount.perPerson * n;
}

const SOLD_WHOLE: Unit[] = ["tin", "whole", "clove", "bunch"];

/** Things sold whole round up; spice and weighed goods are packed exactly. */
export function roundToBuy(id: IngredientId, needed: number): number {
  return SOLD_WHOLE.includes(ingredient(id).unit) ? Math.ceil(needed - 1e-9) : needed;
}

/** Adds the recipes together first and rounds once, so recipes can share a tin. */
export function combine(items: { recipe: Recipe; people: number }[]): Line[] {
  const totals = new Map<IngredientId, number | null>();
  for (const { recipe, people } of items) {
    for (const { id, amount } of recipe.ingredients) {
      const n = amountFor(amount, people);
      totals.set(id, n === null ? (totals.get(id) ?? null) : (totals.get(id) ?? 0) + n);
    }
  }
  return [...totals].map(([id, needed]) => {
    const buy = needed === null ? null : roundToBuy(id, needed);
    const price = ingredient(id).source === "box" ? (buy ?? 0) * (ingredient(id).price ?? 0) : 0;
    return { id, needed, buy, price };
  });
}

/** Prices are added in full and rounded to a whole rand once, at the end. */
export const priceOf = (lines: Line[]) => Math.round(lines.reduce((sum, l) => sum + l.price, 0));

export const bySource = (lines: Line[], source: "box" | "fresh" | "kitchen") =>
  lines.filter((l) => ingredient(l.id).source === source);

/** Drops anything that isn't a current recipe with a valid family size. */
export function cleanPack(raw: unknown): Pack {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const pack: Pack = {};
  for (const [slug, n] of Object.entries(raw)) {
    if (findRecipe(slug) && typeof n === "number" && Number.isFinite(n)) pack[slug] = clampPeople(n);
  }
  return pack;
}

export const packItems = (pack: Pack) =>
  Object.entries(pack).flatMap(([slug, people]) => {
    const recipe = findRecipe(slug);
    return recipe ? [{ recipe, people }] : [];
  });

const FRACTIONS: Record<number, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" };

export function formatNumber(n: number): string {
  const whole = Math.floor(n + 1e-9);
  const part = FRACTIONS[Math.round((n - whole) * 4) / 4];
  return part ? `${whole || ""}${part}` : String(Math.round(n));
}

export function formatAmount(id: IngredientId, n: number | null): string {
  if (n === null) return "To taste";
  const { unit } = ingredient(id);
  if (unit === "g" && n >= 1000) return `${Number((n / 1000).toFixed(2))} kg`;
  if (unit === "ml" && n >= 1000) return `${Number((n / 1000).toFixed(2))} litres`;
  const num = formatNumber(n);
  if (unit === "whole") return num;
  if (unit === "tin" || unit === "clove") return `${num} ${unit}${n > 1 ? "s" : ""}`;
  if (unit === "bunch") return `${num} bunch${n > 1 ? "es" : ""}`;
  return `${num} ${unit}`;
}

export const nameOf = (id: IngredientId, n: number | null) => {
  const i = ingredient(id);
  return n !== null && n > 1 && i.plural ? i.plural : i.name;
};

export const rand = (n: number) => `R${n}`;
export const peopleLabel = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;
export function formatMinutes(m: number): string {
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
}
