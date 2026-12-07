import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import "./masthead.css";

export default function SiteMasthead({current, children}: {
  current: "home" | "menu" | "reservations";
  children?: ReactNode;
}) {
  const atHome = current === "home";
  return <header className="masthead home-header">
    <a className="home-brand" href={atHome ? "#home" : "/"} aria-label="SALOOB home">
      <Image src="/saloob_icon.svg" alt="" width={46} height={30}/>
      <span className="home-brand-mask"><span className="home-brand-word">saloob.</span></span>
    </a>
    <nav className="mast-links" aria-label="Main pages">
      <a aria-current={atHome ? "page" : undefined} href={atHome ? "#home" : "/"}>Home</a>
      <Link aria-label="The menu" aria-current={current === "menu" ? "page" : undefined} href="/menu">
        <span className="mast-link-full">The menu</span><span className="mast-link-short" aria-hidden="true">Menu</span>
      </Link>
      <a href={atHome ? "#story" : "/#story"}>Our story</a>
    </nav>
    <div className="mast-actions">
      <Link className="mast-book" href="/reservations" aria-current={current === "reservations" ? "page" : undefined}>Book a table <ArrowUpRight size={16}/></Link>
      {children}
    </div>
  </header>;
}

