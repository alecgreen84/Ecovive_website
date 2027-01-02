"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type HTMLInputTypeAttribute } from "react";
import { check, provinces, type Errors, type Field } from "@/lib/checkout";
import { addToCart, setDetails, setOrder, takeFromCart, useCart, useOrder } from "@/lib/checkoutStore";
import { blocked, longDate, noticeFor, openDates, plan, settings, shortDate, staleBoxes, suggestDate, type CartBox, type Delivery, type Method, type Slot } from "@/lib/delivery";
import { foods, type FoodId } from "@/lib/foods";
import { DAYS } from "@/lib/lunchbox";
import { setDay, setWeek, useLunchbox } from "@/lib/lunchboxStore";
import { entries, type Box } from "@/lib/nutrition";
import { boxPrice, rands, weekPrice } from "@/lib/prices";
import { Calendar } from "./Calendar";
import { Lunchbox } from "./Lunchbox";

const list = new Intl.ListFormat("en-ZA", { type: "conjunction" });
const contents = (box: Box) => entries(box).map(([id, n]) => `${foods[id].name}, ${foods[id].unit(n)}`).join("; ");
const names = (ids: FoodId[]) => list.format(ids.map((id) => foods[id].name.toLowerCase()));
const boxCount = (n: number) => `${n} ${n === 1 ? "lunchbox" : "lunchboxes"}`;

export function CheckoutView() {
  const cart = useCart();
  const { week } = useLunchbox();
  if (!cart.length) {
    const built = week.some((b) => entries(b).length);
    return (
      <main className="band empty">
        <h1>Your lunchbox cart is empty</h1>
        <p className="lead">{built ? "You have boxes in the builder. Choose one day or the whole week to check out." : "Build a box for one day or the whole week, then check it out here."}</p>
        <Link className="button" href="/lunchbox#builder">{built ? "Back to my lunchboxes" : "Build a lunchbox"}</Link>
      </main>
    );
  }
  // Only the browser gets here, because the cart is empty while the page is built. So reading the clock is safe.
  return <Checkout cart={cart} now={Date.now()} />;
}

