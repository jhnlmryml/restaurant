"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { PageTransitionContext } from "./pageTransitionContext";
import IntroPaperTransition from "./IntroPaperTransition";
import SaloobNavigation from "../navigation/SaloobNavigation";

gsap.registerPlugin(MorphSVGPlugin);

const SplashCursor = dynamic(() => import("../SplashCursor"), { ssr: false });

const submergedCurve =
  "M0 112 C18 112 32 112 50 112 S82 112 100 112 L100 120 L0 120 Z";
const coveredCurves = [
  "M0 -12 C18 -3 32 8 50 1 S82 -15 100 -5 L100 120 L0 120 Z",
  "M0 -12 C18 4 32 -10 50 -2 S82 10 100 -8 L100 120 L0 120 Z",
  "M0 -12 C18 -14 32 4 50 -8 S82 -2 100 1 L100 120 L0 120 Z",
  "M0 -12 C18 -12 32 -12 50 -12 S82 -12 100 -12 L100 120 L0 120 Z",
];

export default function GlobalPageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const [introComplete, setIntroComplete] = useState(false);
  const [entranceReady, setEntranceReady] = useState(false);
  const [homeBackgroundReady, setHomeBackgroundReady] = useState(false);
  const markIntroComplete = useCallback(() => {
    setEntranceReady(true);
    setIntroComplete(true);
  }, []);
  const markEntranceReady = useCallback(() => setEntranceReady(true), []);
  const onHomeHeroBackgroundReady = useCallback(() => setHomeBackgroundReady(true), []);
  const pathname = usePathname();
  const router = useRouter();
  const overlay = useRef<HTMLDivElement>(null);
  const paths = useRef<Array<SVGPathElement | null>>([]);
  const lastPathname = useRef(pathname);
  const destination = useRef<string | null>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const transitioning = useRef(false);

  useEffect(() => {
    const element = overlay.current;
    const shapePaths = paths.current.filter(
      (path): path is SVGPathElement => path !== null,
    );
    if (!element || shapePaths.length !== coveredCurves.length) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      if (transitioning.current) {
        event.preventDefault();
        return;
      }
      if (url.pathname === lastPathname.current) return;

      event.preventDefault();
      transitioning.current = true;
      destination.current = url.href;
      element.setAttribute("aria-hidden", "false");
      gsap.set(element, { autoAlpha: 1, pointerEvents: "auto" });

      if (motionPreference.matches) {
        shapePaths.forEach((path, index) => {
          gsap.set(path, { attr: { d: coveredCurves[index] } });
        });
        router.push(url.href);
        return;
      }

      const cover = gsap.timeline({
        onComplete: () => router.push(url.href),
      });
      timeline.current = cover;
      shapePaths.forEach((path, index) => {
        cover.to(
          path,
          {
            morphSVG: coveredCurves[index],
            duration: 0.82,
            ease: "power2.inOut",
          },
          index * 0.075,
        );
      });
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      timeline.current?.kill();
      timeline.current = null;
    };
  }, [router]);

  useEffect(() => {
    lastPathname.current = pathname;
    const pending = destination.current;
    const element = overlay.current;
    const shapePaths = paths.current.filter(
      (path): path is SVGPathElement => path !== null,
    );
    if (!pending || !element || shapePaths.length !== coveredCurves.length) return;
    if (new URL(pending, window.location.href).pathname !== pathname) return;

    const finish = () => {
      timeline.current = null;
      gsap.set(shapePaths, { attr: { d: submergedCurve } });
      gsap.set(element, { autoAlpha: 0, pointerEvents: "none" });
      element.setAttribute("aria-hidden", "true");
      destination.current = null;
      transitioning.current = false;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        if (destination.current !== pending) return;
        const reveal = gsap.timeline({ onComplete: finish });
        timeline.current = reveal;
        [...shapePaths].reverse().forEach((path, index) => {
          reveal.to(
            path,
            {
              morphSVG: submergedCurve,
              duration: 0.82,
              ease: "power2.inOut",
            },
            index * 0.075,
          );
        });
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [pathname]);

  return (
    <PageTransitionContext.Provider
      value={{ introComplete, markIntroComplete, entranceReady, onHomeHeroBackgroundReady }}
    >
      {introComplete && <SplashCursor
        rainbow={false}
        colors={["aaaaaa"]}
        size={0.2}
        force={1.66}
        swirl={7}
        trail={0.6}
        clickSplash
        colorSpeed={3}
        intensity={0.8}
        momentum={2}
        shading={1}
        glow={0.012}
        quality="high"
        intro={false}
        contained={false}
      />}
      {children}
      <IntroPaperTransition
        active={!introComplete && (pathname !== "/" || homeBackgroundReady)}
        onRevealStart={markEntranceReady}
        onComplete={markIntroComplete}
      />
      <SaloobNavigation />
      <div
        ref={overlay}
        className="global-page-transition"
        aria-hidden="true"
        inert
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path
            ref={(path) => { paths.current[0] = path; }}
            d={submergedCurve}
            fill="var(--green)"
          />
          <path
            ref={(path) => { paths.current[1] = path; }}
            d={submergedCurve}
            fill="var(--rust)"
          />
          <path
            ref={(path) => { paths.current[2] = path; }}
            d={submergedCurve}
            fill="var(--gold)"
          />
          <path
            ref={(path) => { paths.current[3] = path; }}
            d={submergedCurve}
            fill="var(--green)"
          />
        </svg>
      </div>
    </PageTransitionContext.Provider>
  );
}
