import { gsap } from "gsap";

/** Choreography from https://codepen.io/GreenSock/full/qEaKJZr.
 * Separate entrance and independent falling exit timelines.
 * Keep selectors scoped so the intro and page transitions are never targeted.
 */
export function createNavigationTimeline(root: HTMLElement, onOpen: () => void) {
  const select = gsap.utils.selector(root);
  const top = select('[data-bar="top"]');
  const middle = select('[data-bar="middle"]');
  const bottom = select('[data-bar="bottom"]');
  const panels = select(".navigation-panel");
  const backdrop = select(".navigation-backdrop");
  const note = select(".navigation-note");

  gsap.set(backdrop, { opacity: 0 });
  gsap.set(note, { opacity: 0, y: 8 });

  const timeline = gsap.timeline({ paused: true })
    .to(backdrop, {
      opacity: 1, duration: 0.4, ease: "power2.out", easeReverse: "power4.out",
    }, 0)
    .fromTo(panels, { x: "110%", y: 0, rotation: 0 }, {
      x: "0%", y: 0, rotation: 0, duration: 0.6, ease: "back.out",
      easeReverse: "power3.in", stagger: 0.1,
    }, 0)
    .fromTo(select(".navigation-item"), { opacity: 0, x: -20 }, {
      opacity: 1, x: 0, duration: 1.2, ease: "expo.out",
      easeReverse: "power3.in", stagger: 0.03,
    }, 0.1)
    .fromTo(top, { attr: { x1: 3, y1: 7, x2: 17, y2: 7 } }, {
      attr: { x1: 5, y1: 5, x2: 15, y2: 15 }, duration: 0.35,
      ease: "back.out(1.4)", easeReverse: "power3.out",
    }, 0.06)
    .fromTo(bottom, { attr: { x1: 3, y1: 13, x2: 17, y2: 13 } }, {
      attr: { x1: 15, y1: 5, x2: 5, y2: 15 }, duration: 0.35,
      ease: "back.out(1.4)", easeReverse: "power3.out",
    }, 0.06)
    // The reference leaves the middle stroke in place; fade it for a clean X.
    .to(middle, { opacity: 0, duration: 0.2, easeReverse: "power3.out" }, 0.06)
    .to(note, {
      opacity: 1, y: 0, duration: 0.3, ease: "power3.out", easeReverse: "power4.out",
    }, 0.4)
    .eventCallback("onComplete", onOpen);

  const enterEnd = timeline.duration();
  const createExit = (onComplete: () => void, onUpdate: () => void) => {
    const exit = gsap.timeline({ paused: true, onComplete, onUpdate });
    exit.to(top, { attr: { x1: 3, y1: 7, x2: 17, y2: 7 }, duration: 0.2 }, 0)
      .to(bottom, { attr: { x1: 3, y1: 13, x2: 17, y2: 13 }, duration: 0.2 }, 0)
      .to(middle, { opacity: 1, duration: 0.2 }, 0);
    [...panels].reverse().forEach((panel: HTMLElement, index: number) => {
      const rect = panel.getBoundingClientRect();
      const currentY = Number(gsap.getProperty(panel, "y"));
      // The diagonal provides clearance even while the panel is rotated.
      exit.to(panel, {
        y: currentY + window.innerHeight - rect.top + Math.hypot(rect.width, rect.height) + 32,
        rotation: index % 2 ? -7 : 6,
        duration: 1, ease: "power3.in",
      }, index * 0.06);
    });
    exit.to(backdrop, { opacity: 0, duration: 0.3, ease: "power2.inOut" });
    return exit;
  };
  return { timeline, enterEnd, createExit };
}
