"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";

export function Header() {
  const count = Object.keys(useStore().pack).length;
  return (
    <header className="top">
      <p className="notice">Preview with sample recipes and sample prices. Orders are not open yet.</p>
      <div className="bar">
        <Link className="logo" href="/">Ecovive</Link>
        <nav aria-label="Main">
          <Link href="/#recipes">Recipes</Link>
          <Link href="/#how">How it works</Link>
          <Link className="packlink" href="/pack">Your pack{count > 0 && <b>{count}<span className="sr"> {count === 1 ? "recipe" : "recipes"}</span></b>}</Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="band foot">
      <p className="logo">Ecovive</p>
      <p>Good food for the whole family, at a price that works.</p>
    </footer>
  );
}
