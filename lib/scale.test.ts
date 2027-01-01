import { describe, expect, it } from "vitest";
import { ingredient } from "./ingredients";
import { recipes, findRecipe } from "./recipes";
import { amountFor, bySource, cleanPack, combine, formatAmount, formatMinutes, priceOf } from "./scale";

const curry = findRecipe("chickpea-lentil-curry")!;
const pasta = findRecipe("pilchard-spaghetti")!;
const line = (lines: ReturnType<typeof combine>, id: string) => lines.find((l) => l.id === id)!;

describe("scaling", () => {
  it("multiplies per-person amounts", () => {
    expect(line(combine([{ recipe: curry, people: 7 }]), "redLentils").buy).toBe(350);
  });
  it("uses the set amount for spice instead of multiplying", () => {
    const at4 = line(combine([{ recipe: curry, people: 4 }]), "currySpice").buy!;
    const at8 = line(combine([{ recipe: curry, people: 8 }]), "currySpice").buy!;
    expect([at4, at8]).toEqual([6, 10]);
  });
  it("never multiplies salt", () => {
    for (const n of [1, 10]) expect(amountFor({ toTaste: true }, n)).toBeNull();
  });
  it("rounds tins up but keeps what the recipe needs", () => {
    const l = line(combine([{ recipe: curry, people: 7 }]), "chickpeas");
    expect([l.needed, l.buy]).toEqual([3.5, 4]);
  });
  it("keeps family size between 1 and 10", () => {
    expect(amountFor({ perPerson: 1 }, 0)).toBe(1);
    expect(amountFor({ perPerson: 1 }, 99)).toBe(10);
  });
});

describe("combining recipes", () => {
  it("shares a tin between recipes", () => {
    const alone = [curry, pasta].map((recipe) => line(combine([{ recipe, people: 2 }]), "tomatoes").buy);
    expect(alone).toEqual([1, 1]);
    expect(line(combine([{ recipe: curry, people: 2 }, { recipe: pasta, people: 2 }]), "tomatoes").buy).toBe(1);
  });
  it("adds recipes cooked for different family sizes", () => {
    const l = line(combine([{ recipe: curry, people: 4 }, { recipe: pasta, people: 6 }]), "onion");
    expect([l.needed, l.buy]).toEqual([3.5, 4]);
  });
  it("never costs more together than apart", () => {
    for (let n = 1; n <= 10; n++) {
      const items = recipes.map((recipe) => ({ recipe, people: n }));
      const sum = (ls: ReturnType<typeof combine>) => ls.reduce((s, l) => s + l.price, 0);
      const apart = items.reduce((s, i) => s + sum(combine([i])), 0);
      expect(sum(combine(items))).toBeLessThanOrEqual(apart + 1e-6);
    }
  });
});

describe("recipe data", () => {
  it.each(recipes.map((r) => [r.name, r] as const))("%s grows with every extra person", (_, recipe) => {
    for (let n = 2; n <= 10; n++) {
      for (const { amount } of recipe.ingredients) {
        expect(amountFor(amount, n) ?? 0).toBeGreaterThanOrEqual(amountFor(amount, n - 1) ?? 0);
      }
      expect(recipe.minutes[n - 1]).toBeGreaterThanOrEqual(recipe.minutes[n - 2]);
    }
  });
  it("charges only for delivered items, and has a price for each", () => {
    const lines = combine(recipes.map((recipe) => ({ recipe, people: 4 })));
    for (const l of bySource(lines, "box")) expect(ingredient(l.id).price).toBeGreaterThan(0);
    expect(priceOf([...bySource(lines, "fresh"), ...bySource(lines, "kitchen")])).toBe(0);
  });
});

describe("saved packs", () => {
  it("drops unknown recipes and bad sizes", () => {
    expect(cleanPack({ "samp-and-beans": 40, gone: 4, "pilchard-spaghetti": "6" })).toEqual({ "samp-and-beans": 10 });
    for (const bad of [null, [], "x", 3]) expect(cleanPack(bad)).toEqual({});
  });
});

describe("formatting", () => {
  it("writes kitchen amounts", () => {
    expect(formatAmount("chickpeas", 3.5)).toBe("3½ tins");
    expect(formatAmount("tomatoes", 0.25)).toBe("¼ tin");
    expect(formatAmount("brownRice", 1050)).toBe("1.05 kg");
    expect(formatAmount("salt", null)).toBe("To taste");
    expect(formatMinutes(125)).toBe("2 h 5 min");
  });
});
