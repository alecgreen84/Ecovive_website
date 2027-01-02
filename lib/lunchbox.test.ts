import { describe, expect, it } from "vitest";
import { foodIds, foods } from "./foods";
import { columns, per100g } from "./foodValues";
import { BOX, add, allowed, cleanBox, coloursIn, ideaBox, ideas, layout, packingNotes, remove, sections, shoppingList, suggestAdditions, suggestRemovals, withRules } from "./lunchbox";
import { MAX_AGE, MIN_AGE, bandOf, dailyNeeds, readings, type Box, type Child, type NutrientId } from "./nutrition";

const ages = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i);
const children: Child[] = ages.flatMap((age) => [{ age, sex: "girl" }, { age, sex: "boy" }] as Child[]);
const read = (box: Box, child: Child, id: NutrientId) => readings(box, child).find((r) => r.id === id)!;
const five: Child = { age: 5, sex: "girl" };

describe("daily needs", () => {
  it("matches the published allowances", () => {
    const protein = [[7, "girl", 19], [12, "boy", 34], [15, "girl", 46], [15, "boy", 52]] as const;
    for (const [age, sex, g] of protein) expect(dailyNeeds({ age, sex }).protein.target).toBe(g);
    expect(dailyNeeds({ age: 15, sex: "girl" }).iron.target).toBe(15);
    expect(dailyNeeds({ age: 9, sex: "boy" }).calcium.target).toBe(1300);
  });
  it("gives girls and boys the same needs before nine", () => {
    for (const age of [4, 6, 8]) expect(dailyNeeds({ age, sex: "girl" })).toEqual(dailyNeeds({ age, sex: "boy" }));
  });
  it("has a real figure for every age", () => {
    for (const c of children) for (const { target } of Object.values(dailyNeeds(c))) expect(target).toBeGreaterThan(0);
  });
});

describe("reading a box", () => {
  it("compares with a third of the day", () => {
    const egg = read({ eggs: 1 }, five, "protein");
    expect(egg.amount).toBeCloseTo(6.3);
    expect(egg.target).toBeCloseTo(19 / 3);
    expect(egg.state).toBe("good");
  });
  it("uses the lunch share for every nutrient, age and limit", () => {
    for (const child of children) {
      const day = dailyNeeds(child);
      for (const r of readings({}, child)) {
        expect(r.target * 3).toBeCloseTo(day[r.id].target);
        if (r.max && r.group !== "limit") expect(r.max * 3).toBeCloseTo(day[r.id].max!);
      }
    }
  });
  it("calls out what is short and what is over", () => {
    expect(read({ eggs: 1 }, five, "vitC").state).toBe("short");
    expect(read({ droewors: 4 }, five, "sodium").state).toBe("over");
    expect(read({ droewors: 4 }, { age: 16, sex: "boy" }, "sodium").amount).toBeCloseTo(800);
  });
  it("does not call plenty of a vitamin too much", () => {
    expect(read({ strawberries: 9 }, five, "vitC").state).toBe("good");
  });
  it("has a value in every column", () => {
    for (const id of foodIds) expect(per100g[id].length).toBe(columns.length);
  });
});

