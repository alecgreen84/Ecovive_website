import { foodIds, foods, type Colour, type FoodId, type SectionId } from "./foods";
import { amountIn, entries, readings, type Band, type Box, type Child, type Reading } from "./nutrition";

/* ---------- The box and how food is laid out in it ---------- */

export const BOX = { w: 660, h: 456 };
/** The box with the drinks standing next to it. */
export const PICTURE_WIDTH = 812;
export const sections: Record<SectionId, { name: string; x: number; y: number; w: number; h: number }> = {
  main: { name: "Mains", x: 24, y: 24, w: 348, h: 214 },
  fruit: { name: "Fruit", x: 386, y: 24, w: 250, h: 214 },
  veg: { name: "Veg", x: 24, y: 252, w: 200, h: 180 },
  snack: { name: "Snacks", x: 238, y: 252, w: 232, h: 180 },
  dairy: { name: "Dairy", x: 484, y: 252, w: 152, h: 180 },
  drink: { name: "Drinks", x: 674, y: 4, w: 138, h: 440 },
};
export const sectionIds = Object.keys(sections) as SectionId[];

export interface Placed { key: string; id: FoodId; x: number; y: number; scale: number; tilt: number }

const GAP = 6;
const PAD = 12;
const SCALES = [1, 0.9, 0.8, 0.7, 0.62];

/** Rows of food, centred. Food shrinks a little to make room, and null means it does not fit. */
function layoutSection(box: Box, section: SectionId): Placed[] | null {
  const area = sections[section];
  const items = entries(box).filter(([id]) => foods[id].section === section)
    .flatMap(([id, n]) => Array.from({ length: n }, (_, i) => ({ id, key: `${id}-${i}`, i })));
  for (const scale of SCALES) {
    const rows: { items: typeof items; w: number; h: number }[] = [];
    for (const item of items) {
      const [w, h] = foods[item.id].size.map((s) => s * scale);
      let row = rows[rows.length - 1];
      if (!row || row.w + GAP + w > area.w - PAD * 2) rows.push((row = { items: [], w: -GAP, h: 0 }));
      row.items.push(item);
      row.w += GAP + w;
      row.h = Math.max(row.h, h);
    }
    const height = rows.reduce((s, r) => s + r.h + GAP, -GAP);
    if (height > area.h - PAD * 2 || rows.some((r) => r.w > area.w - PAD * 2)) continue;
    let y = area.y + (area.h - height) / 2;
    return rows.flatMap((row) => {
      let x = area.x + (area.w - row.w) / 2;
      const placed = row.items.map(({ id, key, i }) => {
        const w = foods[id].size[0] * scale;
        const p = { key, id, x: x + w / 2, y: y + row.h / 2, scale, tilt: section === "drink" ? 0 : ((i * 37) % 15) - 7 };
        x += w + GAP;
        return p;
      });
      y += row.h + GAP;
      return placed;
    });
  }
  return null;
}

export const layout = (box: Box) => sectionIds.flatMap((s) => layoutSection(box, s) ?? []);

/* ---------- Changing a box ---------- */

export const NUTS_FROM_AGE = 5;
export interface Rules { age: number; nutFree: boolean }
/** Whole nuts are a choking risk for under-fives, and many schools do not allow them. */
export const allowed = (id: FoodId, { age, nutFree }: Rules) => !foods[id].nuts || (!nutFree && age >= NUTS_FROM_AGE);

export function add(box: Box, id: FoodId): Box | null {
  const next = { ...box, [id]: (box[id] ?? 0) + foods[id].step };
  return layoutSection(next, foods[id].section) ? next : null;
}
export function remove(box: Box, id: FoodId): Box {
  const next = { ...box, [id]: (box[id] ?? 0) - foods[id].step };
  if (next[id]! <= 0) delete next[id];
  return next;
}
export const withRules = (box: Box, rules: Rules): Box =>
  Object.fromEntries(entries(box).filter(([id]) => allowed(id, rules)));

/** Turns stored data back into a box that fits. */
export function cleanBox(raw: unknown): Box {
  let box: Box = {};
  if (!raw || typeof raw !== "object") return box;
  for (const [id, n] of Object.entries(raw)) {
    if (!Object.hasOwn(foods, id) || typeof n !== "number") continue;
    const food = id as FoodId;
    for (let have = foods[food].step; have <= n; have += foods[food].step) box = add(box, food) ?? box;
  }
  return box;
}

