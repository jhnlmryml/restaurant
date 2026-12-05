"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import GridMotion from "./GridMotion";
import RippleDistortion from "./RippleDistortion";
import { useHomepageController } from "./useHomepageController";
import SiteHeader from "./SiteHeader";
import { Marquee, MarqueeContent, MarqueeItem } from "./ui/marquee";
import "./homepage.css";
import { PremiumButton } from "./ui/premiumbutton";

const menuItems = [
  "smoked-adobo",
  "kare-kare",
  "sizzling-sisig",
  "pandan-leche-flan",
  "kinilaw",
  "chicken-inasal",
];
const gridItems = menuItems.map((image) => ({
  src: `/images/${image}.jpeg`,
  alt: "",
}));

function Panel({
  children,
  label,
  className,
  backdrop,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
  backdrop?: React.ReactNode;
}) {
  return (
    <section className={`home-panel ${className ?? ""}`} aria-label={label} tabIndex={-1}>
      {backdrop}
      {children}
    </section>
  );
}

function ActiveEffect({
  children,
  ready,
  keepMounted = false,
}: {
  children: React.ReactNode;
  ready: boolean;
  keepMounted?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const panel = ref.current?.closest<HTMLElement>(".home-panel");
    if (!panel || !ready) return;
    const update = () =>
      setActive(panel.dataset.active === "true");
    update();
    panel.addEventListener("panelactivity", update);
    return () => panel.removeEventListener("panelactivity", update);
  }, [ready]);

  return (
    <div ref={ref} style={{ height: "100%" }}>
      {ready && (active || keepMounted) ? children : null}
    </div>
  );
}



