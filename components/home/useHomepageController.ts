"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { Observer } from "gsap/Observer";
import { SplitText } from "gsap/SplitText";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";

gsap.registerPlugin(Observer, SplitText, MorphSVGPlugin);

const transition = { duration: 1.25, ease: "power1.inOut" };
const flat = "M0,0 C0,0 464,0 1139,0 S2278,0 2278,0 V683 H0 Z";
const bowed = "M0,0 C0,0 464,156 1139,156 S2278,0 2278,0 V683 H0 Z";
type TweenTarget = GSAPTweenTarget;
type TweenVars = GSAPTweenVars;
export function useHomepageController(
  root: RefObject<HTMLDivElement | null>,
  ready: boolean,
) {
  useLayoutEffect(() => {
    const host = root.current;
    if (!host || !ready) return;

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add(
        {
          normal: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (conditions) => {
          const reduced = !!conditions.conditions?.reduce;
          const panels = Array.from(
            host.querySelectorAll<HTMLElement>(".home-panel"),
          );
          const splitTexts: SplitText[] = [];
          const split = (element: Element, type: "chars" | "words" | "lines") => {
            const result = SplitText.create(element, { type, mask: type });
            splitTexts.push(result);
            gsap.set(result.masks, { overflow: "visible", clipPath: "none" });
            return result;
          };
          const revealSplit = (
            timeline: gsap.core.Timeline,
            splitText: SplitText | SplitText[],
            targets: TweenTarget,
            from: TweenVars,
            to: TweenVars,
            at: number,
          ) => {
            const masks = Array.isArray(splitText)
              ? splitText.flatMap((item) => item.masks)
              : splitText.masks;
            const clearMasks = () => gsap.set(masks, { clipPath: "none" });
            timeline
              .set(
                masks,
                { overflow: "visible", clipPath: "inset(-0.08em -0.18em)" },
                at,
              )
              .fromTo(
                targets,
                from,
                { ...to, onComplete: clearMasks, onInterrupt: clearMasks },
                at,
              );
          };

          const heroHeading = split(host.querySelector(".home-hero h1")!, "chars");
          const heroSupport = split(host.querySelector(".home-hero h2")!, "words");
          const heroEyebrow = split(host.querySelector(".home-eyebrow")!, "chars");
          const heroDescription = split(host.querySelector(".home-hero-note")!, "lines");
          const brand = split(host.querySelector(".home-brand-word")!, "chars");
          const menuHeading = split(host.querySelector(".home-menu h2")!, "chars");
          const storyHeading = split(host.querySelector(".home-story h2")!, "chars");
          const diningHeading = split(host.querySelector(".home-dining h2")!, "words");
          const footerBrand = split(host.querySelector(".home-footer-brand")!, "chars");
          const indicators = Array.from(
            host.querySelectorAll<HTMLElement>(".panel-controls [data-panel-link]"),
          );

          const panelIndexForId = (id: string) =>
            id === "home"
              ? 0
              : panels.findIndex((panel) =>
                  Array.from(panel.querySelectorAll<HTMLElement>("[id]")).some(
                    (element) => element.id === id,
                  ),
                );
          const requestedIndex = panelIndexForId(window.location.hash.slice(1));
          let active = requestedIndex < 0 ? 0 : requestedIndex;
          let ignoreGesturesUntil = performance.now() + (requestedIndex > 0 ? 650 : 0);
          let busy = false;
          let gestureUsed = false;
          let heroTitleAnimating = false;
          let heroTitleTimeline: gsap.core.Timeline | undefined;
          let transitionTimeline: gsap.core.Timeline | undefined;
          let entrance: gsap.core.Timeline | undefined;

          const footerIndex = panels.findIndex((panel) =>
            panel.classList.contains("home-panel--footer"),
          );
          const activate = (index: number) => {
            host.dataset.active = String(index);
            host.dataset.footerActive = String(index === footerIndex);
            panels.forEach((panel, panelIndex) => {
              const isActive = panelIndex === index;
              panel.inert = !isActive;
              panel.setAttribute("aria-hidden", String(!isActive));
              panel.dataset.active = String(isActive);
              panel.dispatchEvent(
                new CustomEvent("panelactivity", { detail: isActive }),
              );
            });
            host
              .querySelectorAll<HTMLElement>("[data-panel-link]")
              .forEach((link, linkIndex) =>
                link.setAttribute(
                  "aria-current",
                  linkIndex === index ? "step" : "false",
                ),
              );
          };

          const revealButton = (
            timeline: gsap.core.Timeline,
            button: Element,
            at: number,
          ) => {
            const surface = button.querySelector<HTMLElement>(
              ".premium-button__surface",
            );
            const copy = button.querySelector<HTMLElement>(
              ".premium-button__copy",
            );
            const arrow = button.querySelector<HTMLElement>(
              ".premium-button__arrow",
            );
            if (!surface || !copy || !arrow) return;
            const duration = 0.62;
            timeline
              .fromTo(
                surface,
                {
                  clipPath: "inset(0 0 0 100% round 999px)",
                  scale: 0.96,
                  autoAlpha: 0,
                },
                {
                  clipPath: "inset(0 0 0 0 round 999px)",
                  scale: 1,
                  autoAlpha: 1,
                  duration,
                  ease: "power2.out",
                },
                at,
              )
              .set(surface, { clearProps: "clipPath" }, at + duration)
              .fromTo(
                copy,
                { x: 10 },
                { x: 0, duration: 0.38, ease: "power2.out" },
                at + 0.2,
              )
              .fromTo(
                arrow,
                { x: 7 },
                { x: 0, duration: 0.35, ease: "power2.out" },
                at + 0.27,
              );
          };

          const revealHero = (timeline: gsap.core.Timeline, at: number) => {
            heroTitleTimeline?.kill();
            const titleTimeline = gsap.timeline({
              paused: true,
              onComplete: () => {
                heroTitleAnimating = false;
                heroTitleTimeline = undefined;
              },
            });
            heroTitleTimeline = titleTimeline;
            heroTitleAnimating = true;
            const rotations = [-7, 5, -4, 6, -5, 4];
            const fallDuration = 0.18;
            const bounceDuration = 0.13;
            let startAt = 0;
            titleTimeline.set(
              heroHeading.masks,
              { overflow: "visible", clipPath: "inset(-1.5em -0.4em)" },
              0,
            );
            heroHeading.chars.forEach((char, index) => {
              const rotation = rotations[index] ?? 0;
              titleTimeline
                .fromTo(
                  char,
                  {
                    yPercent: -155,
                    rotation,
                    scaleX: 0.92,
                    scaleY: 1.12,
                    autoAlpha: 0,
                    transformOrigin: "50% 100%",
                  },
                  {
                    yPercent: 7,
                    rotation: rotation * 0.2,
                    scaleX: 1.14,
                    scaleY: 0.76,
                    autoAlpha: 1,
                    duration: fallDuration,
                    ease: "power4.in",
                  },
                  startAt,
                )
                .to(
                  char,
                  {
                    yPercent: -28,
                    rotation: rotation * -0.35,
                    scaleX: 0.94,
                    scaleY: 1.13,
                    duration: bounceDuration,
                    ease: "power2.out",
                  },
                  startAt + fallDuration,
                )
                .to(
                  char,
                  {
                    yPercent: 5,
                    rotation: rotation * 0.1,
                    scaleX: 1.06,
                    scaleY: 0.92,
                    duration: 0.09,
                    ease: "power2.in",
                  },
                  startAt + fallDuration + bounceDuration,
                )
                .to(
                  char,
                  {
                    yPercent: -4,
                    scaleX: 0.99,
                    scaleY: 1.02,
                    duration: 0.07,
                    ease: "power2.out",
                  },
                  startAt + fallDuration + bounceDuration + 0.09,
                )
                .to(
                  char,
                  {
                    yPercent: 0,
                    rotation: 0,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 0.18,
                    ease: "elastic.out(1, 0.4)",
                  },
                  startAt + fallDuration + bounceDuration + 0.16,
                );
              startAt += fallDuration + bounceDuration;
            });
            const titleDuration = titleTimeline.duration();
            titleTimeline.set(
              heroHeading.masks,
              { clipPath: "none" },
              titleDuration,
            );
            timeline.call(() => titleTimeline.play(0), [], at);
            revealSplit(
              timeline,
              heroSupport,
              heroSupport.words,
              { x: 14, yPercent: 105, autoAlpha: 0 },
              {
                x: 0,
                yPercent: 0,
                autoAlpha: 1,
                duration: 0.72,
                stagger: { each: 0.1, from: "end" },
                ease: "power2.out",
              },
              at + 0.2,
            );
            revealSplit(
              timeline,
              heroEyebrow,
              heroEyebrow.chars,
              { x: 15, autoAlpha: 0 },
              {
                x: 0,
                autoAlpha: 1,
                duration: 0.48,
                stagger: { each: 0.018, from: "end" },
                ease: "power2.out",
              },
              at + 0.12,
            );
            revealSplit(
              timeline,
              heroDescription,
              heroDescription.lines,
              { x: 14, yPercent: 105, autoAlpha: 0 },
              {
                x: 0,
                yPercent: 0,
                autoAlpha: 1,
                duration: 0.58,
                stagger: { each: 0.1, from: "end" },
                ease: "power2.out",
              },
              at + 0.35,
            );
            revealButton(
              timeline,
              host.querySelector(".home-hero .premium-button")!,
              at + 0.38,
            );
          };

          const revealPanel = (
            index: number,
            timeline: gsap.core.Timeline,
            direction: number,
          ) => {
            const sign = direction > 0 ? 1 : -1;
            if (index === 0) {
              revealHero(timeline, 0.16);
            } else if (index === 1) {
              timeline.fromTo(
                host.querySelector(".home-label"),
                { x: sign * 24, autoAlpha: 0 },
                { x: 0, autoAlpha: 1, duration: 0.5 },
                0.08,
              );
              revealSplit(
                timeline,
                menuHeading,
                menuHeading.chars,
                { yPercent: 115, x: sign * 10, autoAlpha: 0 },
                {
                  yPercent: 0,
                  x: 0,
                  autoAlpha: 1,
                  duration: 0.75,
                  stagger: { each: 0.025, from: "end" },
                  ease: "power3.out",
                },
                0.12,
              );
              timeline
                .fromTo(
                  host.querySelector(".home-menu-heading > div p"),
                  { x: sign * 22, autoAlpha: 0 },
                  { x: 0, autoAlpha: 1, duration: 0.52 },
                  0.3,
                )
                .fromTo(
                  host.querySelector(".chapter-video-frame"),
                  { x: sign * 28, y: 18, rotation: 2, scale: 0.96, autoAlpha: 0 },
                  {
                    x: 0,
                    y: 0,
                    rotation: 0,
                    scale: 1,
                    autoAlpha: 1,
                    duration: 0.85,
                    ease: "power3.out",
                  },
                  0.26,
                );
              revealButton(
                timeline,
                host.querySelector(".home-menu-heading .premium-button")!,
                0.42,
              );
            } else if (index === 2) {
              timeline
                .fromTo(
                  host.querySelector(".home-story-photo img"),
                  { scale: 1.12, autoAlpha: 0 },
                  { scale: 1, autoAlpha: 1, duration: 1.05, ease: "power2.out" },
                  0,
                )
                .fromTo(
                  host.querySelector(".home-story-kicker"),
                  { x: sign * 22, autoAlpha: 0 },
                  { x: 0, autoAlpha: 1, duration: 0.5 },
                  0.08,
                )
                .fromTo(
                  host.querySelector(".home-story-copy > p"),
                  { x: sign * 18, y: 10, autoAlpha: 0 },
                  { x: 0, y: 0, autoAlpha: 1, duration: 0.6 },
                  0.4,
                )
                .fromTo(
                  host.querySelector(".home-story-mark"),
                  { rotation: -14, autoAlpha: 0 },
                  { rotation: -8, autoAlpha: 1, duration: 1, ease: "power2.out" },
                  0.2,
                );
              revealSplit(
                timeline,
                storyHeading,
                storyHeading.chars,
                { yPercent: 110, autoAlpha: 0 },
                {
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.78,
                  stagger: { each: 0.025, from: "end" },
                  ease: "power3.out",
                },
                0.14,
              );
              revealButton(
                timeline,
                host.querySelector(".home-story-copy .premium-button")!,
                0.62,
              );
            } else if (index === 3) {
              revealSplit(
                timeline,
                diningHeading,
                diningHeading.words,
                { x: sign * 24, yPercent: 90, autoAlpha: 0 },
                {
                  x: 0,
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.78,
                  stagger: { each: 0.09, from: "end" },
                  ease: "power3.out",
                },
                0.12,
              );
              timeline
                .fromTo(
                  host.querySelector(".home-dining-copy > p"),
                  { x: sign * 20, autoAlpha: 0 },
                  { x: 0, autoAlpha: 1, duration: 0.5 },
                  0.08,
                )
                .fromTo(
                  host.querySelector(".home-dining-photo img"),
                  { scale: 1.1, autoAlpha: 0 },
                  { scale: 1, autoAlpha: 1, duration: 1, ease: "power2.out" },
                  0,
                )
                .fromTo(
                  host.querySelectorAll(".home-dining-actions h3"),
                  { y: 16, autoAlpha: 0 },
                  {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.55,
                    stagger: 0.12,
                    ease: "power2.out",
                  },
                  0.38,
                );
              host
                .querySelectorAll<HTMLElement>(".home-dining-actions .premium-button")
                .forEach((button, buttonIndex) =>
                  revealButton(timeline, button, 0.48 + buttonIndex * 0.12),
                );
            } else if (index === footerIndex) {
              revealSplit(
                timeline,
                footerBrand,
                footerBrand.chars,
                { yPercent: 110, autoAlpha: 0 },
                {
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.7,
                  stagger: { each: 0.035, from: "end" },
                  ease: "power3.out",
                },
                0.12,
              );
              timeline
                .fromTo(
                  host.querySelector(".home-footer-intro p"),
                  { x: sign * 18, autoAlpha: 0 },
                  { x: 0, autoAlpha: 1, duration: 0.55 },
                  0.28,
                )
                .fromTo(
                  host.querySelector(".home-footer-intro > img"),
                  { scale: 0.92, autoAlpha: 0 },
                  { scale: 1, autoAlpha: 1, duration: 0.7, ease: "power2.out" },
                  0.2,
                )
                .fromTo(
                  host.querySelectorAll(".home-footer-links, .home-footer-visit"),
                  { x: sign * 16, autoAlpha: 0 },
                  {
                    x: 0,
                    autoAlpha: 1,
                    duration: 0.55,
                    stagger: 0.1,
                    ease: "power2.out",
                  },
                  0.3,
                )
                .fromTo(
                  host.querySelector(".home-footer-bottom"),
                  { y: 10, autoAlpha: 0 },
                  { y: 0, autoAlpha: 1, duration: 0.45 },
                  0.55,
                );
              revealButton(
                timeline,
                host.querySelector(".home-footer-intro .premium-button")!,
                0.42,
              );
            }
          };

          activate(active);
          gsap.set(panels, { autoAlpha: 0, zIndex: 0, yPercent: 0 });
          gsap.set(panels[active], { autoAlpha: 1, zIndex: 1 });
          host.dataset.controller = "ready";

          if (!reduced) {
            entrance = gsap.timeline({ defaults: { ease: "power3.out" } });
            if (active === 0) {
              revealSplit(
                entrance,
                brand,
                brand.chars,
                { yPercent: 110, autoAlpha: 0 },
                {
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.66,
                  stagger: { each: 0.04, from: "end" },
                },
                0,
              );
              revealHero(entrance, 0.08);
            } else {
              revealPanel(active, entrance, 1);
            }
            entrance.fromTo(
              indicators,
              { y: 9, scale: 0.7, autoAlpha: 0 },
              {
                y: 0,
                scale: 1,
                autoAlpha: 1,
                duration: 0.42,
                stagger: 0.07,
                ease: "back.out(1.4)",
              },
              0.42,
            );
          }

          const finishEntrance = () => {
            if (entrance?.isActive()) entrance.progress(1);
            if (heroTitleTimeline) heroTitleTimeline.progress(1);
            entrance?.kill();
            entrance = undefined;
          };

          const navigate = (
            index: number,
            direction: number,
            velocity = 0,
            focusDestination = false,
          ) => {
            index = gsap.utils.clamp(0, panels.length - 1, index);
            if (busy) return;
            if (index === active) {
              if (focusDestination) panels[index].focus({ preventScroll: true });
              return;
            }
            finishEntrance();
            busy = true;
            host.dataset.transition = "true";
            const previous = active;
            active = index;
            const focused = focusDestination || panels[previous].contains(document.activeElement);
            if (focused) host.focus({ preventScroll: true });
            activate(index);
            gsap.set(panels[previous], { autoAlpha: 1, zIndex: 1, yPercent: 0 });
            gsap.set(panels[index], {
              autoAlpha: 1,
              zIndex: 2,
              yPercent: reduced ? 0 : direction * 100,
            });
            transitionTimeline = gsap.timeline({
              defaults: {
                ...transition,
                duration: reduced ? 0 : transition.duration,
              },
              onComplete: () => {
                busy = false;
                host.dataset.transition = "false";
                gsap.set(panels[previous], {
                  autoAlpha: 0,
                  zIndex: 0,
                  yPercent: 0,
                });
                gsap.set(panels[index], { zIndex: 1, yPercent: 0 });
                if (focused && host.dataset.navigationOpen !== "true") panels[index].focus({ preventScroll: true });
              },
            });
            transitionTimeline.to(panels[index], { yPercent: 0 }, 0);
            if (!reduced) {
              const contentTimeline = gsap.timeline();
              revealPanel(index, contentTimeline, direction);
              transitionTimeline.add(contentTimeline, 0);
              if (index === footerIndex) {
                transitionTimeline.fromTo(
                  host.querySelector(".footer-bounce-path"),
                  { morphSVG: bowed },
                  {
                    morphSVG: flat,
                    duration: 1.2,
                    ease: `elastic.out(${1 + Math.min(0.4, Math.abs(velocity) / 10000)}, 0.55)`,
                  },
                  0,
                );
              }
            }
          };

          const gesture = (direction: number, observer: Observer) => {
            if (
              performance.now() < ignoreGesturesUntil ||
              gestureUsed ||
              busy ||
              host.dataset.navigationOpen === "true"
            ) return;
            gestureUsed = true;
            navigate(active + direction, direction, observer.velocityY);
          };

          const syncHash = () => {
            const index = panelIndexForId(window.location.hash.slice(1));
            if (index < 0) return;
            if (index === active) return;
            ignoreGesturesUntil = performance.now() + 450;
            if (busy) transitionTimeline?.progress(1);
            navigate(index, index > active ? 1 : -1, 0, true);
          };

          const observer = Observer.create({
            target: host,
            type: "wheel,touch",
            wheelSpeed: -1,
            tolerance: 24,
            preventDefault: true,
            ignoreCheck: (event) =>
              host.dataset.navigationOpen === "true" ||
              !!(event.target as Element)?.closest(
                "a,button,input,textarea,select,[role=dialog],[contenteditable=true]",
              ),
            onUp: (self) => gesture(1, self),
            onDown: (self) => gesture(-1, self),
            onStop: () => {
              gestureUsed = false;
            },
            onStopDelay: 0.22,
            onRelease: () => {
              gestureUsed = false;
            },
          });

          const key = (event: KeyboardEvent) => {
            if (
              host.dataset.navigationOpen === "true" ||
              (event.target as Element).closest(
                "button,input,textarea,select,[role=dialog],[contenteditable=true]",
              )
            ) {
              return;
            }
            const direction = ["ArrowDown", "PageDown", " "].includes(event.key)
              ? 1
              : ["ArrowUp", "PageUp"].includes(event.key)
                ? -1
                : 0;
            if (direction) {
              event.preventDefault();
              navigate(active + direction, direction);
            } else if (event.key === "Home" || event.key === "End") {
              event.preventDefault();
              if (event.key === "Home") navigate(0, -1);
              else navigate(panels.length - 1, 1);
            }
          };

          const click = (event: MouseEvent) => {
            if (event.defaultPrevented || host.dataset.navigationOpen === "true") return;
            const link = (event.target as Element).closest<HTMLAnchorElement>(
              'a[href^="#"]',
            );
            if (!link) return;
            const id = link.getAttribute("href")!.slice(1);
            const index =
              id === "home"
                ? 0
                : panels.findIndex((panel) =>
                    panel.querySelector(`[id="${id}"]`),
                  );
            if (index >= 0) {
              event.preventDefault();
              navigate(index, index > active ? 1 : -1);
            }
          };

          // The menu dispatches only after its exit finishes and releases focus.
          const menuNavigate = (event: Event) => {
            const { id } = (event as CustomEvent<{ id: string }>).detail;
            const index = id === "home" ? 0 : panels.findIndex((panel) =>
              Array.from(panel.querySelectorAll("[id]")).some((element) => element.id === id),
            );
            if (index < 0) return;
            if (busy) transitionTimeline?.progress(1);
            navigate(index, index > active ? 1 : -1, 0, true);
          };

          host.addEventListener("keydown", key);
          host.addEventListener("click", click);
          host.addEventListener("saloob:navigate", menuNavigate);
          window.addEventListener("hashchange", syncHash);
          let hashSyncAttempts = 0;
          const hashSyncTimer = window.setInterval(() => {
            syncHash();
            if (++hashSyncAttempts >= 15) window.clearInterval(hashSyncTimer);
          }, 100);
          const cleanups: Array<() => void> = [];
          if (
            !reduced &&
            matchMedia("(hover:hover) and (pointer:fine)").matches
          ) {
            heroHeading.chars.forEach((char) => {
              let hoverTween: gsap.core.Timeline | undefined;
              const onPointerEnter = () => {
                if (heroTitleAnimating || host.dataset.active !== "0") return;
                hoverTween?.kill();
                gsap.killTweensOf(char, "y,rotation,scaleX,scaleY");
                const rotation = gsap.utils.random(-6, 6);
                hoverTween = gsap.timeline({ defaults: { overwrite: "auto" } })
                  .to(char, {
                    y: -9,
                    rotation,
                    scaleX: 0.95,
                    scaleY: 1.08,
                    duration: 0.14,
                    ease: "power2.out",
                  })
                  .to(char, {
                    y: 1,
                    rotation: rotation * -0.35,
                    scaleX: 1.07,
                    scaleY: 0.92,
                    duration: 0.12,
                    ease: "power2.in",
                  })
                  .to(char, {
                    y: 0,
                    rotation: 0,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 0.48,
                    ease: "elastic.out(1, 0.4)",
                  });
              };
              char.addEventListener("pointerenter", onPointerEnter);
              cleanups.push(() => {
                char.removeEventListener("pointerenter", onPointerEnter);
                hoverTween?.kill();
                gsap.killTweensOf(char, "y,rotation,scaleX,scaleY");
                gsap.set(char, { clearProps: "transform,transformOrigin" });
              });
            });
          }
          if (
            !reduced &&
            matchMedia("(hover:hover) and (pointer:fine)").matches
          ) {
            host.querySelectorAll<HTMLElement>(".premium-button").forEach((zone) => {
              const target = zone.querySelector<HTMLElement>(".premium-button__surface");
              if (!target) return;
              const move = (event: PointerEvent) => {
                const rect = zone.getBoundingClientRect();
                const x = gsap.utils.mapRange(
                  0,
                  rect.width,
                  -1,
                  1,
                  event.clientX - rect.left,
                );
                const y = gsap.utils.mapRange(
                  0,
                  rect.height,
                  -1,
                  1,
                  event.clientY - rect.top,
                );
                gsap.to(target, {
                  x: x * 10,
                  y: y * 7,
                  rotationX: y * -5,
                  rotationY: x * 7,
                  duration: 0.4,
                  ease: "power2.out",
                  overwrite: "auto",
                });
              };
              const leave = () => {
                gsap.to(target, {
                  x: 0,
                  y: 0,
                  rotationX: 0,
                  rotationY: 0,
                  duration: 0.7,
                  ease: "elastic.out(1, 0.4)",
                  overwrite: "auto",
                });
              };
              zone.addEventListener("pointermove", move);
              zone.addEventListener("pointerleave", leave);
              cleanups.push(() => {
                zone.removeEventListener("pointermove", move);
                zone.removeEventListener("pointerleave", leave);
                gsap.killTweensOf(target, "x,y,rotationX,rotationY");
              });
            });
          }

          return () => {
            observer.kill();
            transitionTimeline?.kill();
            entrance?.kill();
            heroTitleTimeline?.kill();
            cleanups.forEach((cleanup) => cleanup());
            splitTexts.forEach((item) => item.revert());
            host.removeEventListener("keydown", key);
            host.removeEventListener("click", click);
            host.removeEventListener("saloob:navigate", menuNavigate);
            window.removeEventListener("hashchange", syncHash);
            window.clearInterval(hashSyncTimer);
            delete host.dataset.controller;
          };
        },
      );
    }, host);

    return () => {
      media.revert();
      context.revert();
    };
  }, [root, ready]);
}
