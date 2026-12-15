import type { Metadata } from "next";
import { StackZoom } from "@/components/StackZoom";
import { site } from "@/content/site";
import { stackTitle } from "@/content/stack";

const title = `${stackTitle} | ${site.name}`;
const description =
  "Zoom out from four transistors to an AI agent. Every layer of computing sits inside the part of the next one it builds, mapped to where I learnt it.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default function StackPage() {
  return <StackZoom />;
}
