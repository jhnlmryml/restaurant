"use client";

import Image from "next/image";
import { useEffect, useRef, type RefObject } from "react";
import { ArrowDown } from "lucide-react";
import gsap from "gsap";
import SiteHeader from "./SiteHeader";
import HomeChapters from "./HomeChapters";
import { KitchenSeal, SiliMark, SunMark } from "./KitchenMarks";
import { PremiumButton } from "./ui/premiumbutton";
import { useHomepageController } from "./useHomepageController";
import "./homepage.css";

const sections = ["home", "menu", "story", "dining", "visit"];
const flavors = ["Lutong may puso", "Good food, deeper roots", "Kain tayo!", "Made to share"];

export default function Homepage({ ready, rootRef, onHeroBackgroundReady }: {
  ready: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  onHeroBackgroundReady: () => void;
}) {
  useHomepageController(rootRef, ready);
  const art = useRef<HTMLElement>(null);
  useEffect(() => {
    const panel = art.current;
    if (!panel || !ready) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const bob = gsap.to(".art-float", { y: (i) => i % 2 ? -8 : 6, duration: (i) => 2.8 + i * .3,
        ease: "sine.inOut", stagger: .2, repeat: -1, yoyo: true });
      const update = () => bob.paused(panel.dataset.active === "false");
      panel.addEventListener("panelactivity", update);
      update();
      return () => panel.removeEventListener("panelactivity", update);
    }, panel);
    return () => media.revert();
  }, [ready]);
  return <div id="site-shell" className="saloob-home" ref={rootRef} tabIndex={-1} data-home-ready={ready} inert={!ready}>
    <SiteHeader homeRef={rootRef} ready={ready}/>
    <main id="home">
      <section className="home-panel home-panel--hero" ref={art} tabIndex={-1} aria-label="SALOOB Filipino Kitchen">
        <div className="home-hero">
          <div className="hero-edition"><span><SunMark/> Filipino kitchen</span><span>Manila, Philippines <i aria-hidden="true">✳</i></span></div>
          <div className="hero-billboard">
            <div className="hero-overline"><i/><p className="home-eyebrow">Lutong may puso</p><i/></div>
            <h1>SALOOB</h1>
          </div>
          <div className="hero-plate">
            <Image className="art-float" src="/images/inasal-platter.webp" width={999} height={488} sizes="(max-width:700px) 92vw, 50vw" alt="Charcoal-grilled chicken inasal on a banana leaf with garlic rice, sawsawan and calamansi" preload onLoad={onHeroBackgroundReady} onError={onHeroBackgroundReady}/>
          </div>
          <div className="hero-seal art-float"><KitchenSeal/></div>
          <div className="hero-sili art-float"><SiliMark/></div>
          <div className="hero-lime art-float"><Image src="/images/calamansi.webp" width={100} height={92} alt=""/></div>
          <div className="dish-scribble" aria-hidden="true"><svg viewBox="0 0 95 48"><path d="M90 7c-15 5-18 32-42 23C24 20 45 9 52 19c7 12-23 23-44 16m1-6-5 6 7 6"/></svg>Chicken Inasal!</div>
          <div className="hero-bottom">
            <div className="hero-manifesto"><h2>Good food.<br/><em>Deeper roots.</em></h2></div>
            <a href="#menu" className="scroll-table"><ArrowDown size={14}/> Scroll to explore</a>
            <div className="hero-order"><p className="home-hero-note">Filipino flavors, made to share.</p><PremiumButton href="/menu">Explore the menu</PremiumButton></div>
          </div>
        </div>
      </section>
      <HomeChapters/>
    </main>
    <div className="home-ticker" aria-hidden="true"><div className="ticker-track">{[0,1,2,3].map(copy=><div className="ticker-group" key={copy}>{flavors.map(word=><span key={word}>{word} <b>✳</b></span>)}</div>)}</div></div>
    <nav className="panel-controls" aria-label="Homepage sections">{sections.map(id=><a data-panel-link key={id} href={`#${id}`} aria-label={`Go to ${id}`}/>)}</nav>
  </div>;
}