function Checkout({ cart, now }: { cart: CartBox[]; now: number }) {
  const { method, slot: slots, date: picked, split, details } = useOrder();
  const [reviewing, setReviewing] = useState(false);
  const [tried, setTried] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  const days = cart.map((b) => b.day);
  const slot = settings.slots[method].find((s) => s.id === slots[method]) ?? settings.slots[method][0];
  const date = picked && !blocked(picked, now, days, method, slot) ? picked : suggestDate(now, days, method, slot);
  const deliveries = date ? plan(cart, date, method, slot, split) : [];
  const [firstOpen] = openDates(now, days, method, slot);
  const errors = check(details, method);

  function show(review: boolean) {
    setReviewing(review);
    window.scrollTo({ top: 0 });
  }
  const shown = useRef(reviewing);
  useEffect(() => {
    if (shown.current !== reviewing) heading.current?.focus({ preventScroll: true });
    shown.current = reviewing;
  }, [reviewing]);

  function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    const [first] = Object.keys(errors);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    else if (date) show(true);
  }

  if (reviewing && date && !Object.keys(errors).length) {
    return <Review heading={heading} cart={cart} deliveries={deliveries} method={method} slot={slot} onBack={() => show(false)} />;
  }

  return (
    <main className="band checkout">
      <h1 ref={heading} tabIndex={-1}>Check out your lunchboxes</h1>
      <p className="lead">{boxCount(cart.length)} in your cart. Orders aren&rsquo;t open yet, so you can try this out, but no order will be placed.</p>
      <form ref={form} noValidate onSubmit={submit}>
        <CartList cart={cart} />

        <section>
          <h2>Where should we deliver?</h2>
          <fieldset className="choices">
            <legend className="sr">Delivery place</legend>
            <Choice name="method" checked={method === "school"} onChange={() => setOrder({ method: "school" })} title="To school, on the day" text="Each box arrives on the day it is eaten." />
            <Choice name="method" checked={method === "home"} onChange={() => setOrder({ method: "home" })} title="To my address" text={cart.length > 1 ? "All the boxes together, or in more than one delivery." : "The box comes to you."} />
          </fieldset>
          {method === "school" ? (
            <div className="fields">
              <SelectInput name="region" label="Province" errors={tried ? errors : {}} />
              <Input name="school" label="School" errors={tried ? errors : {}} />
              <Input name="child" label="Child’s first name" hint="So the school knows whose box it is." errors={tried ? errors : {}} />
              <Input name="grade" label="Grade or class" errors={tried ? errors : {}} />
            </div>
          ) : (
            <div className="fields">
              <Input name="street" label="Street address" auto="address-line1" errors={tried ? errors : {}} />
              <Input name="unit" label="Complex or unit (optional)" auto="address-line2" errors={{}} />
              <Input name="suburb" label="Suburb" auto="address-level3" errors={tried ? errors : {}} />
              <Input name="city" label="City or town" auto="address-level2" errors={tried ? errors : {}} />
              <SelectInput name="province" label="Province" auto="address-level1" errors={tried ? errors : {}} />
              <Input name="postcode" label="Postal code" auto="postal-code" mode="numeric" errors={tried ? errors : {}} />
              <Input name="note" label="Note for the driver (optional)" hint="Such as a gate or a landmark." errors={{}} />
            </div>
          )}
        </section>

        <section>
          <h2>When should it arrive?</h2>
          <fieldset className="choices slots">
            <legend>Delivery time</legend>
            {settings.slots[method].map((s) => (
              <Choice key={s.id} name="slot" checked={s.id === slot.id} onChange={() => setOrder({ slot: { ...slots, [method]: s.id } })} title={s.name} text={`${s.time}${method === "home" && !s.sameDay ? ", for lunch from the next school day" : ""}`} />
            ))}
          </fieldset>
          <div className="when">
            <div>
              <h3>{cart.length > 1 ? "First delivery" : "Delivery date"}</h3>
              <Calendar key={method} now={now} days={days} method={method} slot={slot} value={date} also={deliveries.map((d) => d.date)} onPick={(d) => setOrder({ date: d })} />
              <p className="small-print">We need {noticeFor(cart.length)} hours&rsquo; notice for {cart.length > 1 ? "more than one box" : "one box"}.{firstOpen && ` The first date we can make at this time of day is ${shortDate(firstOpen)}.`} Grey dates can&rsquo;t be chosen{method === "school" && ", including public school holidays"}.</p>
            </div>
            <div aria-live="polite">
              <h3>What arrives when</h3>
              {date ? <Schedule deliveries={deliveries} slot={slot} /> : <p>There is no open date for these boxes in the next {settings.weeksAhead} weeks. Try fewer boxes.</p>}
            </div>
          </div>
          {method === "home" && date && <FreshCheck cart={cart} date={date} slot={slot} deliveries={deliveries} split={split} />}
        </section>

        <section>
          <h2>How can we reach you?</h2>
          <p>Your details stay on this page and disappear when you close it. We don&rsquo;t save them or send them anywhere yet.</p>
          <div className="fields">
            <Input name="name" label="Your name" auto="name" errors={tried ? errors : {}} />
            <Input name="phone" label="Mobile number" auto="tel" type="tel" errors={tried ? errors : {}} />
            <Input name="email" label="Email" auto="email" type="email" errors={tried ? errors : {}} />
          </div>
        </section>

        {tried && Object.keys(errors).length > 0 && <p className="error" role="alert">Some details are missing or need fixing. They are marked above.</p>}
        <button className="button" disabled={!date}>Review my order</button>
      </form>
    </main>
  );
}

function CartList({ cart }: { cart: CartBox[] }) {
  const { week } = useLunchbox();
  const others = DAYS.map((_, i) => i).filter((i) => entries(week[i]).length && !cart.some((b) => b.day === i));
  return (
    <section>
      <h2>Your boxes</h2>
      <ul className="cart">
        {cart.map(({ day, box }) => (
          <li key={day}>
            <Lunchbox box={box} label={`${DAYS[day]}’s lunchbox`} />
            <div><h3>{DAYS[day]}&rsquo;s box</h3><p>{names(entries(box).map(([id]) => id))}</p><Price box={box} /></div>
            <div className="acts">
              <Link className="small" href="/lunchbox#builder" onClick={() => setDay(day)}>Change<span className="sr"> {DAYS[day]}&rsquo;s box</span></Link>
              <button type="button" className="quiet" onClick={() => takeFromCart(day)}>Remove<span className="sr"> {DAYS[day]}&rsquo;s box</span></button>
            </div>
          </li>
        ))}
      </ul>
      <Total cart={cart} />
      {others.length > 0 && (
        <div className="others">
          <p>Also built this week:</p>
          {others.map((i) => <button key={i} type="button" className="small" onClick={() => addToCart(i)}>Add {DAYS[i]}&rsquo;s box</button>)}
        </div>
      )}
    </section>
  );
}

