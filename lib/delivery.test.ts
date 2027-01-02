import { describe, expect, it } from "vitest";
import { check, emptyDetails, isPhone } from "./checkout";
import { addDays, blocked, isLunchDay, isPublicHoliday, lunchDates, monthGrid, plan, settings, staleBoxes, suggestDate, todayInSA, weekday, type CartBox } from "./delivery";
import { ideaBox, ideas } from "./lunchbox";

/** Noon in South Africa. */
const noon = (date: string) => Date.parse(`${date}T10:00:00Z`);
const week: CartBox[] = ideas.map((idea, day) => ({ day, box: ideaBox(idea, 0) }));
const all = [0, 1, 2, 3, 4];
const [morning, , evening] = settings.slots.home;
const [early] = settings.slots.school;

describe("dates", () => {
  it("uses South African time", () => {
    expect(todayInSA(Date.parse("2027-01-31T22:30:00Z"))).toBe("2027-02-01");
  });
  it("knows public holidays, with Sundays moved and Easter worked out", () => {
    for (const d of ["2027-03-22", "2027-03-26", "2027-03-29", "2027-04-27", "2027-12-27", "2028-04-14", "2028-04-17"]) expect(isPublicHoliday(d), d).toBe(true);
    for (const d of ["2027-03-23", "2027-05-03", "2027-01-04"]) expect(isPublicHoliday(d), d).toBe(false);
  });
  it("delivers to school only in term", () => {
    expect(isLunchDay("2027-01-12", "school")).toBe(false);
    expect(isLunchDay("2027-01-13", "school")).toBe(true);
    expect(isLunchDay("2027-04-26", "school")).toBe(false);
    expect(isLunchDay("2027-01-12", "home")).toBe(true);
  });
  it("lays out a month from Monday", () => {
    const grid = monthGrid("2027-02");
    expect(grid[0]).toBe("2027-02-01");
    expect(grid).toHaveLength(28);
    expect(monthGrid("2027-01").indexOf("2027-01-01")).toBe(4);
  });
});

describe("the calendar", () => {
  it("needs 48 hours for one box, counted to the start of the time slot", () => {
    const [today, now] = ["2027-02-01", noon("2027-02-01")];
    expect(blocked("2027-01-31", now, [0], "school", early)).toBe("past");
    expect(blocked(today, now, [0], "school", early)).toBe("soon");
    // Wednesday 07:00 is 43 hours away, and Wednesday 17:00 is 53.
    expect(blocked("2027-02-03", now, [0], "school", early)).toBe("soon");
    expect(blocked("2027-02-04", now, [0], "school", early)).toBe(null);
    expect(blocked("2027-02-03", now, [0], "home", evening)).toBe(null);
    expect(blocked("2027-02-03", Date.parse("2027-02-01T05:00:00Z"), [0], "school", early)).toBe(null);
    expect(blocked("2027-02-03", Date.parse("2027-02-01T05:01:00Z"), [0], "school", early)).toBe("soon");
  });
  it("needs 72 hours for more than one box", () => {
    const now = noon("2027-02-01");
    for (const days of [[0, 1], all]) {
      expect(blocked("2027-02-04", now, days, "school", early)).toBe("soon");
      expect(blocked("2027-02-05", now, days, "school", early)).toBe(null);
    }
  });
  it("blocks Sundays, holidays and a week cut off by the end of term", () => {
    expect(blocked("2027-02-07", noon("2027-02-01"), all, "home", morning)).toBe("closed");
    expect(blocked("2027-03-26", noon("2027-03-15"), [0], "home", morning)).toBe("closed");
    expect(blocked("2027-03-18", noon("2027-03-10"), all, "school", early)).toBe("gap");
    expect(blocked("2027-03-18", noon("2027-03-10"), [0], "school", early)).toBe(null);
  });
  it("suggests a date that keeps boxes on their own weekday", () => {
    expect(suggestDate(noon("2027-01-02"), all, "school", early)).toBe("2027-01-18");
    expect(suggestDate(noon("2027-01-02"), all, "home", morning)).toBe("2027-01-18");
    expect(suggestDate(noon("2027-02-01"), [3], "school", early)).toBe("2027-02-04");
    expect(suggestDate(noon("2027-02-01"), all, "home", evening)).toBe("2027-02-06");
    expect(suggestDate(noon("2027-02-01"), all, "home", morning)).toBe("2027-02-08");
  });
});

describe("the plan", () => {
  it("moves later boxes along in school days, keeping gaps", () => {
    expect(lunchDates([0, 2, 4], "2027-02-10", "school", early)).toEqual(["2027-02-10", "2027-02-12", "2027-02-16"]);
    expect(lunchDates([0, 1], "2027-03-19", "home", morning)).toEqual(["2027-03-19", "2027-03-23"]);
  });
  it("brings school boxes on the day, always fresh", () => {
    const p = plan(week, "2027-02-08", "school", early, false);
    expect(p).toHaveLength(5);
    for (const d of p) expect(d.boxes[0].lunch).toBe(d.date);
    expect(staleBoxes(p)).toEqual([]);
  });
  it("flags fresh food late in the week, and not food that keeps", () => {
    const late = staleBoxes(plan(week, "2027-02-08", "home", morning, false));
    expect(late.map((b) => b.day)).toEqual([4]);
    expect(late[0].stale).toContain("pie");
    expect(late[0].stale).not.toContain("yoghurt");
    expect(staleBoxes(plan([{ day: 0, box: {} }, { day: 4, box: { apple: 1, cheese: 2 } }], "2027-02-08", "home", morning, false))).toEqual([]);
  });
  it("splits into deliveries that keep everything fresh, whatever the start", () => {
    for (const slot of settings.slots.home) {
      for (let i = 0; i < 28; i++) {
        const date = addDays("2027-02-01", i);
        if (blocked(date, noon("2027-01-20"), all, "home", slot)) continue;
        const p = plan(week, date, "home", slot, true);
        expect(staleBoxes(p), `${date} ${slot.id}`).toEqual([]);
        expect(p.flatMap((d) => d.boxes)).toHaveLength(5);
        for (const d of p) {
          expect(settings.homeDays).toContain(weekday(d.date));
          for (const b of d.boxes) expect(slot.sameDay ? b.lunch >= d.date : b.lunch > d.date).toBe(true);
        }
      }
    }
  });
});

describe("the form", () => {
  it("takes South African numbers only", () => {
    for (const ok of ["082 123 4567", "+27 82 123 4567", "27821234567", "(021) 555-1234"]) expect(isPhone(ok), ok).toBe(true);
    for (const bad of ["", "12345", "082 123 456", "+44 7700 900123"]) expect(isPhone(bad), bad).toBe(false);
  });
  it("asks for the address at home and the school at school", () => {
    expect(Object.keys(check(emptyDetails, "school"))).toEqual(["region", "school", "child", "grade", "name", "phone", "email"]);
    expect(Object.keys(check(emptyDetails, "home"))).toEqual(["street", "suburb", "city", "province", "postcode", "name", "phone", "email"]);
  });
});
