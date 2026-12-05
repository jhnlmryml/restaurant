"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { type RefObject, useRef } from "react";
import { useNavigationController } from "./useNavigationController";
import "./site-header.css";
import { PremiumButton } from "./ui/premiumbutton";

const routes = [
  { href: "#home", label: "Home" },
  { href: "#menu", label: "Menu" },
  { href: "#story", label: "Our story" },
  { href: "#dining", label: "Private dining" },
  { href: "#visit", label: "Visit" },
];

export default function SiteHeader({
  homeRef,
  ready,
}: {
  homeRef: RefObject<HTMLDivElement | null>;
  ready: boolean;
}) {
  const navigationRef = useRef<HTMLDivElement>(null);
  const { toggle } = useNavigationController(navigationRef, homeRef, ready);

  return (
    <div className="site-navigation" ref={navigationRef} data-state="closed">
      <header className="home-header">
        <a className="home-brand" href="#home" aria-label="SALOOB home">
          <span className="home-brand-mask"><span className="home-brand-word">saloob.</span></span>
        </a>
        <button
          className="navigation-toggle"
          type="button"
          aria-label="Open menu"
          aria-controls="saloob-navigation"
          aria-expanded="false"
          disabled={!ready}
          onClick={toggle}
        >
          <svg width="32" height="32" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <line data-bar="top" x1="3" y1="7" x2="17" y2="7" />
            <line data-bar="middle" x1="3" y1="10" x2="17" y2="10" />
            <line data-bar="bottom" x1="3" y1="13" x2="17" y2="13" />
          </svg>
        </button>
      </header>

      <div className="navigation-overlay" id="saloob-navigation" aria-hidden="true" inert>
        <div className="navigation-backdrop" aria-hidden="true" />
        <div className="navigation-stack">
          <div className="navigation-panel navigation-panel--primary  ">
            <div className="navigation-primary-content ">
              <p className="navigation-kicker">THE FILIPINO TABLE, REIMAGINED</p>
              <nav aria-label="Primary ">
                <ul className="navigation-list ">
                  {routes.map(({ href, label }, index) => (
                    <li className="navigation-item" key={href}>
                      <a className="navigation-link" href={href}>
                        <span className="navigation-number" aria-hidden="true">0{index + 1}</span>
                        <span>{label}</span>
                        <ArrowUpRight className="navigation-link-arrow" size={25} strokeWidth={1} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <p className="navigation-note">Good food. <em>Deeper roots.</em></p>
            </div>
          </div>

          <div className="navigation-panel navigation-panel--gather">
            <div className="navigation-gather-copy">
              <p className="navigation-kicker">RESERVE / GATHER / STAY</p>
              <h2>There’s a seat for you.</h2>
              <PremiumButton href="#dining" variant="solid">Book a Table</PremiumButton>
              
            </div>
            <div className="navigation-photo">
              <Image
                src="/images/dining-room.jpeg"
                alt="SALOOB’s warm timber dining room and woven pendant lights"
                fill
                sizes="(max-width: 600px) 32vw, 240px"
              />
            </div>
          </div>

          <div className="navigation-panel navigation-panel--visit">
            <div>
              <p className="navigation-kicker">COME ON IN</p>
              <a href="#visit">Manila, Philippines <ArrowUpRight size={16} aria-hidden="true" /></a>
              <p className="navigation-hours">Tue–Sun · 11 AM–10 PM</p>
            </div>
            <Image src="/saloob_icon.svg" width={100} height={65} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
