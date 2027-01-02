import { foods, type FoodId } from "./foods";
import { entries, type Box } from "./nutrition";

/* ---------- Settings to change when the real delivery rules are known ---------- */

export type Method = "school" | "home";
export interface Slot { id: string; name: string; time: string; /** Hour it starts, in South Africa. */ from: number; /** Arrives in time for lunch the same day. */ sameDay: boolean }

/** The notice is Ecovive's rule. The delivery days and time slots are our placeholders. */
export const settings = {
  /** Hours between the order and the start of the first delivery slot. */
  noticeHours: { oneBox: 48, moreBoxes: 72 },
  weeksAhead: 8,
  /** Days we deliver to homes, where 0 is Sunday. School deliveries follow school days. */
  homeDays: [1, 2, 3, 4, 5, 6],
  slots: {
    school: [
      { id: "early", name: "Before school", time: "07:00 to 08:00", from: 7, sameDay: true },
      { id: "break", name: "Before first break", time: "08:00 to 10:00", from: 8, sameDay: true },
    ],
    home: [
      { id: "morning", name: "Before school", time: "06:00 to 07:00", from: 6, sameDay: true },
      { id: "afternoon", name: "Afternoon", time: "14:00 to 17:00", from: 14, sameDay: false },
      { id: "evening", name: "Evening", time: "17:00 to 19:00", from: 17, sameDay: false },
    ],
  } as Record<Method, Slot[]>,
};

/**
 * Public school terms, by year. Government Gazette 52178, Notice 5902 (25 February 2025).
 * The summary on gov.za still shows the proposed dates for terms 3 and 4.
 */
const terms: Record<string, { open: [string, string][]; closed: string[] }> = {
  2027: {
    open: [["2027-01-13", "2027-03-19"], ["2027-04-06", "2027-06-25"], ["2027-07-20", "2027-09-22"], ["2027-10-05", "2027-12-08"]],
    closed: ["2027-04-26"],
  },
};

/* ---------- Dates, written as 2027-01-31 ---------- */

const DAY = 86_400_000;
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (date: string, n: number) => iso(ms(date) + n * DAY);
export const daysBetween = (from: string, to: string) => Math.round((ms(to) - ms(from)) / DAY);
export const weekday = (date: string) => new Date(ms(date)).getUTCDay();
/** Today in South Africa, which is two hours ahead of UTC all year. */
const HOUR = 3_600_000;
export const todayInSA = (now: number) => iso(now + 2 * HOUR);
const startsAt = (date: string, slot: Slot) => ms(date) + (slot.from - 2) * HOUR;

const write = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
  return (date: string) => f.format(ms(date));
};
export const longDate = write({ weekday: "long", day: "numeric", month: "long" });
export const shortDate = write({ weekday: "short", day: "numeric", month: "short" });
export const monthName = write({ month: "long", year: "numeric" });

function easterSunday(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return iso(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1));
}
/** South African public holidays. One that falls on a Sunday moves to the Monday. */
export function isPublicHoliday(date: string) {
  const fixed = ["01-01", "03-21", "04-27", "05-01", "06-16", "08-09", "09-24", "12-16", "12-25", "12-26"];
  if (fixed.includes(date.slice(5))) return true;
  if (weekday(date) === 1 && fixed.includes(addDays(date, -1).slice(5))) return true;
  const easter = easterSunday(Number(date.slice(0, 4)));
  return date === addDays(easter, -2) || date === addDays(easter, 1);
}

/** Days a lunchbox gets eaten. Deliveries to school also need the school to be open. */
export function isLunchDay(date: string, method: Method) {
  if (weekday(date) === 0 || weekday(date) === 6 || isPublicHoliday(date)) return false;
  const year = terms[date.slice(0, 4)];
  if (method === "home" || !year) return true;
  return !year.closed.includes(date) && year.open.some(([from, to]) => date >= from && date <= to);
}
const delivers = (date: string, method: Method) =>
  method === "school" ? isLunchDay(date, method) : settings.homeDays.includes(weekday(date)) && !isPublicHoliday(date);

function nextLunchDay(date: string, method: Method) {
  let d = addDays(date, 1);
  while (!isLunchDay(d, method)) d = addDays(d, 1);
  return d;
}

/* ---------- The plan: which box is eaten when, and which delivery brings it ---------- */