/* ---------- Ideas for the week ---------- */

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/** Amounts are for ages 4 to 8, 9 to 13 and 14 to 18. */
export interface Idea { name: string; items: Partial<Record<FoodId, [number, number, number]>> }
export const ideas: Idea[] = [
  { name: "Egg and cheese", items: { eggs: [1, 2, 2], cheese: [1, 1, 1], carrots: [1, 1, 1], cucumber: [1, 1, 1], cherryTomatoes: [2, 3, 3], strawberries: [4, 5, 5], wholeGrainCracker: [3, 4, 4], yoghurt: [1, 1, 1], water250: [1, 0, 0], water500: [0, 1, 1] } },
  { name: "Meatball bites", items: { beefBalls: [2, 2, 3], cheese: [0, 1, 1], cucumber: [1, 1, 1], carrots: [1, 1, 1], cherryTomatoes: [2, 3, 3], grapes: [10, 10, 10], blueberries: [8, 8, 8], wholeGrainCracker: [3, 3, 4], yoghurt: [1, 1, 1], water250: [1, 0, 0], water500: [0, 1, 1] } },
  { name: "Ham and apple", items: { ham: [1, 1, 1], eggs: [1, 1, 2], cheese: [0, 1, 1], carrots: [1, 1, 1], cucumber: [1, 1, 1], cherryTomatoes: [2, 3, 3], apple: [1, 1, 1], strawberries: [2, 3, 3], wholeGrainCracker: [2, 2, 3], proteinBrownie: [0, 1, 1], yoghurt: [1, 1, 1], water250: [1, 0, 0], water500: [0, 1, 1] } },
  { name: "Chicken and banana", items: { chickenBalls: [2, 3, 4], cheese: [0, 1, 1], cucumber: [1, 1, 1], carrots: [1, 1, 1], banana: [1, 1, 1], strawberries: [2, 3, 3], wholeGrainCracker: [0, 1, 2], proteinBrownie: [1, 1, 1], yoghurt: [1, 1, 1], water250: [1, 0, 0], water500: [0, 1, 1] } },
  { name: "Friday mini pie", items: { pie: [1, 1, 1], eggs: [0, 0, 1], cheese: [1, 1, 1], carrots: [1, 1, 1], cherryTomatoes: [3, 4, 4], strawberries: [3, 4, 4], blueberries: [16, 16, 16], wholeGrainCracker: [2, 2, 2], proteinBrownie: [0, 1, 1], yoghurt: [1, 1, 1], water250: [1, 0, 0], water500: [0, 1, 1] } },
];

export const ideaBox = (idea: Idea, band: Band): Box =>
  Object.fromEntries(Object.entries(idea.items).map(([id, n]) => [id, n[band]] as const).filter(([, n]) => n > 0));

/* ---------- The colour hunt ---------- */

export const colours: Colour[] = ["red", "orange", "yellow", "green", "purple"];
export const coloursIn = (box: Box) => colours.filter((c) => entries(box).some(([id]) => foods[id].colour === c));

/* ---------- The check ---------- */

export interface Swap { id: FoodId; helps: Reading[] }

/** Single foods that close the most gaps without putting anything over. Drinks are left to the family, as water is the better habit. */
export function suggestAdditions(box: Box, child: Child, nutFree: boolean, limit = 3): Swap[] {
  const now = readings(box, child);
  const short = now.filter((r) => r.state === "short");
  return foodIds
    .filter((id) => foods[id].section !== "drink" && allowed(id, { age: child.age, nutFree }))
    .flatMap((id) => {
      const next = add(box, id);
      if (!next) return [];
      const after = readings(next, child);
      if (after.some((r, i) => r.state === "over" && r.amount > now[i].amount)) return [];
      const gains = short
        .map((r) => ({ r, gain: Math.min(r.target - r.amount, amountIn(id, foods[id].step, r.id)) / r.target }))
        .sort((a, b) => b.gain - a.gain);
      const helps = gains.filter((g) => g.gain >= 0.08).slice(0, 3).map((g) => g.r);
      return helps.length ? [{ id, helps, score: gains.reduce((s, g) => s + g.gain, 0) }] : [];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ id, helps }) => ({ id, helps }));
}

/** For each thing that is over, the food that adds the most of it. */
export function suggestRemovals(box: Box, child: Child): Swap[] {
  const found = new Map<FoodId, Reading[]>();
  for (const r of readings(box, child).filter((x) => x.state === "over")) {
    const [top] = entries(box).map(([id, n]) => ({ id, amount: amountIn(id, n, r.id) })).sort((a, b) => b.amount - a.amount);
    found.set(top.id, [...(found.get(top.id) ?? []), r]);
  }
  return [...found].map(([id, helps]) => ({ id, helps }));
}

/** Everything in the week's boxes, added up. */
export function shoppingList(week: Box[]): [FoodId, number][] {
  const total: Box = {};
  for (const [id, n] of week.flatMap(entries)) total[id] = (total[id] ?? 0) + n;
  return foodIds.filter((id) => total[id]).map((id) => [id, total[id]!]);
}

/** How to pack what is in the box safely. Based on HSE and CDC advice on choking. */
export function packingNotes(box: Box, { age, nutFree }: Rules): string[] {
  const has = (...ids: FoodId[]) => ids.some((id) => box[id]);
  const notes: string[] = [];
  if (age <= 5 && has("grapes", "cherryTomatoes")) notes.push("Cut grapes and cherry tomatoes lengthways into quarters.");
  if (age <= 5 && has("carrots", "apple")) notes.push("Grate or thinly slice raw carrot and apple.");
  if (age <= 5 && has("droewors")) notes.push("Slice droëwors thinly lengthways, or leave it for an older child.");
  if (entries(box).some(([id]) => foods[id].chilled)) notes.push("Pack an ice brick to keep the meat, egg and dairy cold.");
  if (nutFree && has("muffin", "cookie", "proteinBrownie", "pie")) notes.push("Check the labels on baked items for nuts.");
  return notes;
}
