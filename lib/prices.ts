import type { FoodId } from "./foods";
import { entries, type Box } from "./nutrition";

/**
 * What a customer pays for one unit of each food, in rand. Final selling prices only: this repository
 * is public, so supplier costs, shop prices and margins do not belong here.
 *
 * Empty until Ecovive has approved the prices. Nothing is shown for a box with an unpriced food in it.
 */
export const prices: Partial<Record<FoodId, number>> = {};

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
