import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/gabarito";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "./globals.css";
import { Footer, Header } from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "Ecovive", template: "%s | Ecovive" },
  description: "Free family dinner recipes, with dry ingredients packed for the number of people eating.",
  // Preview only. Remove when the shop opens.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-ZA"><body><Header />{children}<Footer /></body></html>;
}
