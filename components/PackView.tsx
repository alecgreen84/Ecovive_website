"use client";
import Link from "next/link";
import { DELIVERY, bySource, combine, formatAmount, nameOf, packItems, peopleLabel, priceOf, rand } from "@/lib/scale";
import { removeFromPack, setInPack, useStore } from "@/lib/store";
import { Lines } from "./Lines";
import { People } from "./People";

export function PackView() {
  const items = packItems(useStore().pack);
  if (!items.length) {
    return (
      <main className="band empty">
        <h1>Your pack is empty</h1>
        <p className="lead">Pick a recipe and set how many are eating. The ingredients will show up here.</p>
        <Link className="button" href="/#recipes">See this week&rsquo;s recipes</Link>
      </main>
    );
  }
  const lines = combine(items);
  const fresh = bySource(lines, "fresh");
  const goods = priceOf(lines);
  const servings = items.reduce((n, i) => n + i.people, 0);
  const list = `Fresh items to buy:\n${fresh.map((l) => `- ${nameOf(l.id, l.buy)}: ${formatAmount(l.id, l.buy)}`).join("\n")}`;

  return (
    <main>
      <div className="band">
        <h1>Your pack</h1>
        <ul className="packed">
          {items.map(({ recipe, people }) => (
            <li key={recipe.slug}>
              <Link href={`/recipes/${recipe.slug}`}>{recipe.name}</Link>
              <People value={people} onChange={(n) => setInPack(recipe.slug, n)} label={`People eating ${recipe.name}`} />
              <button className="quiet" type="button" onClick={() => removeFromPack(recipe.slug)}>Remove<span className="sr"> {recipe.name}</span></button>
            </li>
          ))}
        </ul>
      </div>
      <div className="band split packlists">
        <section>
          <h2>We deliver</h2>
          <p>Shared ingredients are added together, so recipes can use the same tin.</p>
          <Lines lines={bySource(lines, "box")} />
        </section>
        <section>
          <h2>You buy fresh</h2>
          <p>Pick these up near home. They are not in the price.</p>
          <Lines lines={fresh} />
          <a className="button plain" href={`https://wa.me/?text=${encodeURIComponent(list)}`} target="_blank" rel="noreferrer">Send this list on WhatsApp</a>
        </section>
      </div>
      <section className="paper total">
        <div>
          <h2>{rand(goods + DELIVERY)} in total</h2>
          <p>That is about {rand(Math.round((goods + DELIVERY) / servings))} a serving for {servings} {servings === 1 ? "serving" : "servings"}, with delivery. Sample prices.</p>
        </div>
        <dl>
          <div><dt>Dry goods for {items.length === 1 ? peopleLabel(items[0].people) : `${items.length} recipes`}</dt><dd>{rand(goods)}</dd></div>
          <div><dt>Delivery, one fee for the whole pack</dt><dd>{rand(DELIVERY)}</dd></div>
        </dl>
        <p className="closed">Checkout is not open in this preview.</p>
      </section>
    </main>
  );
}
