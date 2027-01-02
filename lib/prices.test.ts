import { describe, expect, it } from "vitest";
import { foodIds } from "./foods";
import { boxPrice, prices, rands, weekPrice } from "./prices";

const list = { eggs: 3.33, grapes: 0.5, apple: 8 };

describe("box prices", () => {
  it("has a price for every food", () => {
    for (const id of foodIds) expect(prices[id], id).toBeGreaterThan(0);
  });
  it("adds up a box to the nearest 10 cents", () => {
    expect(boxPrice({ eggs: 2, grapes: 5 }, list)).toBe(9.2);
    expect(rands(9.2)).toBe("R9.20");
  });
  it("shows nothing for an empty box or a food without a price", () => {
    expect(boxPrice({}, list)).toBeNull();
    expect(boxPrice({ eggs: 1, ham: 1 }, list)).toBeNull();
    expect(weekPrice([{ eggs: 1 }, { ham: 1 }], list)).toBeNull();
    expect(weekPrice([], list)).toBeNull();
  });
  it("makes the week match the boxes shown", () => {
    expect(weekPrice([{ eggs: 1 }, { eggs: 1 }, { eggs: 1 }], list)).toBe(9.9);
  });
});
