import type { Metadata } from "next";
import { LunchboxView } from "@/components/LunchboxView";

export const metadata: Metadata = {
  title: "Lunchbox builder",
  description: "Build a school lunchbox with your child and see how it compares with what their age group needs.",
};
export default function Page() { return <LunchboxView />; }
