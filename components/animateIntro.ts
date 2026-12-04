import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
interface PageFlip {
  getCurrentPageIndex(): number;
  turnToPage(index: number): void;
  flipNext(corner: "bottom"): void;
}

gsap.registerPlugin(SplitText);

export function animateIntro(scene: HTMLElement, book: PageFlip) {
  const media = gsap.matchMedia();
  let disposed = false;

  async function start() {
    const leaves = Array.from(scene.querySelectorAll<HTMLImageElement>(".intro-sprig img"));
    // Request the actual typeface before splitting, even on a cold refresh.
    const subtext = scene.querySelector(".intro-subtext")!;
    await Promise.allSettled([
      document.fonts.load(getComputedStyle(subtext).font),
      document.fonts.ready,
      ...leaves.map((leaf) => leaf.decode()),
    ]);
    if (disposed || book.getCurrentPageIndex() !== 0) return;

    media.add({ reduce: "(prefers-reduced-motion: reduce)", normal: "(prefers-reduced-motion: no-preference)" }, (context) => {
      if (book.getCurrentPageIndex() !== 0) return;
      const master = gsap.timeline();
      if (context.conditions?.reduce) {
        master.set(scene, { visibility: "visible" }).call(() => book.turnToPage(1), [], 2.4);
        return;
      }

      const brand = SplitText.create(scene.querySelector(".intro-name")!, { type: "chars", mask: "chars" });
      const line = SplitText.create(subtext, { type: "words", mask: "words" });
      const sway = gsap.to(leaves, {
        rotation: (i) => (i % 2 ? -1 : 1) * (3 + i % 4),
        duration: (i) => 3 + (i % 5) / 2, ease: "sine.inOut", repeat: -1, yoyo: true,
      });

      const bowl = scene.querySelector<SVGPathElement>(".intro-bowl")!;
      const bowlPosition = scene.querySelector<SVGGElement>(".intro-bowl-position")!;
      const outlineLength = bowl.getTotalLength();
      const outline = Array.from({ length: 513 }, (_, i) => bowl.getPointAtLength(outlineLength * i / 512));
      const contact = outline.reduce((lowest, point) => point.y > lowest.y ? point : lowest);
      const keepBowlGrounded = () => {
        const radians = Number(gsap.getProperty(bowl, "rotation")) * Math.PI / 180;
        const sin = Math.sin(radians);
        const cos = Math.cos(radians);
        // Compensate for the curved underside without translating sideways or bouncing.
        const lowest = Math.max(...outline.map((point) =>
          (point.x - contact.x) * sin + (point.y - contact.y) * cos));
        gsap.set(bowlPosition, { y: -lowest });
      };

      master.set(scene, { visibility: "visible" }, 0)
        .set(bowl, { svgOrigin: `${contact.x} ${contact.y}`, rotation: 0 }, 0)
        .set(bowlPosition, { y: -1440 }, 0)
        .set(".intro-sun", { y: 615, autoAlpha: 0 }, 0)
        .set(".ink-leaf", { strokeDasharray: "1 2", strokeDashoffset: 1, visibility: "hidden" }, 0)
        .set(".intro-logo-leaf", { svgOrigin: "955.289 1279.24", rotation: 7, skewX: -6 }, 0)
        .from(leaves, { opacity: 0, duration: 0.44, stagger: 0.04 }, 0)
        .to(bowlPosition, { y: 0, duration: 0.78, ease: "power1.in" }, 0.8)
        .to(bowl, { rotation: -15, duration: 0.32, ease: "sine.out", onUpdate: keepBowlGrounded })
        .to(bowl, { rotation: 10, duration: 0.5, ease: "sine.inOut", onUpdate: keepBowlGrounded })
        .to(bowl, { rotation: -6, duration: 0.44, ease: "sine.inOut", onUpdate: keepBowlGrounded })
        .to(bowl, { rotation: 3, duration: 0.38, ease: "sine.inOut", onUpdate: keepBowlGrounded })
        .to(bowl, { rotation: -1, duration: 0.32, ease: "sine.inOut", onUpdate: keepBowlGrounded })
        .to(bowl, { rotation: 0, duration: 0.28, ease: "sine.inOut", onUpdate: keepBowlGrounded })
        .addLabel("bowlSettled")
        .set(".intro-sun", { autoAlpha: 1 }, "bowlSettled+=0.18")
        .to(".intro-sun", { y: 0, duration: 1.35, ease: "sine.inOut" })
        .addLabel("sunRisen")
        .addLabel("leafSprouting", "sunRisen+=0.15")
        .set(".ink-leaf", { visibility: "visible" }, "leafSprouting")
        // Trace the curved midrib as the blade unfurls around its anchored base.
        .to(".ink-leaf", { strokeDashoffset: 0, autoRound: false, duration: 0.88, ease: "sine.inOut" }, "leafSprouting")
        .to(".intro-logo-leaf", { rotation: -0.8, skewX: 0, duration: 0.88, ease: "power2.out" }, "leafSprouting")
        .to(".intro-logo-leaf", { rotation: 0, duration: 0.22, ease: "sine.inOut" })
        .from(brand.chars, { yPercent: 110, duration: 0.65, stagger: 0.055, ease: "power3.out" }, 0.8)
        .from(line.words, { yPercent: 70, opacity: 0, duration: 0.65, stagger: 0.055 }, 1.25)
        .addLabel("entranceComplete")
        .call(() => book.flipNext("bottom"), [], "entranceComplete+=0.5");
      return () => { sway.kill(); brand.revert(); line.revert(); };
    }, scene);
  }

  void start();
  return () => { disposed = true; media.revert(); };
}