function Price({ box }: { box: Box }) {
  const price = boxPrice(box);
  return price === null ? null : <b className="boxprice">{rands(price)}</b>;
}
function Total({ cart }: { cart: CartBox[] }) {
  const total = weekPrice(cart.map((b) => b.box));
  return total === null ? null : <p className="carttotal"><b>{rands(total)}</b> for {boxCount(cart.length)}, before delivery</p>;
}

function Schedule({ deliveries, slot }: { deliveries: Delivery[]; slot: Slot }) {
  return (
    <ol className="schedule">
      {deliveries.map((d) => (
        <li key={d.date}>
          <b>{longDate(d.date)}, {slot.time}</b>
          <ul>{d.boxes.map((b) => <li key={b.day}>{DAYS[b.day]}&rsquo;s box{b.lunch === d.date ? ", for lunch that day" : `, for lunch on ${shortDate(b.lunch)}`}</li>)}</ul>
        </li>
      ))}
    </ol>
  );
}

/** Looks for food that would be past its best by lunch day, and offers ways round it. Advice only. */
function FreshCheck({ cart, date, slot, deliveries, split }: { cart: CartBox[]; date: string; slot: Slot; deliveries: Delivery[]; split: boolean }) {
  const { week } = useLunchbox();
  const [before, setBefore] = useState<Box[] | null>(null);
  const late = staleBoxes(deliveries);
  const inTrips = plan(cart, date, "home", slot, true);
  const splitHelps = !split && inTrips.length > deliveries.length;

  function takeOut() {
    setBefore(week);
    setWeek(week.map((box, day) => {
      const gone = late.find((b) => b.day === day)?.stale ?? [];
      return Object.fromEntries(entries(box).filter(([id]) => !gone.includes(id)));
    }));
  }

  return (
    <div role="status">
      {late.length > 0 && (
        <div className="fresh">
          <h3>Some fresh food won&rsquo;t last until lunch day</h3>
          <ul className="notes">{late.map((b) => <li key={b.day}><b>{DAYS[b.day]}&rsquo;s box, {shortDate(b.lunch)}:</b> {names(b.stale)}</li>)}</ul>
          <p>{splitHelps ? `We suggest ${inTrips.length} deliveries: ${list.format(inTrips.map((d) => shortDate(d.date)))}. More deliveries may cost more. You can also take the fresh food out of the later boxes.` : "You can take it out, pick a later date, or have each box delivered to school on the day."}</p>
          <div className="acts">
            {splitHelps && <button type="button" className="small strong" onClick={() => setOrder({ split: true })}>Split into {inTrips.length} deliveries</button>}
            <button type="button" className="small" onClick={takeOut}>Take out the fresh food listed</button>
            <button type="button" className="small" onClick={() => setOrder({ method: "school" })}>Deliver to school each day</button>
          </div>
        </div>
      )}
      {late.length === 0 && before && (
        <div className="fresh ok">
          <p>We took out the food that wouldn&rsquo;t last. Use Change next to a box to add something that keeps, such as an apple, crackers or cheese.</p>
          <button type="button" className="small" onClick={() => { setWeek(before); setBefore(null); }}>Put it back</button>
        </div>
      )}
      {split && deliveries.length > 1 && (
        <div className="fresh ok">
          <p>Your boxes come in {deliveries.length} deliveries, so the fresh food lasts until lunch.</p>
          <button type="button" className="small" onClick={() => setOrder({ split: false })}>Use one delivery</button>
        </div>
      )}
      {late.length === 0 && !before && deliveries.length === 1 && <p className="fresh ok">Everything in {cart.length === 1 ? "this box" : "these boxes"} keeps until lunch day in a fridge.</p>}
    </div>
  );
}

