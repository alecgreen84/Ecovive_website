"use client";
import { foods, oneTap, type FoodId } from "@/lib/foods";
import { colours, coloursIn, packingNotes, suggestAdditions, suggestRemovals } from "@/lib/lunchbox";
import { readings, type Box, type Child, type Reading } from "@/lib/nutrition";
import { FoodIcon } from "./FoodArt";

const list = new Intl.ListFormat("en-ZA", { type: "conjunction" });
const lower = (r: Reading) => (r.name.startsWith("Vitamin") ? r.name.replace("V", "v") : r.name.toLowerCase());
const names = (rs: Reading[]) => list.format(rs.map(lower));

/** Goes through the finished box and says what could be added or eased off. Advice only. */
export function LunchboxCheck({ box, child, nutFree, onAdd, onRemove }: {
  box: Box; child: Child; nutFree: boolean; onAdd: (id: FoodId) => void; onRemove: (id: FoodId) => void;
}) {
  const all = readings(box, child);
  const short = all.filter((r) => r.state === "short");
  const over = all.filter((r) => r.state === "over");
  const additions = suggestAdditions(box, child, nutFree);
  const removals = suggestRemovals(box, child);
  const has = (section: string) => (Object.keys(box) as FoodId[]).some((id) => foods[id].section === section);
  const missing = [!has("fruit") && "fruit", !has("veg") && "veg"].filter((x) => x !== false);
  const notes = packingNotes(box, { age: child.age, nutFree });

  return (
    <>
      <p className="lead">
        {short.length + over.length === 0
          ? "This box covers everything we check for one school lunch."
          : `${all.length - short.length - over.length} of ${all.length} checks look good.`}
        {short.length > 0 && ` It could use more ${names(short)}.`}
        {over.length > 0 && ` It is over on ${names(over)}.`}
      </p>
      {missing.length > 0 && <p>There is no {missing.join(" or ")} in the box yet.</p>}
      {!has("drink") && <p>There is no drink yet. Water is the best one for every day.</p>}
      {box.fruitJuice && <p>Juice is best as a now-and-then drink. Even 100% juice has about as much sugar as a fizzy drink, so water suits most days.</p>}
      {additions.length > 0 && (
        <>
          <h3>Worth adding</h3>
          <ul className="swaps">
            {additions.map(({ id, helps }) => (
              <li key={id}>
                <FoodIcon id={id} />
                <p><b>{foods[id].name}, {oneTap(id)}</b>Brings {names(helps)}</p>
                <button type="button" className="small" onClick={() => onAdd(id)}>Add<span className="sr"> {foods[id].name}</span></button>
              </li>
            ))}
          </ul>
        </>
      )}
      {removals.length > 0 && (
        <>
          <h3>Could ease off</h3>
          <ul className="swaps">
            {removals.map(({ id, helps }) => (
              <li key={id}>
                <FoodIcon id={id} />
                <p><b>{foods[id].name}</b>Brings the most {names(helps)}</p>
                <button type="button" className="small" onClick={() => onRemove(id)}>Take out {oneTap(id)}<span className="sr"> of {foods[id].name}</span></button>
              </li>
            ))}
          </ul>
        </>
      )}
      {short.length > 0 && additions.length === 0 && <p>Nothing else on the list closes the gap without going over somewhere. Breakfast and dinner can make up the rest.</p>}
      {notes.length > 0 && <><h3>When you pack it</h3><ul className="notes">{notes.map((n) => <li key={n}>{n}</li>)}</ul></>}
      <p className="small-print">This is a guide, not medical advice. Food values are estimates, and breakfast and dinner can make up for a light lunch. For allergies or a special diet, ask a dietitian or your clinic.</p>
    </>
  );
}

/** A small game for children: fill the box with every colour of fruit and veg. */
export function ColourHunt({ box }: { box: Box }) {
  const found = coloursIn(box);
  return (
    <div className="hunt">
      <h2>Colour hunt</h2>
      <p>{found.length === colours.length ? "You found every colour!" : found.length ? `${found.length} of ${colours.length} colours found. Which fruit or veg is next?` : "Kids, can you find a fruit or veg in every colour?"}</p>
      <ul>
        {colours.map((c) => <li key={c} className={found.includes(c) ? `${c} found` : c}><span aria-hidden="true">{found.includes(c) && "★"}</span>{c}<span className="sr">{found.includes(c) ? ", found" : ", not yet"}</span></li>)}
      </ul>
    </div>
  );
}