/** A box from the builder. `day` is 0 for Monday. */
export interface CartBox { day: number; box: Box }
export interface PlannedBox extends CartBox { lunch: string; /** Food that would be past its best by then. */ stale: FoodId[] }
export interface Delivery { date: string; boxes: PlannedBox[] }

/** The first box is for the first lunch after delivery. The rest keep their distance from it, counted in school days. */
export function lunchDates(days: number[], date: string, method: Method, slot: Slot): string[] {
  const dates: string[] = [];
  let lunch = slot.sameDay && isLunchDay(date, method) ? date : nextLunchDay(date, method);
  for (let day = days[0]; day <= days[days.length - 1]; day++) {
    if (days.includes(day)) dates.push(lunch);
    lunch = nextLunchDay(lunch, method);
  }
  return dates;
}

const stale = (box: Box, days: number) => entries(box).map(([id]) => id).filter((id) => (foods[id].keeps ?? Infinity) < days);

function latestDelivery(lunch: string, slot: Slot) {
  let d = slot.sameDay ? lunch : addDays(lunch, -1);
  while (!delivers(d, "home")) d = addDays(d, -1);
  return d;
}

/** School boxes each arrive on their own day. Home boxes come together, or in as few trips as keep them fresh. */
export function plan(boxes: CartBox[], date: string, method: Method, slot: Slot, split: boolean): Delivery[] {
  const lunches = lunchDates(boxes.map((b) => b.day), date, method, slot);
  const out: Delivery[] = [];
  boxes.forEach((b, i) => {
    const lunch = lunches[i];
    let current = out[out.length - 1];
    if (!current) out.push((current = { date, boxes: [] }));
    else if (method === "school") out.push((current = { date: lunch, boxes: [] }));
    else if (split && stale(b.box, daysBetween(current.date, lunch)).length) {
      const later = latestDelivery(lunch, slot);
      if (later > current.date) out.push((current = { date: later, boxes: [] }));
    }
    current.boxes.push({ ...b, lunch, stale: stale(b.box, daysBetween(current.date, lunch)) });
  });
  return out;
}
export const staleBoxes = (deliveries: Delivery[]) => deliveries.flatMap((d) => d.boxes).filter((b) => b.stale.length);

/* ---------- The calendar ---------- */

export type Blocked = "past" | "soon" | "far" | "closed" | "gap";
export const blockedText: Record<Blocked, string> = {
  past: "in the past",
  soon: "too soon to order",
  far: "not open for orders yet",
  closed: "no delivery",
  gap: "a holiday falls before the last box",
};

export const noticeFor = (boxes: number) => (boxes > 1 ? settings.noticeHours.moreBoxes : settings.noticeHours.oneBox);

/** Why a delivery can't be on this date, or null when it can. */
export function blocked(date: string, now: number, days: number[], method: Method, slot: Slot): Blocked | null {
  const today = todayInSA(now);
  if (date < today) return "past";
  if (startsAt(date, slot) - now < noticeFor(days.length) * HOUR) return "soon";
  if (date > addDays(today, settings.weeksAhead * 7)) return "far";
  if (!delivers(date, method)) return "closed";
  const lunches = lunchDates(days, date, method, slot);
  return daysBetween(date, lunches[lunches.length - 1]) > 13 ? "gap" : null;
}

export const openDates = (now: number, days: number[], method: Method, slot: Slot) =>
  Array.from({ length: settings.weeksAhead * 7 + 1 }, (_, i) => addDays(todayInSA(now), i)).filter((d) => !blocked(d, now, days, method, slot));

/** The freshest date that puts the first box on its own weekday, in the first school week it can, or else the first open date. */
export function suggestDate(now: number, days: number[], method: Method, slot: Slot): string | null {
  const open = openDates(now, days, method, slot);
  const firstLunch = (d: string) => lunchDates(days, d, method, slot)[0];
  const lunch = open.map(firstLunch).find((l) => weekday(l) === days[0] + 1 && isLunchDay(l, "school"));
  return open.filter((d) => firstLunch(d) === lunch).pop() ?? open[0] ?? null;
}

/** The days of a month in weeks from Monday, with null before the 1st. */
export function monthGrid(month: string): (string | null)[] {
  const first = `${month}-01`;
  const grid: (string | null)[] = Array.from({ length: (weekday(first) + 6) % 7 }, () => null);
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) grid.push(d);
  return grid;
}
