"use client";
import { useState } from "react";
import { addDays, blocked, blockedText, longDate, monthGrid, monthName, settings, todayInSA, type Method, type Slot } from "@/lib/delivery";

const headings = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Pick a delivery date. Dates we can't make are grey. `also` marks later deliveries in the same order. */
export function Calendar({ now, days, method, slot, value, also, onPick }: {
  now: number; days: number[]; method: Method; slot: Slot; value: string | null; also: string[]; onPick: (date: string) => void;
}) {
  const [turned, setTurned] = useState<string | null>(null);
  const today = todayInSA(now);
  const first = today.slice(0, 7);
  const last = addDays(today, settings.weeksAhead * 7).slice(0, 7);
  const month = turned ?? value?.slice(0, 7) ?? first;
  const turn = (by: number) => setTurned(addDays(`${month}-01`, by).slice(0, 7));

  return (
    <div className="calendar" role="group" aria-label="Delivery date">
      <div className="month">
        <button type="button" disabled={month <= first} onClick={() => turn(-1)}><span aria-hidden="true">&lsaquo;</span><span className="sr">Month before</span></button>
        <b aria-live="polite">{monthName(`${month}-01`)}</b>
        <button type="button" disabled={month >= last} onClick={() => turn(31)}><span aria-hidden="true">&rsaquo;</span><span className="sr">Next month</span></button>
      </div>
      <div className="dates">
        {headings.map((h) => <small key={h} aria-hidden="true">{h}</small>)}
        {monthGrid(month).map((date, i) => {
          if (!date) return <span key={i} />;
          const why = blocked(date, now, days, method, slot);
          const later = date !== value && also.includes(date);
          return (
            <button key={date} type="button" disabled={why !== null} aria-pressed={date === value} className={later ? "later" : undefined}
              title={why ? blockedText[why] : undefined}
              aria-label={`${longDate(date)}${why ? `, ${blockedText[why]}` : later ? ", later delivery" : ""}`}
              onClick={() => onPick(date)}>{Number(date.slice(8))}</button>
          );
        })}
      </div>
    </div>
  );
}
