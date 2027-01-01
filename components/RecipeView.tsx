"use client";
import Link from "next/link";
import { useState } from "react";
import type { Recipe } from "@/lib/recipes";
import { bySource, combine, formatMinutes, peopleLabel, priceOf, rand } from "@/lib/scale";
import { setInPack, setPeople, useStore } from "@/lib/store";
import { Lines } from "./Lines";
import { People } from "./People";
import { Table } from "./Table";

export function RecipeView({ recipe }: { recipe: Recipe }) {
  const store = useStore();
  const packed = store.pack[recipe.slug];
  const [chosen, setChosen] = useState<number | null>(null);
  const people = chosen ?? packed ?? store.people;
  const lines = combine([{ recipe, people }]);
  const price = priceOf(lines);

  return (
    <main>
      <section className="paper recipehead">
        <div>
          <p><Link href="/#recipes">All recipes</Link></p>
          <h1>{recipe.name}</h1>
          <p className="lead">{recipe.summary}</p>
          <p className="facts">
            <span>{formatMinutes(recipe.minutes[people - 1])} for {peopleLabel(people)}</span>
            {recipe.ahead && <span>{recipe.ahead}</span>}
          </p>
          <p className="ask">How many are eating?</p>
          <People value={people} onChange={(n) => { setChosen(n); setPeople(n); }} label="How many are eating?" />
        </div>
        <Table people={people} food={recipe.food} label={`A table set for ${peopleLabel(people)}`} />
      </section>

      <div className="band split">
        <section>
          <h2>Ingredients for {peopleLabel(people)}</h2>
          <h3>Dry goods, in the pack</h3>
          <Lines exact lines={bySource(lines, "box")} />
          <h3>Fresh, to buy near home</h3>
          <Lines exact lines={bySource(lines, "fresh")} />
          <h3>From your kitchen</h3>
          <Lines exact lines={bySource(lines, "kitchen")} />
          <div className="buy">
            <p><b>{rand(price)}</b> for the dry goods, about {rand(Math.round(price / people))} each before delivery. Sample price.</p>
            {packed === undefined
              ? <button className="button" type="button" onClick={() => setInPack(recipe.slug, people)}>Add to pack for {people}</button>
              : packed !== people
                ? <button className="button" type="button" onClick={() => setInPack(recipe.slug, people)}>Change pack from {packed} to {people}</button>
                : <Link className="button" href="/pack">In your pack for {packed}. View pack</Link>}
          </div>
        </section>
        <section>
          <h2>Method</h2>
          <ol className="method">{recipe.method.map((step) => <li key={step}>{step}</li>)}</ol>
          {people >= 7 && <p className="tip">For {people} people, use your largest pot or split the food between two.</p>}
          <h3>Allergens</h3>
          <p>{recipe.contains.length ? `Contains ${recipe.contains.join(" and ").toLowerCase()}.` : "No common allergens in the listed ingredients."} {recipe.allergenNote} Final details will come from supplier labels.</p>
          <h3>Salt, sugar and fibre</h3>
          <p>These amounts will be added once a dietitian has checked the recipe. This is a sample and has not been test-cooked yet.</p>
        </section>
      </div>
    </main>
  );
}
