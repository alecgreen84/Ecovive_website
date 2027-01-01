"use client";
import { MAX_PEOPLE, MIN_PEOPLE, peopleLabel } from "@/lib/scale";

export function People({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="people" role="group" aria-label={label}>
      <button type="button" aria-label="One fewer person" disabled={value <= MIN_PEOPLE} onClick={() => onChange(value - 1)}>&minus;</button>
      <output aria-live="polite">{peopleLabel(value)}</output>
      <button type="button" aria-label="One more person" disabled={value >= MAX_PEOPLE} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
