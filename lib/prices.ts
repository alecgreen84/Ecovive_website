import type { FoodId } from "./foods";
import { entries, type Box } from "./nutrition";

/**
 * What a customer pays for one unit of each food, in rand. Final selling prices only: this repository
 * is public, so supplier costs, shop prices and margins do not belong here.
 *
 * Checked by Ecovive on 2 January 2027. Nothing is shown for a box with an unpriced food in it.
 */
export const prices: Partial<Record<FoodId, number>> = {
  ham: 7.92,
  eggs: 3.60,
  chickenBalls: 4.92,
  beefBalls: 6.00,
  chickenNuggets: 3.66,
  pie: 11.40,
  droewors: 4.80,
  strawberries: 4.00,
  blueberries: 0.60,
  grapes: 0.60,
  apple: 9.60,
  banana: 6.00,
  carrots: 2.57,
  cucumber: 2.12,
  cherryTomatoes: 1.80,
  riceCracker: 3.60,
  wholeGrainCracker: 1.74,
  pretzels: 0.72,
  dateBalls: 16.80,
  proteinBrownie: 36.00,
  muffin: 14.10,
  cookie: 15.00,
  fruitRoll: 4.80,
  almonds: 0.60,
  walnuts: 1.44,
  pecans: 1.44,
  yoghurt: 12.00,
  cheese: 3.96,
  water250: 10.80,
  water500: 15.60,
  fruitJuice: 13.20,
};

/** The price of a box to the nearest 10 cents, or null when it is empty or a food has no price. */
export function boxPrice(box: Box, list = prices): number | null {
  const items = entries(box);
  if (!items.length) return null;
  let sum = 0;
  for (const [id, n] of items) {
    const price = list[id];
    if (price === undefined) return null;
    sum += price * n;
  }
  return Math.round(sum * 10) / 10;
}

/** Adds the boxes up as they are shown, so the total always matches. */
export function weekPrice(boxes: Box[], list = prices): number | null {
  let sum = 0;
  for (const box of boxes) {
    const price = boxPrice(box, list);
    if (price === null) return null;
    sum += price;
  }
  return boxes.length ? Math.round(sum * 10) / 10 : null;
}

export const rands = (n: number) => `R${n.toFixed(2)}`;
