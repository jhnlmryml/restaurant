"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGlobalPageTransition } from "./pageTransitionContext";
import BubbleMenu from "./BubbleMenu";
import "./saloob-navigation.css";

gsap.registerPlugin(SplitText);

const items = [
  {
    label: "Home",
    href: "/#home",
    rotation: -8,
    brush: "/button/brush_olive.svg",
    textColor: "var(--cream)",
    hoverStyles: { brush: "/button/brush_cream.svg", textColor: "var(--green)" },
  },
  {
    label: "Menu & orders",
    href: "/menu",
    rotation: 8,
    brush: "/button/brush_rust.svg",
    textColor: "var(--cream)",
    hoverStyles: { brush: "/button/brush_cream.svg", textColor: "var(--green)" },
  },
  {
    label: "Our story",
    href: "/#story",
    rotation: 8,
    brush: "/button/brush_ochre.svg",
    textColor: "var(--green)",
    hoverStyles: { brush: "/button/brush_olive.svg", textColor: "var(--cream)" },
  },
  {
    label: "Reservations",
    href: "/reservations",
    rotation: 8,
    brush: "/button/brush_terracotta.svg",
    textColor: "var(--cream)",
    hoverStyles: { brush: "/button/brush_sage.svg", textColor: "var(--green)" },
  },
  {
    label: "Visit",
    href: "/#visit",
    rotation: -8,
    brush: "/button/brush_sage.svg",
    textColor: "var(--green)",
    hoverStyles: { brush: "/button/brush_rust.svg", textColor: "var(--cream)" },
  },
];

export default function SaloobNavigation() {
  const { introComplete } = useGlobalPageTransition();
  const pathname = usePathname();
  const pendingSection = useRef<string | null>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);

  const onMenuClick = useCallback((open: boolean) => {
    const home = document.getElementById("site-shell");
    if (!home) return;
    if (open) {
      home.dataset.navigationOpen = "true";
    }
  }, []);

  const onCloseComplete = useCallback(() => {
    const id = pendingSection.current;
    pendingSection.current = null;
    const home = document.getElementById("site-shell");
    if (id && home) {
      home.dispatchEvent(new CustomEvent("saloob:navigate", { detail: { id } }));
    }
    if (home) delete home.dataset.navigationOpen;
  }, []);

  useEffect(() => {
    if (!introComplete) return;
    const brand = brandRef.current;
    const mark = brand?.querySelector<SVGSVGElement>(".saloob-bubble-mark");
    const wordmark = brand?.querySelector<HTMLElement>(".saloob-wordmark");
    if (!brand || !mark || !wordmark) return;

    const media = gsap.matchMedia();
    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const split = SplitText.create(wordmark, {
          type: "chars",
          charsClass: "saloob-wordmark-char",
          aria: "hidden",
        });
        const chars = split.chars;
        gsap.set(chars, { transformOrigin: "50% 80%" });

        const motion = gsap.timeline({ paused: true });
        motion.to(
          mark,
          {
            y: -2,
            rotation: -2.5,
            scale: 1.025,
            transformOrigin: "50% 50%",
            duration: 0.64,
            ease: "elastic.out(1, 0.42)",
          },
          0,
        );
        motion.to(
          chars,
          {
            y: (index) => Math.sin(index * 0.9) * -4,
            rotation: (index) => Math.cos(index * 0.8) * 2.8,
            duration: 0.72,
            ease: "elastic.out(1, 0.42)",
            stagger: 0.05,
          },
          0.035,
        );

        const play = () => motion.restart();
        const restore = () => motion.reverse();
        brand.addEventListener("pointerenter", play);
        brand.addEventListener("pointerleave", restore);

        return () => {
          brand.removeEventListener("pointerenter", play);
          brand.removeEventListener("pointerleave", restore);
          motion.kill();
          gsap.set([mark, ...chars], { clearProps: "transform" });
          split.revert();
        };
      },
    );

    return () => media.revert();
  }, [introComplete]);

  useEffect(() => {
    const handleSectionClick = (event: MouseEvent) => {
      if (pathname !== "/" || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>(
        "#saloob-bubble-menu a[href], #saloob-bubble-navigation a[href]",
      );
      if (!link) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== "/" || !url.hash) return;
      if (document.getElementById("site-shell")?.dataset.navigationOpen !== "true") return;
      event.preventDefault();
      pendingSection.current = url.hash.slice(1);
    };

    document.addEventListener("click", handleSectionClick, true);
    return () => document.removeEventListener("click", handleSectionClick, true);
  }, [pathname]);

  if (!introComplete) return null;

  return (
    <BubbleMenu
      logo={
        <Link ref={brandRef} className="saloob-bubble-brand" href="/#home" aria-label="SALOOB home">
          <svg
            className="saloob-bubble-mark"
            width="2011"
            height="1286"
            viewBox="0 0 2011 1286"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M1560 600C1560 521.207 1544.48 443.185 1514.33 370.39C1484.17 297.595 1439.98 231.451 1384.26 175.736C1328.55 120.021 1262.41 75.8251 1189.61 45.6723C1116.81 15.5195 1038.79 -3.44416e-06 960 0C881.207 3.44416e-06 803.185 15.5195 730.39 45.6723C657.595 75.8251 591.451 120.021 535.736 175.736C480.021 231.451 435.825 297.595 405.672 370.39C375.519 443.185 360 521.207 360 600L960 600H1560Z"
              fill="#B75B36"
            />
            <path
              d="M1921 646H0C0 646 257.5 1266.71 960.5 1274.92C1663.5 1283.13 1921 646 1921 646Z"
              fill="#41472A"
            />
            <path
              d="M955.289 1279.24C949.626 1241 945.957 1037.14 1445.35 806.127C1928.7 582.531 1962.94 478.162 1963.76 455.059C1963.53 451.754 1963.28 450.017 1963.28 450.017C1963.28 450.017 1963.89 451.657 1963.76 455.059C1966.72 496.674 1968.02 787.022 1456.75 991.763C996.851 1175.93 956.098 1257.25 955.289 1279.24C955.914 1283.46 956.563 1285.66 956.563 1285.66C956.563 1285.66 955.127 1283.64 955.289 1279.24Z"
              fill="#B99A55"
            />
          </svg>
          <span className="saloob-wordmark" aria-hidden="true">saloob.</span>
        </Link>
      }
      items={items}
      closeOnChange={pathname}
      onMenuClick={onMenuClick}
      onCloseComplete={onCloseComplete}
      className="saloob-bubble-menu"
      style={{
        top: "clamp(16px, 2.5vw, 24px)",
        paddingInline: "clamp(18px, 4vw, 48px)",
      }}
      menuAriaLabel="Open SALOOB navigation"
      menuBg="var(--green)"
      menuContentColor="var(--cream)"
      useFixedPosition={true}
    />
  );
}
