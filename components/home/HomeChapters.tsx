"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PremiumButton } from "../ui/premium-button";
import "./chapters.css";

function Chapter({ name, label, children, sectionRef }: {
  name: string;
  label: string;
  children: ReactNode;
  sectionRef?: RefObject<HTMLElement | null>;
}) {
  return (
    <section ref={sectionRef} className={`home-panel home-panel--${name} print-chapter`} aria-label={label} tabIndex={-1}>
      {children}
    </section>
  );
}

function Favorites() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const panel = section.current;
    const media = video.current;
    if (!panel || !media) return;

    const updatePlayback = (isActive: boolean) => {
      if (!isActive) {
        media.pause();
        return;
      }
      void media.play().catch((error: unknown) => {
        // Navigation or effect cleanup can pause a pending play request.
        if (
          error instanceof DOMException &&
          (error.name === "AbortError" || error.name === "NotAllowedError")
        ) return;
        console.error("Could not play the House Favorites video.", error);
      });
    };
    const onPanelActivity = (event: Event) => {
      updatePlayback((event as CustomEvent<boolean>).detail);
    };

    panel.addEventListener("panelactivity", onPanelActivity);
    updatePlayback(panel.dataset.active === "true");
    return () => {
      panel.removeEventListener("panelactivity", onPanelActivity);
      media.pause();
    };
  }, []);

  return (
    <Chapter name="menu" label="House favorites" sectionRef={section}>
      <div id="menu" className="home-menu chapter-menu">
        <div className="home-menu-heading">
          <span className="home-label chapter-eyeline">From the kitchen</span>
          <h2>House<br /><i>favorites.</i></h2>
          <div className="chapter-menu-lead">
            <p>Charcoal smoke, sharp citrus, slow braises. These are the plates we pass around first.</p>
            <PremiumButton context="yellow" href="/menu">Menu &amp; ordering</PremiumButton>
          </div>
        </div>
        <figure className="chapter-video-frame">
          <div className="chapter-video-mat">
            <video
              ref={video}
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="A film from the SALOOB kitchen"
            >
              <source src="/videos/video.mp4" type="video/mp4" />
            </video>
          </div>
          <figcaption className="chapter-video-caption">
            <span>From our kitchen</span>
            <span>Filipino kitchen · 01</span>
          </figcaption>
        </figure>
      </div>
    </Chapter>
  );
}

function Story() {
  return (
    <Chapter name="story" label="Our story">
      <div id="story" className="home-story chapter-story">
        <figure className="chapter-story-print">
          <div className="home-story-photo">
            <Image
              src="/images/salosalo.png"
              alt="A spread of Filipino dishes ready to share"
              fill
              sizes="(max-width: 700px) 90vw, 52vw"
            />
          </div>

          <figcaption>
            Kain tayo! <span>— Let’s eat together.</span>
          </figcaption>
        </figure>

        <div className="home-story-copy">
          <div className="home-story-kicker chapter-eyeline">
            The story behind our name
          </div>

          <h2>Saloob.</h2>

          <div className="chapter-definition">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="flex flex-col gap-1">
                <strong className="text-xl font-bold normal-case md:text-2xl">
                  Salo-salo
                </strong>
                <i>The joy of gathering.</i>
              </div>

              <span className="text-xl opacity-50">+</span>

              <div className="flex flex-col gap-1">
                <strong className="text-xl font-bold normal-case md:text-2xl">
                  Loob
                </strong>
                <i>The warmth within.</i>
              </div>
            </div>
          </div>

          <p>
            Two Filipino words, one shared feeling. SALOOB brings
            the warmth of home to every table — where good food
            becomes a reason to gather, and everyone belongs.
          </p>

          <PremiumButton context="cream" href="#dining">
            Take a seat
          </PremiumButton>

          <span className="home-story-mark" aria-hidden="true">
            Mula sa puso.
          </span>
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
            <PremiumButton context="green" variant="solid" href="/reservations">Reserve a table</PremiumButton>
          </div>
        </div>
        <div className="chapter-room-caption">The dining room <span>Pampanga, Philippines</span></div>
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
            <p>See you at the table.</p>
            <PremiumButton context="dark" href="/reservations">Book your table</PremiumButton>
          </div>
          <nav className="home-footer-links" aria-label="Explore SALOOB">
            <h3>Explore</h3>
            <Link href="/menu">Menu &amp; ordering <ArrowUpRight /></Link>
            <a href="#story">Our story <ArrowUpRight /></a>
            <a href="#dining">Dining <ArrowUpRight /></a>
          </nav>
          <div className="home-footer-visit">
            <h3>Visit us</h3>
            <p>Pampanga, Philippines<br />Tue–Sun · 11 AM–10 PM</p>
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
