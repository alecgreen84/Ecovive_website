import { MEAL_SHARE, dailyNeeds, formatNutrient, nutrients, readings, type Box, type Child, type Reading, type State } from "@/lib/nutrition";

const words: Record<State, [icon: string, word: string]> = { short: ["↓", "Short"], good: ["✓", "Good"], over: ["!", "Over"] };
const groups = [
  ["macro", "Energy and macronutrients"],
  ["micro", "Vitamins and minerals"],
  ["limit", "Best kept low"],
] as const;

/** Where the target sits along every bar, so that going past it is visible. */
const MARK = 72;

function Row({ r, empty }: { r: Reading; empty: boolean }) {
  const [icon, word] = words[r.state];
  return (
    <li className={empty ? "nutrient" : `nutrient ${r.state}`}>
      <span className="nname">{r.name}</span>
      <span className="nstate">{!empty && <><i aria-hidden="true">{icon}</i>{word}</>}</span>
      <span className="meter" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (r.amount / r.target) * MARK)}%` }} />
        <em style={{ left: `${MARK}%` }} />
      </span>
      <span className="namount">{formatNutrient(r.amount, r)} <small>of {r.group === "limit" && "up to "}{formatNutrient(r.target, r)} {r.unit}</small></span>
    </li>
  );
}

export function Nutrients({ box, child, who }: { box: Box; child: Child; who: string }) {
  const empty = !Object.keys(box).length;
  const all = readings(box, child);
  return (
    <section className="nutrients" aria-labelledby="nutrients">
      <h2 id="nutrients">What&rsquo;s in the box</h2>
      <p>Compared with one school lunch for {who}: a third of the day&rsquo;s needs, with breakfast and dinner bringing the rest. The line on each bar marks the lunch target.</p>
      {groups.map(([group, title]) => (
        <div key={group}>
          <h3>{title}</h3>
          <ul>{all.filter((r) => r.group === group).map((r) => <Row key={r.id} r={r} empty={empty} />)}</ul>
        </div>
      ))}
    </section>
  );
}

/** A short live summary that stays beside the picture on a phone. */
export function Glance({ box, child }: { box: Box; child: Child }) {
  if (!Object.keys(box).length) return <p className="glance">Tap a food to drop it in.</p>;
  const all = readings(box, child);
  const pick = (s: State) => all.filter((r) => r.state === s);
  const over = pick("over");
  return (
    <p className="glance">
      <span className="good"><i aria-hidden="true">✓</i>{pick("good").length} good</span>
      <span className="short"><i aria-hidden="true">↓</i>{pick("short").length} short</span>
      {over.length > 0 && <span className="over"><i aria-hidden="true">!</i>{over.map((r) => r.name).join(", ")} over</span>}
      <a href="#nutrients">See all</a>
    </p>
  );
}

export function DailyNeeds({ child, who }: { child: Child; who: string }) {
  const day = dailyNeeds(child);
  return (
    <details className="needs">
      <summary>Daily needs for {who}</summary>
      <table>
        <thead><tr><th scope="col">Nutrient</th><th scope="col">Whole day</th><th scope="col">This lunch</th></tr></thead>
        <tbody>
          {nutrients.map((n) => {
            const { target } = day[n.id];
            const upTo = n.group === "limit" ? "up to " : n.id === "fat" ? "from " : "";
            return (
              <tr key={n.id}>
                <th scope="row">{n.name}</th>
                <td>{upTo}{formatNutrient(target, n)} {n.unit}</td>
                <td>{upTo}{formatNutrient(target * MEAL_SHARE, n)} {n.unit}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>
        These are recommended daily allowances, or adequate intakes where no allowance is set, from the{" "}
        <a href="https://nap.nationalacademies.org/read/25353/chapter/28" target="_blank" rel="noreferrer">National Academies</a>. Energy is for a moderately active child.
        Sugar in fruit juice counts like added sugar, but sugar in whole fruit does not. Those limits, and the one for saturated fat, follow the <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noreferrer">World Health Organization</a>.
        Vitamin D is left out because these foods hold very little of it.
      </p>
    </details>
  );
}
