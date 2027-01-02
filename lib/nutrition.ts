import { foods, type FoodId } from "./foods";
import { columns, per100g } from "./foodValues";

/**
 * What a child needs in a day, and how a lunchbox measures up. Advisory only.
 *
 * RDAs and AIs, and the sodium limit: National Academies, Dietary Reference Intakes (2019 tables).
 *   https://nap.nationalacademies.org/read/25353/chapter/28
 * Energy: Estimated Calorie Needs per Day, moderately active, US Dietary Guidelines.
 * Fat (25 to 35% of energy) and the tops of the protein (30%) and carbohydrate (65%) ranges: DRI ranges for ages 4 to 18.
 * Added sugar and saturated fat, each under 10% of energy: WHO and US Dietary Guidelines. Juice sugar counts as added, as WHO advises.
 */
export type Sex = "girl" | "boy";
export interface Child { age: number; sex: Sex }
export type Box = Partial<Record<FoodId, number>>;
export type NutrientId = (typeof columns)[number];

export const MIN_AGE = 4;
export const MAX_AGE = 18;
/** Recommended intakes are the same for girls and boys below this age. */
export const SEX_MATTERS_FROM = 9;
/**
 * School lunch as a share of the day, with breakfast and dinner bringing the rest. US school lunches
 * use the same third (https://www.nationalacademies.org/read/12751/chapter/9).
 */
export const MEAL_SHARE = 1 / 3;
/** Below this part of the meal target, a nutrient is called short. */
export const SHORT_BELOW = 0.75;
/** Food values are estimates, so a limit has to be passed by a tenth before it is called over. */
export const OVER_ABOVE = 1.1;

interface Nutrient { id: NutrientId; name: string; unit: string; group: "macro" | "micro" | "limit"; digits: number }
export const nutrients: Nutrient[] = [
  { id: "kj", name: "Energy", unit: "kJ", group: "macro", digits: 0 },
  { id: "protein", name: "Protein", unit: "g", group: "macro", digits: 0 },
  { id: "carb", name: "Carbohydrate", unit: "g", group: "macro", digits: 0 },
  { id: "fat", name: "Fat", unit: "g", group: "macro", digits: 0 },
  { id: "fibre", name: "Fibre", unit: "g", group: "macro", digits: 1 },
  { id: "calcium", name: "Calcium", unit: "mg", group: "micro", digits: 0 },
  { id: "iron", name: "Iron", unit: "mg", group: "micro", digits: 1 },
  { id: "zinc", name: "Zinc", unit: "mg", group: "micro", digits: 1 },
  { id: "magnesium", name: "Magnesium", unit: "mg", group: "micro", digits: 0 },
  { id: "potassium", name: "Potassium", unit: "mg", group: "micro", digits: 0 },
  { id: "vitA", name: "Vitamin A", unit: "µg", group: "micro", digits: 0 },
  { id: "vitC", name: "Vitamin C", unit: "mg", group: "micro", digits: 0 },
  { id: "folate", name: "Folate", unit: "µg", group: "micro", digits: 0 },
  { id: "b12", name: "Vitamin B12", unit: "µg", group: "micro", digits: 1 },
  { id: "addedSugar", name: "Added or juice sugar", unit: "g", group: "limit", digits: 0 },
  { id: "sodium", name: "Salt (sodium)", unit: "mg", group: "limit", digits: 0 },
  { id: "satFat", name: "Saturated fat", unit: "g", group: "limit", digits: 0 },
];

const KJ = 4.184;
// By age from 4 to 18, in kcal.
const energy: Record<Sex, number[]> = {
  girl: [1400, 1400, 1400, 1600, 1600, 1600, 1800, 1800, 2000, 2000, 2000, 2000, 2000, 2000, 2000],
  boy: [1400, 1400, 1600, 1600, 1600, 1800, 1800, 2000, 2200, 2200, 2400, 2600, 2800, 2800, 2800],
};

