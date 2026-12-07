import type { Metadata } from "next";
import SiteMasthead from "@/components/SiteMasthead";
import MenuBoard from "./MenuBoard";
import "./menu.css";

export const metadata: Metadata = {
  title: "The menu",
  description: "From charcoal-grilled inasal to silky pandan flan. Explore the SALOOB kitchen and order your Filipino favorites for pickup.",
};

export default function MenuPage() {
  return <div className="market-page"><SiteMasthead current="menu" /><MenuBoard /></div>;
}