function Review({ heading, cart, deliveries, method, slot, onBack }: {
  heading: React.RefObject<HTMLHeadingElement | null>; cart: CartBox[]; deliveries: Delivery[]; method: Method; slot: Slot; onBack: () => void;
}) {
  const { details: d } = useOrder();
  const { nutFree } = useLunchbox();
  const late = staleBoxes(deliveries);
  const where = method === "school"
    ? [`${d.school}, ${d.region}`, `For ${d.child}, ${d.grade}`]
    : [[d.unit, d.street].filter(Boolean).join(", "), `${d.suburb}, ${d.city}, ${d.postcode}`, d.province, d.note && `Note: ${d.note}`];
  return (
    <main className="band checkout review">
      <h1 ref={heading} tabIndex={-1}>Review your order</h1>
      <section>
        <h2>{boxCount(cart.length)}</h2>
        <ul className="lines">{cart.map(({ day, box }) => <li key={day}><span><b>{DAYS[day]}&rsquo;s box</b><small>{contents(box)}</small></span><Price box={box} /></li>)}</ul>
        <Total cart={cart} />
        {nutFree && <p>Packed for a nut-free school.</p>}
      </section>
      <div className="split">
        <section>
          <h2>{deliveries.length === 1 ? "Delivery" : `${deliveries.length} deliveries`}</h2>
          <Schedule deliveries={deliveries} slot={slot} />
          {late.length > 0 && <p className="tip">Some fresh food may not last until lunch: {late.map((b) => `${names(b.stale)} in ${DAYS[b.day]}’s box`).join("; ")}.</p>}
        </section>
        <section>
          <h2>{method === "school" ? "To school" : "To your address"}</h2>
          {where.filter(Boolean).map((line) => <p key={line}>{line}</p>)}
          <h3>Contact</h3>
          <p>{d.name}</p><p>{d.phone}</p><p>{d.email}</p>
        </section>
      </div>
      <section className="fresh">
        <h2>Payment is coming soon</h2>
        <p>This is as far as the checkout goes for now. No order has been placed, and your details have not been saved or sent to us. {weekPrice(cart.map((b) => b.box)) === null && "Prices will show here when orders open."}</p>
      </section>
      <button type="button" className="button plain" onClick={onBack}>Change something</button>
    </main>
  );
}

function Choice({ name, checked, onChange, title, text }: { name: string; checked: boolean; onChange: () => void; title: string; text: string }) {
  return (
    <label className="choice">
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <span><b>{title}</b>{text}</span>
    </label>
  );
}

interface FieldProps { name: Field; label: string; hint?: string; auto?: string; errors: Errors }

function describedBy({ name, hint, errors }: FieldProps) {
  return [hint && `${name}-hint`, errors[name] && `${name}-error`].filter(Boolean).join(" ") || undefined;
}
function Help({ name, hint, errors }: FieldProps) {
  return <>{hint && <small id={`${name}-hint`}>{hint}</small>}{errors[name] && <small className="error" id={`${name}-error`}>{errors[name]}</small>}</>;
}
function Input(props: FieldProps & { type?: HTMLInputTypeAttribute; mode?: "numeric" }) {
  const { name, label, auto = "off", type = "text", mode, errors } = props;
  const value = useOrder().details[name];
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} inputMode={mode} autoComplete={auto} maxLength={120} value={value} aria-invalid={Boolean(errors[name])} aria-describedby={describedBy(props)} onChange={(e) => setDetails({ [name]: e.target.value })} />
      <Help {...props} />
    </div>
  );
}
function SelectInput(props: FieldProps) {
  const { name, label, auto = "off", errors } = props;
  const value = useOrder().details[name];
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} autoComplete={auto} value={value} aria-invalid={Boolean(errors[name])} aria-describedby={describedBy(props)} onChange={(e) => setDetails({ [name]: e.target.value })}>
        <option value="">Choose one</option>
        {provinces.map((p) => <option key={p}>{p}</option>)}
      </select>
      <Help {...props} />
    </div>
  );
}