type Fixed = Record<"protein" | "fibre" | "calcium" | "iron" | "zinc" | "magnesium" | "potassium" | "vitA" | "vitC" | "folate" | "b12" | "sodium", number>;
const young: Fixed = { protein: 19, fibre: 25, calcium: 1000, iron: 10, zinc: 5, magnesium: 130, potassium: 2300, vitA: 400, vitC: 25, folate: 200, b12: 1.2, sodium: 1500 };
const middle: Fixed = { protein: 34, fibre: 26, calcium: 1300, iron: 8, zinc: 8, magnesium: 240, potassium: 2300, vitA: 600, vitC: 45, folate: 300, b12: 1.8, sodium: 1800 };
const fixed: Record<Sex, Fixed[]> = {
  girl: [young, middle, { protein: 46, fibre: 26, calcium: 1300, iron: 15, zinc: 9, magnesium: 360, potassium: 2300, vitA: 700, vitC: 65, folate: 400, b12: 2.4, sodium: 2300 }],
  boy: [young, { ...middle, fibre: 31, potassium: 2500 }, { protein: 52, fibre: 38, calcium: 1300, iron: 11, zinc: 11, magnesium: 410, potassium: 3000, vitA: 900, vitC: 75, folate: 400, b12: 2.4, sodium: 2300 }],
};

export type Band = 0 | 1 | 2;
export const bandOf = (age: number): Band => (age < 9 ? 0 : age < 14 ? 1 : 2);

export interface Need { target: number; max?: number }

/** A day's needs. For the limits, `target` is the most advised. */
export function dailyNeeds({ age, sex }: Child): Record<NutrientId, Need> {
  const i = age - MIN_AGE;
  const kcal = age < SEX_MATTERS_FROM ? (energy.girl[i] + energy.boy[i]) / 2 : energy[sex][i];
  const f = fixed[sex][bandOf(age)];
  const needs = Object.fromEntries(Object.entries(f).map(([id, target]) => [id, { target }])) as Record<keyof Fixed, Need>;
  return {
    ...needs,
    kj: { target: kcal * KJ, max: kcal * KJ * 1.2 },
    protein: { target: f.protein, max: (kcal * 0.3) / 4 },
    carb: { target: 130, max: (kcal * 0.65) / 4 },
    fat: { target: (kcal * 0.25) / 9, max: (kcal * 0.35) / 9 },
    addedSugar: { target: (kcal * 0.1) / 4 },
    satFat: { target: (kcal * 0.1) / 9 },
  };
}

export type State = "short" | "good" | "over";
export interface Reading extends Nutrient { amount: number; target: number; max?: number; state: State }

export const entries = (box: Box) => Object.entries(box) as [FoodId, number][];

export const amountIn = (id: FoodId, n: number, nutrient: NutrientId) =>
  (per100g[id][columns.indexOf(nutrient)] * foods[id].grams * n) / 100;

/** The lunchbox against one meal's share of the day. */
export function readings(box: Box, child: Child): Reading[] {
  const day = dailyNeeds(child);
  return nutrients.map((n) => {
    const amount = entries(box).reduce((sum, [id, c]) => sum + amountIn(id, c, n.id), 0);
    const target = day[n.id].target * MEAL_SHARE;
    const max = n.group === "limit" ? target * OVER_ABOVE : day[n.id].max && day[n.id].max! * MEAL_SHARE;
    const state: State = max !== undefined && amount > max ? "over"
      : n.group !== "limit" && amount < target * SHORT_BELOW ? "short" : "good";
    return { ...n, amount, target, max, state };
  });
}

export function formatNutrient(value: number, { digits }: { digits: number }) {
  // Large daily and energy figures are estimates, so do not show false precision.
  const rounded = value >= 1000 ? Math.round(value / 10) * 10 : Number(value.toFixed(value < 10 ? digits : 0));
  return rounded.toLocaleString("en-US").replace(/,/g, " ");
}