export default function Homepage({
  ready,
  rootRef,
  onHeroBackgroundReady,
}: {
  ready: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  onHeroBackgroundReady: () => void;
}) {
  useHomepageController(rootRef, ready);
  const titles = [
    "SALOOB | Lutong May Puso",
    "SALOOB | Good Food, Deeper Roots",
    "SALOOB | Made to Share",
    "SALOOB | Kain Tayo!",
  ];

  useEffect(() => {
    const originalTitle = document.title;
    let index = 0;

    document.title = titles[index];

    const interval = setInterval(() => {
      index = (index + 1) % titles.length;
      document.title = titles[index];
    }, 2000);

    return () => {
      clearInterval(interval);
      document.title = originalTitle;
    };
  }, []);
  return (
    <div
      id="site-shell"
      className="saloob-home"
      ref={rootRef}
      tabIndex={-1}
      data-home-ready={ready}
    >
      <SiteHeader homeRef={rootRef} ready={ready} />

      <main id="home">
        <Panel
          label="Kain tayo"
          className="home-panel--hero"
          backdrop={
            <>
              <Image
                className="home-panel-backdrop"
                src="/images/background-hero.png"
                alt="A Filipino family-style feast"
                fill
                preload
                sizes="100vw"
                onLoad={(event) => {
                  void event.currentTarget.decode().then(
                    onHeroBackgroundReady,
                    (error: unknown) =>
                      console.error("Could not decode the hero image before the intro.", error),
                  );
                }}
              />
              {ready && (
                <div className="home-ripple" aria-hidden="true">
                  <ActiveEffect ready={ready}>
                    <RippleDistortion
                      src="/images/background-hero.png"
                      brushSize={100}
                      strength={0.015}
                      swirl={0.8}
                      rings={3}
                      spread={3}
                      fade={3}
                      spacing={15}
                      dispersion={0}
                      glint={0}
                      tintAmount={0}
                      highlightColor="#ffffff"
                      trigger="hover"
                      clickStrength={1}
                      quality="low"
                      enabled
                      grayscale={false}
                    />
                  </ActiveEffect>
                </div>
              )}
            </>
          }
        >
          <section className="home-hero">
            <div className="home-hero-title  ">
              <h1 className="[text-shadow:3px_1px_14px_#000000]">Kain tayo</h1>
              <h2 className="[text-shadow:3px_1px_14px_#000000]">Food that feels like home.</h2>
              <PremiumButton href="#menu">Explore the menu</PremiumButton>
            </div>
            <p className="home-hero-note [text-shadow:3px_1px_14px_#000000]">
              A contemporary celebration<br />of Filipino flavor.<br />Made for the people you love.
            </p>
          </section>
        </Panel>

        <Panel label="Our favorites" className="home-panel--menu">
          <section className="home-menu" id="menu">
            <div className="home-menu-heading">
              <h2>A little smoke.<br /><em>A lot of soul.</em></h2>
              <div>
                <p>Classic flavors, bold new expressions.<br />Choose your first bite.</p>
                <PremiumButton href="#menu-grid" variant="solid">View the full menu</PremiumButton>
              </div>
            </div>
            <div className="home-motion-grid" id="menu-grid" aria-label="A moving visual collage of SALOOB dishes">
              <ActiveEffect ready={ready} keepMounted>
                <GridMotion items={gridItems} rows={5} aspectRatio={1.33} gap={12} radius={20} angle={-8} tilt={20} speed={44} direction="alternate" parallax={0} spotlight={0.3} dim={0.6} fade={0.1} grayscale={false} theme="dark" />
              </ActiveEffect>
            </div>
            <div className="home-menu-overlay">
              <span>Smoke · Sour · Sweet · Spice</span>
            </div>
          </section>
        </Panel>

        <Panel label="Our story" className="home-panel--story">
          <section className="home-story" id="story">
            <p className="home-story-kicker">A TABLE, PASSED DOWN</p>
            <div className="home-story-photo">
              <Image src="/images/dining-room.jpeg" alt="Warm timber dining room with woven pendant lamps" fill sizes="(max-width: 700px) 100vw, 58vw" />
              <span className="story-photo-caption">Manila, 2026</span>
            </div>
            <div className="home-story-copy">
              <h2><span>Home</span><br />is a feeling.</h2>
              <p>From the kitchens that raised us to the tables we share today. A place to reconnect, slow down, and eat well.</p>
              <PremiumButton href="#dining" variant="solid">Get to know us</PremiumButton>
            </div>
            <div className="home-story-mark" aria-hidden="true">å®¶</div>
          </section>
        </Panel>

        <Panel label="Dining" className="home-panel--dining">
          <section className="home-dining" id="dining">
            <div className="home-dining-copy">
              <p>RESERVE / GATHER / STAY</p>
              <h2>There&apos;s a seat<br /><em>for you.</em></h2>
            </div>
            <div className="home-dining-photo">
              <Image src="/images/hero-feast.jpeg" alt="Filipino dishes gathered around a dining table" fill sizes="(max-width: 700px) 100vw, 62vw" />
            </div>
            <div className="home-dining-actions">
              <article>
                <h3>Book a table</h3>
                <PremiumButton href="#visit" variant="solid">Reserve a table</PremiumButton>
              </article>
              <article>
                <h3>Private gatherings</h3>
                <PremiumButton href="#visit" variant="outline">Plan a feast</PremiumButton>
              </article>
            </div>
          </section>
        </Panel>
        <Panel label="Visit" className="home-panel--footer">
          <footer className="home-footer" id="visit">
            <svg className="footer-bounce" viewBox="0 0 2278 683" preserveAspectRatio="none" aria-hidden="true">
              <path className="footer-bounce-path" d="M0,0 C0,0 464,0 1139,0 S2278,0 2278,0 V683 H0 Z" />
            </svg>
            <div className="home-footer-main">
              <div className="home-footer-intro">
                <div>
                  <a className="home-footer-brand" href="#home">saloob.</a>
                  <p>Good food. Deeper roots.<br />A Filipino table, open to all.</p>
                  <PremiumButton href="#dining">Reserve a table</PremiumButton>
                </div>
                <Image src="/saloob_icon.svg" width={210} height={135} alt="Saloob sun and bowl emblem" />
              </div>
              <div className="home-footer-links">
                <h3>Explore</h3>
                <a href="#menu">Menu</a>
                <a href="#story">Our story</a>
                <a href="#dining">Private dining</a>
              </div>
              <div className="home-footer-visit">
                <h3>Visit</h3>
                <p>Manila, Philippines<br />Tue–Sun · 11 AM–10 PM</p>
                <a href="mailto:hello@saloob.example">hello@saloob.example</a>
                <p className="home-concept">Concept restaurant</p>
              </div>
            </div>
            <div className="home-footer-bottom">
              <small>© SALOOB 2026 · Concept restaurant</small>
              <a href="#home">Back to top <ArrowUpRight size={14} strokeWidth={1.6} /></a>
            </div>
          </footer>
        </Panel>
      </main>

      <div className="home-ticker">
        <Marquee
          className="home-ticker-marquee"
          aria-label="Lutong may puso. Good food, deeper roots. Kain tayo. Made to share."
          autoFill
          gap="0px"
          side="left"
        >
          <MarqueeContent className="home-ticker-content">
            <MarqueeItem>LUTONG MAY PUSO<i aria-hidden="true">/</i></MarqueeItem>
            <MarqueeItem>GOOD FOOD, DEEPER ROOTS<i aria-hidden="true">/</i></MarqueeItem>
            <MarqueeItem>KAIN TAYO<i aria-hidden="true">/</i></MarqueeItem>
            <MarqueeItem>MADE TO SHARE<i aria-hidden="true">/</i></MarqueeItem>
          </MarqueeContent>
        </Marquee>
      </div>

      <nav className="panel-controls" aria-label="Homepage sections">
        {["home", "menu", "story", "dining", "visit"].map((id) => (
          <a data-panel-link key={id} href={`#${id}`} aria-label={`Go to ${id}`} />
        ))}
      </nav>
    </div>
  );
}