describe("the box", () => {
  it("keeps all food inside its section", () => {
    let box: Box = {};
    for (let i = 0; i < 12; i++) for (const id of foodIds) box = add(box, id) ?? box;
    for (const p of layout(box)) {
      const s = sections[foods[p.id].section];
      const [w, h] = foods[p.id].size.map((v) => (v * p.scale) / 2);
      expect(p.x - w).toBeGreaterThanOrEqual(s.x);
      expect(p.x + w).toBeLessThanOrEqual(s.x + s.w);
      expect(p.y - h).toBeGreaterThanOrEqual(s.y);
      expect(p.y + h).toBeLessThanOrEqual(s.y + s.h);
      expect(p.y + h).toBeLessThan(BOX.h);
    }
  });
  it("fits one of anything, and refuses when full", () => {
    for (const id of foodIds) expect(add({}, id)).not.toBeNull();
    let box: Box | null = {}, n = 0;
    while (box && n < 50) { box = add(box, "apple"); n++; }
    expect(box).toBeNull();
  });
  it("measures droëwors in grams", () => {
    expect(foods.droewors.unit(2)).toBe("20 g");
    expect(foods.droewors.grams).toBe(10);
  });
  it("stands all three drinks beside the box", () => {
    const box = add(add(add({}, "water250")!, "water500")!, "fruitJuice")!;
    for (const p of layout(box)) expect(p.x - (foods[p.id].size[0] * p.scale) / 2).toBeGreaterThan(BOX.w);
  });
  it("counts juice sugar as added sugar, and whole fruit sugar not", () => {
    expect(read({ fruitJuice: 1 }, five, "addedSugar").amount).toBeCloseTo(20.2);
    expect(read({ fruitJuice: 1 }, five, "addedSugar").state).toBe("over");
    expect(read({ apple: 1 }, five, "addedSugar").amount).toBe(0);
  });
  it("adds and takes out by the tap", () => {
    expect(add({}, "grapes")).toEqual({ grapes: 5 });
    expect(remove({ grapes: 5 }, "grapes")).toEqual({});
  });
  it("drops bad stored data", () => {
    expect(cleanBox({ grapes: 12, gone: 1, eggs: "2", toString: 3 })).toEqual({ grapes: 10 });
    for (const bad of [null, "x", []]) expect(cleanBox(bad)).toEqual({});
  });
  it("leaves nuts out for under-fives and nut-free schools", () => {
    const box = { almonds: 5, dateBalls: 1, eggs: 1 };
    expect(withRules(box, { age: 4, nutFree: false })).toEqual({ eggs: 1 });
    expect(withRules(box, { age: 9, nutFree: true })).toEqual({ eggs: 1 });
    expect(withRules(box, { age: 5, nutFree: false })).toEqual(box);
  });
});

describe("week ideas", () => {
  it.each(ideas.map((i) => [i.name, i] as const))("%s fits, has no nuts, fruit and veg in it, and nothing over at any age", (_, idea) => {
    for (const child of children) {
      const box = ideaBox(idea, bandOf(child.age));
      expect(cleanBox(box)).toEqual(box);
      expect(withRules(box, { age: 4, nutFree: true })).toEqual(box);
      expect(Boolean(box.water250 || box.water500)).toBe(true);
      expect(coloursIn(box).length).toBeGreaterThanOrEqual(3);
      expect(readings(box, child).filter((r) => r.state === "over").map((r) => `${r.id} at ${child.age} ${child.sex}`)).toEqual([]);
      expect(read(box, child, "protein").state).toBe("good");
    }
  });
});

describe("the check", () => {
  it("suggests additions that help and put nothing over", () => {
    for (const child of children) {
      for (const idea of ideas) {
        const box = ideaBox(idea, bandOf(child.age));
        for (const { id, helps } of suggestAdditions(box, child, true)) {
          expect(foods[id].section).not.toBe("drink");
          expect(allowed(id, { age: child.age, nutFree: true })).toBe(true);
          expect(helps.length).toBeGreaterThan(0);
          expect(readings(add(box, id)!, child).some((r) => r.state === "over")).toBe(false);
        }
      }
    }
  });
  it("names the food behind an overshoot", () => {
    expect(suggestRemovals({ droewors: 4, eggs: 1 }, five).find((s) => s.helps.some((r) => r.id === "sodium"))?.id).toBe("droewors");
  });
  it("adds up the week's shopping", () => {
    expect(shoppingList([{ eggs: 1 }, { eggs: 2, grapes: 5 }, {}])).toEqual([["eggs", 3], ["grapes", 5]]);
  });
  it("warns about round food for little ones only", () => {
    expect(packingNotes({ grapes: 5 }, { age: 5, nutFree: false })).toHaveLength(1);
    expect(packingNotes({ grapes: 5 }, { age: 9, nutFree: false })).toHaveLength(0);
  });
});
