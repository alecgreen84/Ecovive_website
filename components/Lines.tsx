import { ingredient } from "@/lib/ingredients";
import { formatAmount, nameOf, type Line } from "@/lib/scale";

/** `exact` shows what the recipe uses. Otherwise the list shows what to pack or buy. */
export function Lines({ lines, exact = false }: { lines: Line[]; exact?: boolean }) {
  return (
    <ul className="lines">
      {lines.map(({ id, needed, buy }) => {
        const shown = exact ? needed : buy;
        const spare = exact && ingredient(id).source === "box" && buy !== needed;
        return (
          <li key={id}>
            <span>
              {nameOf(id, shown)}
              {(ingredient(id).note || spare) && (
                <small>{[ingredient(id).note, spare && `we pack ${formatAmount(id, buy)}`].filter(Boolean).join(", ")}</small>
              )}
            </span>
            <b>{formatAmount(id, shown)}</b>
          </li>
        );
      })}
    </ul>
  );
}
