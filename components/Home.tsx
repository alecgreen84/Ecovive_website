"use client";
import Link from "next/link";
import { useState } from "react";
import { ideaBox, ideas } from "@/lib/lunchbox";
import { recipes } from "@/lib/recipes";
import { bySource, combine, formatAmount, formatMinutes, nameOf, peopleLabel, priceOf, rand } from "@/lib/scale";
import { setPeople, useStore } from "@/lib/store";
import { Lunchbox } from "./Lunchbox";
import { People } from "./People";
import { Table } from "./Table";

export function Home() {
  const { people, pack } = useStore();
  const [pick, setPick] = useState(0);
  const chosen = recipes[pick];
  const box = bySource(combine([{ recipe: chosen, people }]), "box");

  return (
    <main>
      <section className="paper hero">
        <div>
          <h1>Good dinners for the whole family, at a price that works</h1>
          <p className="lead">Cook from our free recipes. If you want the ingredients too, tell us how many are eating and we pack the dry goods in the right amounts.</p>
          <p className="ask">How many are eating?</p>
          <People value={people} onChange={setPeople} label="How many are eating?" />
          <a className="button" href="#recipes">See this week&rsquo;s recipes</a>
        </div>
        <figure>
          <Table people={people} food={chosen.food} label={`${chosen.name} on a table set for ${peopleLabel(people)}`} />
          <figcaption>
            <div className="tabs" role="group" aria-label="Recipe on the table">
              {recipes.map((r, i) => (
                <button key={r.slug} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>{r.name}</button>
              ))}
            </div>
            <p>In the pack for {peopleLabel(people)}: {box.map((l) => `${formatAmount(l.id, l.buy)} ${nameOf(l.id, l.buy).toLowerCase()}`).join(", ")}.</p>
          </figcaption>
        </figure>
      </section>

      <section className="band" id="recipes">
        <h2>This week&rsquo;s recipes</h2>
        <p className="lead">Free to cook from, with no sign-up. Prices are for the dry ingredients for {peopleLabel(people)}, before delivery.</p>
        <ul className="recipes">
          {recipes.map((r) => {
            const price = priceOf(combine([{ recipe: r, people }]));
            return (
              <li key={r.slug}>
                <Link href={`/recipes/${r.slug}`}>
                  <span className="swatch"><Table people={0} food={r.food} label={`A pot of ${r.name.toLowerCase()}`} /></span>
                  <h3>{r.name}</h3>
                  <p>{r.summary}</p>
                  <p className="facts">
                    <span>{formatMinutes(r.minutes[people - 1])}</span>
                    {r.ahead && <span>{r.ahead}</span>}
                    {r.contains.length > 0 && <span>Contains {r.contains.join(" and ").toLowerCase()}</span>}
                  </p>
                  <p className="price"><b>{rand(price)}</b> about {rand(Math.round(price / people))} each{pack[r.slug] && <em>In your pack for {pack[r.slug]}</em>}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="paper hero lunchpromo">
        <div>
          <h2>Build a school lunchbox with your kids</h2>
          <p className="lead">They fill the box, you see how it compares with what their age needs. Start from one of five ideas or make your own.</p>
          <Link className="button" href="/lunchbox">Build a lunchbox</Link>
        </div>
        <Lunchbox box={ideaBox(ideas[1], 0)} label="A lunchbox filled with meatballs, fruit, veg, crackers and yoghurt, with a bottle of water" />
      </section>

      <section className="milk">
        <img src="/brand/golden-milk.jpg" alt="A hand holding a jar of Ecovive Golden Milk in a kitchen, beside a mug, cinnamon sticks and ground turmeric" width="1024" height="1024" loading="lazy" />
        <div>
          <h2>Golden Milk</h2>
          <p className="lead">Our turmeric latte mix with ginger and cinnamon, in a 150 g jar.</p>
          <p>Stir it into warm milk for a smooth, aromatic cup. We plan to offer it as an extra with your pack. It is not on sale in this preview.</p>
        </div>
      </section>

      <section className="band forest" id="how">
        <h2>How the pack works</h2>
        <ol className="steps">
          <li><h3>Choose your recipes</h3><p>Set the number of people for each one, from 1 to 10. Every amount changes with it.</p></li>
          <li><h3>We pack the dry goods</h3><p>Beans, grains, tins and spices come in one weekly pack, so several dinners share one delivery fee.</p></li>
          <li><h3>You buy the fresh items</h3><p>You get a short list of vegetables to pick up near home, in the amounts you need.</p></li>
          <li><h3>Cook from the card</h3><p>Each recipe comes on a laminated card with a column for every family size, so you can use it again.</p></li>
        </ol>
      </section>
    </main>
  );
}
