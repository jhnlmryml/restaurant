"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { createNavigationTimeline } from "./navigationTimeline";

export function useNavigationController(
  navigationRef: RefObject<HTMLDivElement | null>,
  homeRef: RefObject<HTMLDivElement | null>,
  ready: boolean,
) {
  const toggleRef = useRef<() => void>(() => {});
  const toggle = useCallback(() => toggleRef.current(), []);

  useLayoutEffect(() => {
    const root = navigationRef.current;
    const home = homeRef.current;
    if (!root || !home || !ready) return;

    const button = root.querySelector<HTMLButtonElement>(".navigation-toggle")!;
    const overlay = root.querySelector<HTMLElement>(".navigation-overlay")!;
    const backdrop = root.querySelector<HTMLElement>(".navigation-backdrop")!;
    const firstLink = root.querySelector<HTMLAnchorElement>(".navigation-link")!;
    const headerControls = [root.querySelector<HTMLElement>(".home-brand")!, button];
    const palette = getComputedStyle(home);
    const lightInk = palette.getPropertyValue("--cream").trim();
    const darkInk = palette.getPropertyValue("--green").trim();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const background = Array.from(home.children).filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== root,
    );
    let isOpen = false;
    let engaged = false;
    let pendingRoute: string | null = null;
    let previousFocus: HTMLElement | null = null;
    let restoreBackground: (() => void) | undefined;
    let timeline: gsap.core.Timeline;
    let enterEnd = 0;
    let exitTimeline: gsap.core.Timeline | undefined;
    let createExit: ReturnType<typeof createNavigationTimeline>["createExit"];
    function reopen() { setOpen(true); }

    // Follow the actual surface under each control, including rotated panels
    // during exit. The transparent header stays legible throughout the motion.
    const updateHeaderContrast = () => {
      if (!engaged) return;
      headerControls.forEach((control) => {
        const rect = control.getBoundingClientRect();
        const panel = document.elementsFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
          .map((element) => element.closest(".navigation-panel"))
          .find(Boolean);
        const lightSurface = panel?.matches(".navigation-panel--primary, .navigation-panel--visit");
        control.style.color = lightSurface ? darkInk : lightInk;
      });
    };

    const focusFirstLink = () => {
      root.dataset.state = "open";
      updateHeaderContrast();
      if (document.activeElement === button) firstLink.focus({ preventScroll: true });
    };

    const release = () => {
      if (isOpen) {
        // Queue reopening until the fall finishes; reset only offscreen.
        overlay.style.visibility = "hidden";
        timeline.pause(0, true);
        exitTimeline = undefined;
        reopen?.();
        return;
      }
      root.dataset.state = "closed";
      overlay.style.visibility = "hidden";
      overlay.style.pointerEvents = "none";
      // Move focus before hiding/inerting the content that might contain it.
      if (root.contains(document.activeElement)) {
        (previousFocus?.isConnected ? previousFocus : button).focus({ preventScroll: true });
      }
      overlay.inert = true;
      overlay.setAttribute("aria-hidden", "true");
      root.removeAttribute("role");
      root.removeAttribute("aria-modal");
      root.removeAttribute("aria-label");
      delete home.dataset.navigationOpen;
      restoreBackground?.();
      restoreBackground = undefined;
      engaged = false;
      headerControls.forEach((control) => control.style.removeProperty("color"));
      // Reset only while hidden. A subsequent open starts from the same pose.
      exitTimeline?.kill();
      exitTimeline = undefined;
      timeline.pause(0, true);
      if (pendingRoute) {
        const id = pendingRoute;
        pendingRoute = null;
        home.dispatchEvent(new CustomEvent("saloob:navigate", { detail: { id } }));
      }
    };

    const context = gsap.context(() => {
      ({ timeline, enterEnd, createExit } = createNavigationTimeline(root, focusFirstLink));
      timeline.eventCallback("onUpdate", updateHeaderContrast);
    }, root);

    const engage = () => {
      if (engaged) return;
      engaged = true;
      root.querySelector<HTMLElement>(".navigation-primary-content")!.scrollTop = 0;
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : button;
      const inertStates = background.map((element) => element.inert);
      const htmlOverflow = document.documentElement.style.overflow;
      const bodyOverflow = document.body.style.overflow;
      background.forEach((element) => { element.inert = true; });
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      restoreBackground = () => {
        background.forEach((element, index) => { element.inert = inertStates[index]; });
        document.documentElement.style.overflow = htmlOverflow;
        document.body.style.overflow = bodyOverflow;
      };
      home.dataset.navigationOpen = "true";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-label", "SALOOB navigation");
      overlay.inert = false;
      overlay.setAttribute("aria-hidden", "false");
      overlay.style.visibility = "visible";
      overlay.style.pointerEvents = "auto";
      button.focus({ preventScroll: true });
      updateHeaderContrast();
    };

    const setOpen = (next: boolean) => {
      isOpen = next;
      button.setAttribute("aria-expanded", String(next));
      button.setAttribute("aria-label", next ? "Close menu" : "Open menu");
      if (next) {
        pendingRoute = null;
        if (exitTimeline?.isActive() && !motion.matches) return;
        exitTimeline?.kill();
        exitTimeline = undefined;
        overlay.style.visibility = "visible";
        engage();
        root.dataset.state = "opening";
        if (motion.matches) {
          timeline.pause(enterEnd, true);
          focusFirstLink();
        } else {
          timeline.play();
        }
      } else {
        root.dataset.state = "closing";
        timeline.pause();
        if (motion.matches) {
          release();
        } else if (!exitTimeline?.isActive()) {
          exitTimeline?.kill();
          exitTimeline = createExit(release, updateHeaderContrast);
          exitTimeline.play();
        }
      }
    };
    toggleRef.current = () => setOpen(!isOpen);

    const close = () => { if (isOpen) setOpen(false); };
    const keydown = (event: KeyboardEvent) => {
      if (!engaged) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
        button.focus({ preventScroll: true });
      } else if (event.key === "Tab") {
        const focusable = Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const focusin = (event: FocusEvent) => {
      if (engaged && !root.contains(event.target as Node)) button.focus({ preventScroll: true });
    };
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || !engaged || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      event.stopPropagation();
      pendingRoute = link.hash.slice(1);
      setOpen(false);
    };
    const syncCurrentRoute = () => {
      const index = Number(home.dataset.active ?? 0);
      root.querySelectorAll(".navigation-link").forEach((link, linkIndex) => {
        if (index === linkIndex) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    const currentRouteObserver = new MutationObserver(syncCurrentRoute);
    currentRouteObserver.observe(home, { attributes: true, attributeFilter: ["data-active"] });
    syncCurrentRoute();

    const motionChange = () => {
      if (!motion.matches || !engaged) return;
      if (isOpen) {
        exitTimeline?.kill();
        exitTimeline = undefined;
        timeline.pause(enterEnd, true);
        focusFirstLink();
      } else release();
    };

    root.addEventListener("click", click, true);
    backdrop.addEventListener("click", close);
    document.addEventListener("keydown", keydown, true);
    document.addEventListener("focusin", focusin);
    motion.addEventListener("change", motionChange);
    window.addEventListener("resize", updateHeaderContrast);

    return () => {
      toggleRef.current = () => {};
      root.removeEventListener("click", click, true);
      backdrop.removeEventListener("click", close);
      document.removeEventListener("keydown", keydown, true);
      document.removeEventListener("focusin", focusin);
      motion.removeEventListener("change", motionChange);
      window.removeEventListener("resize", updateHeaderContrast);
      currentRouteObserver.disconnect();
      isOpen = false;
      pendingRoute = null;
      release();
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Open menu");
      exitTimeline?.kill();
      context.revert();
    };
  }, [navigationRef, homeRef, ready]);

  return { toggle };
}
