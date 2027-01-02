"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { foodIds, foods, oneTap, type FoodId, type SectionId } from "@/lib/foods";
import { DAYS, NUTS_FROM_AGE, add, allowed, ideaBox, ideas, remove, sectionIds, sections, shoppingList } from "@/lib/lunchbox";
import { setCartDays } from "@/lib/checkoutStore";
import { setBox, setChild, setDay, setWeek, useLunchbox } from "@/lib/lunchboxStore";
import { boxPrice, rands, weekPrice } from "@/lib/prices";
import { MAX_AGE, MIN_AGE, SEX_MATTERS_FROM, bandOf, entries, type Box } from "@/lib/nutrition";
import { FoodIcon } from "./FoodArt";
import { Lunchbox } from "./Lunchbox";
import { ColourHunt, LunchboxCheck } from "./LunchboxCheck";
import { DailyNeeds, Glance, Nutrients } from "./Nutrients";

const ages = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i);
const describe = (box: Box) => entries(box).map(([id, n]) => `${foods[id].name}, ${foods[id].unit(n)}`).join("; ");

export function LunchboxView() {
  const { age, sex, nutFree, day, week } = useLunchbox();
  const [section, setSection] = useState<SectionId>("main");
  const [message, setMessage] = useState("");
  const [checked, setChecked] = useState(false);
  const checkHeading = useRef<HTMLHeadingElement>(null);
  const box = week[day];
  const empty = !entries(box).length;
  const child = { age, sex };
  const rules = { age, nutFree };
  const who = `${[8, 11, 18].includes(age) ? "an" : "a"} ${age}-year-old ${sex}`;
  const started = DAYS.map((_, i) => i).filter((i) => entries(week[i]).length > 0);
  const price = boxPrice(box);
  const total = weekPrice(started.map((i) => week[i]));
  const shopping = shoppingList(week);

  useEffect(() => { if (checked) checkHeading.current?.focus(); }, [checked]);

  function putIn(id: FoodId) {
    const next = add(box, id);
    if (!next) return setMessage(`The ${sections[foods[id].section].name.toLowerCase()} section is full. Tap something in the picture to take it out first.`);
    setBox(next);
    setMessage(`${foods[id].name}: ${oneTap(id)} added.`);
  }
  function takeOut(id: FoodId) {
    setBox(remove(box, id));
    setMessage(`${foods[id].name}: ${oneTap(id)} taken out.`);
  }
  function changeDay(i: number) {
    setDay(i);
    setChecked(false);
    setMessage("");
  }
  function changeChild(change: Parameters<typeof setChild>[0]) {
    const next = { ...rules, ...change };
    const dropped = week.some((b) => entries(b).some(([id]) => !allowed(id, next)));
    setChild(change);
    setMessage(dropped ? "We took the nuts out of this week’s boxes." : "");
  }
  function startFrom(next: Box, name: string) {
    setBox(next);
    setChecked(false);
    setMessage(`${name} is in ${DAYS[day]}’s box. Change anything you like.`);
    document.getElementById("builder")?.scrollIntoView();
  }

  const shareText = `School lunchbox shopping list:\n${shopping.map(([id, n]) => `- ${foods[id].name}: ${foods[id].unit(n)}`).join("\n")}`;

  return (
    <main>
      <section className="paper lunchhead">
        <div>
          <h1>Build a school lunchbox together</h1>
          <p className="lead">Pick your child&rsquo;s age, then let them fill the box. You&rsquo;ll see how it compares with what one school lunch should bring.</p>
        </div>
        <form className="child" onSubmit={(e) => e.preventDefault()}>
          <label>Age
            <select value={age} onChange={(e) => changeChild({ age: Number(e.target.value) })}>
              {ages.map((a) => <option key={a} value={a}>{a} years</option>)}
            </select>
          </label>
          <label>Needs for
            <select value={sex} aria-describedby={age < SEX_MATTERS_FROM ? "same" : undefined} onChange={(e) => changeChild({ sex: e.target.value === "boy" ? "boy" : "girl" })}>
              <option value="girl">A girl</option>
              <option value="boy">A boy</option>
            </select>
          </label>
          <label className="tick"><input type="checkbox" checked={nutFree} onChange={(e) => changeChild({ nutFree: e.target.checked })} /> Nut-free school</label>
          {age < SEX_MATTERS_FROM && <p id="same">We use the same targets for girls and boys until age {SEX_MATTERS_FROM}.</p>}
        </form>
      </section>

      <div className="band builder" id="builder">
        <div className="build">
          <div className="tabs days" role="group" aria-label="Day">
            {DAYS.map((d, i) => (
              <button key={d} type="button" aria-pressed={i === day} onClick={() => changeDay(i)}>
                <span className="long">{d}</span><span className="brief" aria-hidden="true">{d.slice(0, 3)}</span>
                {entries(week[i]).length > 0 && <span className="dot"><span className="sr">, box started</span></span>}
              </button>
            ))}
          </div>

          <div className="boxwrap">
            <Lunchbox box={box} label={empty ? `${DAYS[day]}’s lunchbox, empty` : `${DAYS[day]}’s lunchbox: ${describe(box)}`} onRemove={takeOut} onSection={setSection} />
            <Glance box={box} child={child} />
          </div>
          {price !== null && <p className="daycost"><b>{rands(price)}</b> for {DAYS[day]}&rsquo;s box{started.length > 1 && total !== null && `, ${rands(total)} for all ${started.length} boxes`}</p>}
          <p className="said" role="status">{message}</p>

          <div className="tabs" role="group" aria-label="Kind of food">
            {sectionIds.map((id) => <button key={id} type="button" aria-pressed={id === section} onClick={() => setSection(id)}>{sections[id].name}</button>)}
          </div>
          <ul className="foods">
            {foodIds.filter((id) => foods[id].section === section).map((id) => {
              const n = box[id] ?? 0;
              const ok = allowed(id, rules);
              return (
                <li key={id}>
                  <button type="button" className="food" disabled={!ok} onClick={() => putIn(id)}>
                    <FoodIcon id={id} />
                    <b>{foods[id].name}</b>
                    <small>{ok ? `Add ${oneTap(id)}` : nutFree ? "Contains nuts" : `From age ${NUTS_FROM_AGE}`}</small>
                  </button>
                  {n > 0 && (
                    <button type="button" className="less" onClick={() => takeOut(id)}>
                      <span aria-hidden="true">&minus;</span><span className="sr">Take out {oneTap(id)} of {foods[id].name}. </span>{foods[id].unit(n)}<span className="sr"> in the box</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="done">
            <button type="button" className="button" disabled={empty} onClick={() => { setChecked(true); checkHeading.current?.focus(); }}>Check this lunchbox</button>
            {!empty && <button type="button" className="quiet" onClick={() => { setBox({}); setChecked(false); setMessage(`${DAYS[day]}’s box is empty again.`); }}>Empty the box</button>}
          </div>
          {started.length > 0 && (
            <section className="order">
              <h2>Happy with it?</h2>
              <p>Check out one day, or every box you have built this week.</p>
              <div>
                {!empty && <Link className={started.length > 1 ? "button plain" : "button"} href="/checkout" onClick={() => setCartDays([day])}>Check out {DAYS[day]}&rsquo;s box</Link>}
                {(started.length > 1 || empty) && <Link className="button" href="/checkout" onClick={() => setCartDays(started)}>{started.length === 1 ? `Check out ${DAYS[started[0]]}’s box` : started.length === DAYS.length ? "Check out the whole week" : `Check out all ${started.length} boxes`}</Link>}
              </div>
            </section>
          )}
          {checked && !empty && (
            <section className="check">
              <h2 ref={checkHeading} tabIndex={-1}>How {DAYS[day]}&rsquo;s box looks</h2>
              <LunchboxCheck box={box} child={child} nutFree={nutFree} onAdd={putIn} onRemove={takeOut} />
            </section>
          )}
        </div>

        <aside>
          <Nutrients box={box} child={child} who={who} />
          <DailyNeeds child={child} who={who} />
          <ColourHunt box={box} />
        </aside>
      </div>

      <section className="paper">
        <h2>Ideas for the week</h2>
        <p className="lead">Five boxes with amounts for {who}, all without nuts. Use one as it is, or start from it and change it.</p>
        <button type="button" className="button plain" onClick={() => { setWeek(ideas.map((i) => ideaBox(i, bandOf(age)))); changeDay(0); setMessage("Your week is filled. Pick a day to change its box."); document.getElementById("builder")?.scrollIntoView(); }}>Fill my whole week</button>
        <ul className="ideas">
          {ideas.map((idea) => {
            const b = ideaBox(idea, bandOf(age));
            return (
              <li key={idea.name}>
                <Lunchbox box={b} label={`${idea.name}: ${describe(b)}`} />
                <h3>{idea.name}</h3>
                <p>{entries(b).map(([id]) => foods[id].name.toLowerCase()).join(", ")}</p>
                <button type="button" className="small" onClick={() => startFrom(b, idea.name)}>Put in {DAYS[day]}&rsquo;s box</button>
              </li>
            );
          })}
        </ul>
      </section>

      {shopping.length > 0 && (
        <section className="band">
          <h2>Shopping list for the week</h2>
          <p className="lead">Everything in the boxes you have started, added up for one child.</p>
          <ul className="lines shop">{shopping.map(([id, n]) => <li key={id}><span>{foods[id].name}</span><b>{foods[id].unit(n)}</b></li>)}</ul>
          <a className="button plain" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">Send this list on WhatsApp</a>
        </section>
      )}
    </main>
  );
}
