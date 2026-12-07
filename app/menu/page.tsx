import type { Metadata } from "next";
import MenuBoard from "./MenuBoard";
import "./menu.css";

export const metadata: Metadata = {
  title: "The Menu",
  description: "From charcoal-grilled inasal to silky pandan flan. Explore the SALOOB Filipino kitchen.",
};

export default function MenuPage() {
  return <div className="market-page scrollbar-hide"><MenuBoard /></div>;
}
