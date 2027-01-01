import type { Metadata } from "next";
import { PackView } from "@/components/PackView";

export const metadata: Metadata = { title: "Your pack" };
export default function Page() { return <PackView />; }
