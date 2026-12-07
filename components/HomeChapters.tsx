"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { PremiumButton } from "./ui/premiumbutton";
import "./chapters.css";

const favorites = [
  { image: "chicken-inasal", name: "Chicken inasal", note: "Charcoal & calamansi" },
  { image: "smoked-adobo", name: "Smoked adobo", note: "Garlic & slow smoke" },
  { image: "kare-kare", name: "Kare-kare", note: "Toasted peanut & bagoong" },
];

function Chapter({ name, label, children }: { name: string; label: string; children: ReactNode }) {
  return (
    <section className={`home-panel home-panel--${name} print-chapter`} aria-label={label} tabIndex={-1}>
      {children}
    </section>
  );
}

function Favorites() {
  const [index, setIndex] = useState(0);
  const picture = useRef<HTMLDivElement>(null);
  const favorite = favorites[index];
  const changeDish = (direction: number) =>
    setIndex((current) => (current + direction + favorites.length) % favorites.length);

  useLayoutEffect(() => {
    if (!picture.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reveal = gsap.fromTo(picture.current, { clipPath: "inset(0 0 16% 0)", scale: 1.045 }, {
      clipPath: "inset(0 0 0% 0)", scale: 1, duration: 0.52, ease: "power3.out", clearProps: "clipPath,transform",
    });
    return () => { reveal.revert(); };
  }, [index]);

  return (
    <Chapter name="menu" label="Signature dishes">
      <div id="menu" className="home-menu chapter-menu">
        <div className="home-menu-heading">
          <span className="home-label chapter-eyeline">From the kitchen</span>
          <h2>House<br /><i>favorites.</i></h2>
          <div className="chapter-menu-lead">
            <p>Charcoal smoke, sharp citrus, slow braises. These are the plates we pass around first.</p>
            <PremiumButton href="/menu">Menu &amp; ordering</PremiumButton>
          </div>
        </div>
        <div className="chapter-dish-stack">
          <figure className="chapter-dish-print">
            <div className="chapter-dish-window">
              <div className="chapter-dish-photo" ref={picture}>
                <Image src={`/images/${favorite.image}.jpeg`} fill sizes="(max-width: 700px) 80vw, 43vw" alt={favorite.name} />
              </div>
            </div>
            <figcaption className="home-menu-overlay" aria-live="polite" aria-atomic="true">
              <div><p>{favorite.name}</p><small>{favorite.note}</small></div>
              <span className="chapter-print-index" aria-hidden="true">0{index + 1}/03</span>
            </figcaption>
          </figure>
          <div className="chapter-dish-pager">
            <button type="button" onClick={() => changeDish(-1)} aria-label="Previous signature dish"><ArrowLeft /></button>
            <button type="button" onClick={() => changeDish(1)} aria-label="Next signature dish"><ArrowRight /></button>
          </div>
        </div>
      </div>
    </Chapter>
  );
}

function Story() {
  return (
    <Chapter name="story" label="Our story">
      <div id="story" className="home-story chapter-story">
        <figure className="chapter-story-print">
          <div className="home-story-photo"><Image src="/images/hero-feast.jpeg" alt="A spread of Filipino dishes ready to share" fill sizes="(max-width: 700px) 90vw, 52vw" /></div>
          <figcaption>Kain tayo! <span>— Let’s eat together.</span></figcaption>
        </figure>
        <div className="home-story-copy">
          <div className="home-story-kicker chapter-eyeline">The name on the door</div>
          <h2>Sa loob.</h2>
          <div className="chapter-definition">/ sah loh-ob / <i>Tagalog · “inside”</i></div>
          <p>In a Filipino home, the welcome starts before you sit down. There’s rice on the stove, vinegar on the table, and always a little more to share. That feeling is where SALOOB begins.</p>
          <PremiumButton href="#dining">Come inside</PremiumButton>
          <span className="home-story-mark" aria-hidden="true">Made with puso.</span>
        </div>
      </div>
    </Chapter>
  );
}

function Dining() {
  return (
    <Chapter name="dining" label="Dining and reservations">
      <div className="home-dining chapter-dining" id="dining">
        <div className="home-dining-photo">
          <Image src="/images/dining-room.jpeg" alt="Woven lights over wooden tables in the SALOOB dining room" fill sizes="(max-width: 700px) 100vw, 60vw" />
        </div>
        <div className="chapter-dining-poster">
          <div className="home-dining-copy">
            <p className="chapter-eyeline">At our table</p>
            <h2>Tuloy<br /><i>po!</i></h2>
          </div>
          <div className="home-dining-actions">
            <h3>Come in. Pull up a chair.</h3>
            <p>For a quiet lunch or a whole table of cousins, we’ll make room.</p>
            <PremiumButton href="/reservations">Reserve a table</PremiumButton>
          </div>
        </div>
        <div className="chapter-room-caption">The dining room <span>Manila, Philippines</span></div>
      </div>
    </Chapter>
  );
}

function Visit() {
  return (
    <Chapter name="footer" label="Visit SALOOB">
      <footer className="home-footer chapter-footer" id="visit">
        <svg className="footer-bounce" viewBox="0 0 2278 683" preserveAspectRatio="none" aria-hidden="true">
          <path className="footer-bounce-path" d="M0,0 C0,0 464,0 1139,0 S2278,0 2278,0 V683 H0 Z" />
        </svg>
        <div className="chapter-footer-info">
          <div className="home-footer-intro">
            <Image src="/saloob_icon.svg" width={90} height={58} alt="" />
            <p>See you at the table.</p>
            <PremiumButton href="/reservations">Book your table</PremiumButton>
          </div>
          <nav className="home-footer-links" aria-label="Explore SALOOB">
            <h3>Explore</h3>
            <Link href="/menu">Menu &amp; ordering <ArrowUpRight /></Link>
            <a href="#story">Our story <ArrowUpRight /></a>
            <a href="#dining">Dining <ArrowUpRight /></a>
          </nav>
          <div className="home-footer-visit">
            <h3>Visit us</h3>
            <p>Manila, Philippines<br />Tue–Sun · 11 AM–10 PM</p>
            <a href="mailto:hello@saloob.example">hello@saloob.example</a>
          </div>
        </div>
        <a className="home-footer-brand" href="#home" aria-label="SALOOB, back to top">SALOOB</a>
        <div className="home-footer-bottom">
          <small>© SALOOB 2026 · Concept restaurant</small>
          <a href="#home">Back to top <ArrowUpRight size={15} /></a>
        </div>
      </footer>
    </Chapter>
  );
}

export default function HomeChapters() {
  return <><Favorites /><Story /><Dining /><Visit /></>;
}
