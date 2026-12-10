"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ArrowUpRight, Camera, Mail, MapPin, Menu, MessageCircle, UtensilsCrossed, X } from "lucide-react";
import { useConceptNotice } from "./ConceptNoticeDialog";
import { PremiumButton } from "./ui/premiumbutton";
// PremiumButton's existing styles also need to be available on direct subpage loads.
import "./homepage.css";

gsap.registerPlugin(SplitText);

const links = [
  ["Home", "/#home"], ["Menu & orders", "/menu"],
  ["Our story", "/#story"], ["Reservations", "/reservations"],
  ["The dining room", "/#dining"], ["Visit us", "/#visit"],
] as const;

type Props = {
  logo: ReactNode;
  closeOnChange: string;
  onMenuClick: (open: boolean) => void;
  onCloseComplete: () => void;
};

export default function TimelineMenu({ logo, closeOnChange, onMenuClick, onCloseComplete }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<(() => void) | null>(null);
  const showNotice = useConceptNotice();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nav = root.querySelector<HTMLElement>(".saloob-nav")!;
    const toggle = root.querySelector<HTMLButtonElement>(".saloob-menu-toggle")!;
    const backdrop = root.querySelector<HTMLElement>(".saloob-nav-bg")!;
    const grid = root.querySelector<HTMLElement>(".saloob-nav-grid")!;
    const panels = root.querySelectorAll<HTMLElement>(".saloob-nav-panel");
    const items = root.querySelectorAll<HTMLElement>(".saloob-nav-item");
    const login = root.querySelector<HTMLElement>(".saloob-nav-reserve")!;
    const toggleIcon = toggle.querySelector(".saloob-menu-glyph")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isOpen = false;
    let locked = false;
    let previousOverflow = "";
    let previousPadding = "";
    let inertElements: Array<{ element: HTMLElement; inert: boolean }> = [];
    let afterClose: (() => void) | undefined;

    const lockPage = () => {
      if (locked) return;
      locked = true;
      previousOverflow = document.body.style.overflow;
      previousPadding = document.body.style.paddingRight;
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (scrollbar) document.body.style.paddingRight = `${scrollbar}px`;
      inertElements = Array.from(document.querySelectorAll<HTMLElement>("main, #site-shell"))
        .filter((element) => !element.contains(root))
        .map((element) => ({ element, inert: element.inert }));
      inertElements.forEach(({ element }) => { element.inert = true; });
    };
    const unlockPage = () => {
      if (!locked) return;
      locked = false;
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      inertElements.forEach(({ element, inert }) => { element.inert = inert; });
      inertElements = [];
    };

    // Original clear-and-rebuild foundation: https://codepen.io/GreenSock/pen/raMQBVQ
    // One timeline survives every toggle; closing starts at the current transforms.
    const tl = gsap.timeline({ paused: true });
    const openMenu = () => {
      tl.set(nav, { visibility: "visible", pointerEvents: "auto" })
        .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0)
        .fromTo(panels, {
          // Keep the original off-screen entrance when panels sit side by side.
          x: (_index, panel: HTMLElement) => Math.max(
            panel.offsetWidth * 1.01,
            window.innerWidth - grid.getBoundingClientRect().left - panel.offsetLeft + 1,
          ),
          y: 0, rotation: 0,
        }, {
          x: "0%", duration: 0.6, ease: "back.out", stagger: 0.2,
        }, 0)
        .fromTo(items, { opacity: 0, x: -20 }, {
          opacity: 1, x: 0, duration: 1.2, ease: "expo.out", stagger: 0.03,
        }, 0.1)
        .fromTo(toggleIcon, { rotation: -90 }, {
          rotation: 0, duration: 0.35, ease: "back.out(1.4)",
        }, 0.06)
        .fromTo(login, { opacity: 0, y: 8 }, {
          opacity: 1, y: 0, duration: 0.3, ease: "power3.out",
        }, 0.4);
    };
    const closeMenu = () => {
      tl.to(toggleIcon, { rotation: 0, duration: 0.2, ease: "power3.in" })
        .to(panels, {
          y: "160vh", rotation: "random(-15, 15)", duration: 1, ease: "power3.in",
          stagger: { from: "end", each: 0.02 },
        }, "<")
        .to(backdrop, { opacity: 0, duration: 0.3, ease: "power2.in" }, "<0.1");
    };

    const changeMenu = (open: boolean) => {
      if (isOpen === open) return;
      isOpen = open;
      root.dataset.state = open ? "opening" : "closing";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", `${open ? "Close" : "Open"} SALOOB navigation`);
      if (!open) toggle.focus({ preventScroll: true });
      nav.inert = !open;
      nav.setAttribute("aria-hidden", String(!open));
      onMenuClick(open);
      tl.pause().clear();
      tl.eventCallback("onComplete", () => {
        root.dataset.state = open ? "open" : "closed";
        if (!open) {
          gsap.set(nav, { visibility: "hidden", pointerEvents: "none" });
          unlockPage();
          onCloseComplete();
          const action = afterClose;
          afterClose = undefined;
          action?.();
        }
      });
      if (open) {
        afterClose = undefined;
        lockPage();
        openMenu();
      } else closeMenu();
      if (reduced.matches) tl.progress(1);
      else tl.play(0);
    };
    const close = () => changeMenu(false);
    closeRef.current = close;
    const onToggle = () => changeMenu(!isOpen);
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-social-preview]")) {
        afterClose = showNotice;
        close();
      } else if (target.closest("a[href]")) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (event.key === "Tab") {
        const focusable = Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)"));
        const index = focusable.indexOf(document.activeElement as HTMLElement);
        if (event.shiftKey && index <= 0) {
          event.preventDefault();
          focusable.at(-1)?.focus();
        } else if (!event.shiftKey && (index === -1 || index === focusable.length - 1)) {
          event.preventDefault();
          focusable[0]?.focus();
        }
      }
    };
    toggle.addEventListener("click", onToggle);
    backdrop.addEventListener("click", close);
    root.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);

    const hoverMedia = gsap.matchMedia();
    hoverMedia.add("(prefers-reduced-motion: no-preference)", () => {
      const cleanups = Array.from(root.querySelectorAll<HTMLElement>("[data-nav-text]")).map((label) => {
        const link = label.closest<HTMLElement>("a, button")!;
        const split = SplitText.create(label, { type: "chars", charsClass: "saloob-nav-char", aria: "auto" });
        let hover: gsap.core.Timeline | undefined;
        const enter = () => {
          hover?.kill();
          gsap.killTweensOf(split.chars);
          hover = gsap.timeline().to(split.chars, {
            y: (index) => index % 2 ? -3 : -6,
            rotation: (index) => index % 2 ? 4 : -4,
            scaleX: 0.98, scaleY: 1.04, duration: 0.3, stagger: 0.018, ease: "power2.out",
          }).to(split.chars, {
            y: 0, rotation: 0, scaleX: 1, scaleY: 1,
            duration: 0.65, stagger: 0.025, ease: "elastic.out(1, 0.35)",
          }, 0.24);
        };
        const leave = () => {
          hover?.kill();
          gsap.to(split.chars, { y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.4, ease: "power3.out", overwrite: true });
        };
        link.addEventListener("pointerenter", enter);
        link.addEventListener("pointerleave", leave);
        link.addEventListener("focus", enter);
        link.addEventListener("blur", leave);
        return () => {
          link.removeEventListener("pointerenter", enter);
          link.removeEventListener("pointerleave", leave);
          link.removeEventListener("focus", enter);
          link.removeEventListener("blur", leave);
          hover?.kill();
          gsap.killTweensOf(split.chars);
          split.revert();
        };
      });
      return () => cleanups.forEach((cleanup) => cleanup());
    });

    return () => {
      tl.kill();
      hoverMedia.revert();
      unlockPage();
      closeRef.current = null;
      toggle.removeEventListener("click", onToggle);
      backdrop.removeEventListener("click", close);
      root.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
      const home = document.getElementById("site-shell");
      if (home) delete home.dataset.navigationOpen;
    };
  }, [onMenuClick, onCloseComplete, showNotice]);

  useEffect(() => { closeRef.current?.(); }, [closeOnChange]);

  return (
    <div ref={rootRef} id="saloob-navigation" data-state="closed">
      <header className="saloob-topbar">
        {logo}
        <button className="saloob-menu-toggle" type="button" aria-expanded="false" aria-controls="saloob-nav-panels" aria-label="Open SALOOB navigation">
          <span className="saloob-menu-glyph" aria-hidden="true">
            <Menu className="saloob-menu-icon" size={24} strokeWidth={1.6} />
            <X className="saloob-close-icon" size={24} strokeWidth={1.6} />
          </span>
        </button>
      </header>
      <div className="saloob-nav" id="saloob-nav-panels" aria-hidden="true" inert>
        <div className="saloob-nav-bg" aria-hidden="true" />
        <div className="saloob-nav-grid">
        <nav className="saloob-nav-top saloob-nav-panel" aria-label="Main navigation">
          <p className="saloob-nav-eyebrow">A place at our table <span>Est. Pampanga</span></p>
          <ul className="saloob-nav-list">
            {links.map(([label, href], index) => (
              <li className="saloob-nav-item" key={href}>
                <Link className="saloob-nav-link" href={href}>
                  <span className="saloob-nav-number" aria-hidden="true">0{index + 1}</span>
                  <span data-nav-text>{label}</span>
                  <ArrowUpRight size={23} strokeWidth={1.4} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <section className="saloob-nav-middle saloob-nav-panel" aria-label="Featured dishes">
          <p className="saloob-nav-eyebrow"><UtensilsCrossed size={14} strokeWidth={1.5} aria-hidden="true" /> From the kitchen</p>
          <div className="saloob-nav-card">
            <div>
              <h2>Good food.<br /><i>Made to share.</i></h2>
              <p>Chicken Inasal <span aria-hidden="true">·</span> Smoked Adobo</p>
            </div>
            <Image className="saloob-nav-dish" src="/images/favorites/inasal.png" alt="Chicken Inasal, fresh from the charcoal grill" width={240} height={240} />
          </div>
          <div className="saloob-nav-reserve">
            <PremiumButton href="/menu" context="yellow">View menu</PremiumButton>
            <PremiumButton href="/reservations" context="yellow" variant="outline">Book a table</PremiumButton>
          </div>
        </section>
        <section className="saloob-nav-bottom saloob-nav-panel" aria-label="Stay connected">
            <h2>Come hungry.<br /><i>Leave happy.</i></h2>
            <p className="saloob-nav-location"><MapPin size={13} strokeWidth={1.5} aria-hidden="true" /> Pampanga, Philippines</p>
            <ul className="saloob-nav-socials">
              <li><button type="button" data-social-preview><Camera size={16} strokeWidth={1.5} aria-hidden="true" /><span data-nav-text>Instagram</span></button></li>
              <li><button type="button" data-social-preview><MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" /><span data-nav-text>Facebook</span></button></li>
              <li><a href="mailto:hello@saloob.example"><Mail size={16} strokeWidth={1.5} aria-hidden="true" /><span data-nav-text>Email</span></a></li>
            </ul>
        </section>
        </div>
      </div>
    </div>
  );
}
