import type { Metadata } from "next";
import { CheckoutView } from "@/components/CheckoutView";

export const metadata: Metadata = {
  title: "Check out your lunchboxes",
  description: "Choose where and when your lunchboxes arrive.",
};
export default function Page() { return <CheckoutView />; }
