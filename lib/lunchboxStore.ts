"use client";
import { DAYS, cleanBox, withRules } from "./lunchbox";
import { MAX_AGE, MIN_AGE, type Box, type Sex } from "./nutrition";
import { persisted } from "./persisted";

/** The child's age and the week's boxes stay in this browser. Nothing is sent to us. */
interface State { age: number; sex: Sex; nutFree: boolean; day: number; week: Box[] }

const initial: State = { age: 7, sex: "girl", nutFree: false, day: 0, week: DAYS.map(() => ({})) };
const whole = (n: unknown, min: number, max: number, or: number) =>
  typeof n === "number" && Number.isInteger(n) && n >= min && n <= max ? n : or;

const store = persisted<State>("ecovive-lunchbox-v1", initial, (raw) => {
  const r = raw as Partial<State>;
  const age = whole(r.age, MIN_AGE, MAX_AGE, initial.age);
  const nutFree = r.nutFree === true;
  return {
    age,
    sex: r.sex === "boy" ? "boy" : "girl",
    nutFree,
    day: whole(r.day, 0, DAYS.length - 1, 0),
    week: DAYS.map((_, i) => withRules(cleanBox(Array.isArray(r.week) ? r.week[i] : null), { age, nutFree })),
  };
});

export const useLunchbox = store.use;
/** Age and the nut rule can take foods off the list, so the boxes are checked again. */
export const setChild = (change: Partial<Pick<State, "age" | "sex" | "nutFree">>) =>
  store.update((s) => {
    const next = { ...s, ...change };
    return { ...next, week: next.week.map((box) => withRules(box, next)) };
  });
export const setDay = (day: number) => store.update((s) => ({ ...s, day }));
export const setBox = (box: Box) => store.update((s) => ({ ...s, week: s.week.map((b, i) => (i === s.day ? box : b)) }));
export const setWeek = (week: Box[]) => store.update((s) => ({ ...s, week }));
