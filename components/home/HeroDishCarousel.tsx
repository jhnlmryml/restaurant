"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

const dishes = [
  {
    image: "inasal.png",
    name: "Chicken Inasal",
    alt: "Charcoal-grilled chicken inasal with garlic rice, sawsawan and calamansi",
  },
  {
    image: "adobo.png",
    name: "Smoked Adobo",
    alt: "Smoked Filipino adobo served with rice",
  },
  {
    image: "kare-kare.png",
    name: "Kare-Kare",
    alt: "Filipino kare-kare with a rich peanut sauce",
  },
  {
    image: "lechon-kawali.png",
    name: "Lechon Kawali",
    alt: "Crispy Filipino lechon kawali",
  },
  {
    image: "sisig.png",
    name: "Sizzling Sisig",
    alt: "Filipino sisig served sizzling",
  },
];

type HeroDishCarouselProps = {
  panelRef: RefObject<HTMLElement | null>;
  ready: boolean;
  onFirstImageReady: () => void;
};

export default function HeroDishCarousel({
  panelRef,
  ready,
  onFirstImageReady,
}: HeroDishCarouselProps) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !ready) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let motionEnabled = !motionPreference.matches;
    const panel = panelRef.current;
    const tilt = element.querySelector<HTMLElement>(".hero-plate-tilt");
    const float = element.querySelector<HTMLElement>(".hero-plate-float");
    const layers = Array.from(
      element.querySelectorAll<HTMLElement>("[data-dish-layer]"),
    );
    const labels = Array.from(
      element.querySelectorAll<HTMLElement>("[data-dish-label]"),
    );
    const announcement = element.querySelector<HTMLElement>(
      ".hero-dish-announcement",
    );

    if (!panel || !tilt || !float || !announcement) return;

    let current = 0;
    let isActive = panel.dataset.active !== "false";
    let isHovered = false;
    let transition: gsap.core.Timeline | undefined;
    let timer: gsap.core.Tween | undefined;
    let floating: gsap.core.Tween | undefined;
    let quickX: ((value: number) => void) | undefined;
    let quickY: ((value: number) => void) | undefined;
    let quickRotationX: ((value: number) => void) | undefined;
    let quickRotationY: ((value: number) => void) | undefined;

    gsap.set(layers, {
      autoAlpha: 0,
      yPercent: 0,
      rotation: 0,
      scale: 1,
      zIndex: 0,
    });
    gsap.set(labels, { autoAlpha: 0 });
    gsap.set(layers[0], { autoAlpha: 1, zIndex: 1 });
    gsap.set(labels[0], { autoAlpha: 1 });
    gsap.set(labels[0].querySelectorAll(".hero-dish-label-char"), {
      yPercent: 0,
      autoAlpha: 1,
    });

    const setActiveDish = (index: number) => {
      element.setAttribute(
        "aria-label",
        `${dishes[index].name}: ${dishes[index].alt}`,
      );
      announcement.textContent = dishes[index].name;
    };

    const scheduleNext = () => {
      if (!motionEnabled || !isActive || isHovered || transition || timer) return;
      timer = gsap.delayedCall(6, () => {
        timer = undefined;
        advance();
      });
    };

    const advance = () => {
      if (!motionEnabled || !isActive || isHovered || transition) return;
      const next = (current + 1) % dishes.length;
      const outgoing = layers[current];
      const incoming = layers[next];
      const outgoingLabel = labels[current];
      const incomingLabel = labels[next];

      gsap.set(incoming, {
        autoAlpha: 0,
        yPercent: -118,
        rotation: -2.2,
        scale: 1,
        zIndex: 0,
      });
      gsap.set(incomingLabel, { autoAlpha: 0 });
      gsap.set(incomingLabel.querySelectorAll(".hero-dish-label-char"), {
        yPercent: 110,
        autoAlpha: 0,
      });
      setActiveDish(next);
      current = next;

      transition = gsap.timeline({
        onComplete: () => {
          gsap.set(outgoing, {
            autoAlpha: 0,
            yPercent: 0,
            rotation: 0,
            scale: 1,
            zIndex: 0,
          });
          gsap.set(incoming, {
            autoAlpha: 1,
            yPercent: 0,
            rotation: 0,
            scale: 1,
            zIndex: 1,
          });
          gsap.set(outgoingLabel, { autoAlpha: 0 });
          transition = undefined;
          scheduleNext();
        },
      });
      transition
        .to(
          outgoing,
          {
            autoAlpha: 0,
            duration: 0.3,
            ease: "power1.out",
          },
          0,
        )
        .to(
          outgoingLabel.querySelectorAll(".hero-dish-label-char"),
          {
            yPercent: -110,
            autoAlpha: 0,
            duration: 0.22,
            stagger: 0.015,
            ease: "power2.in",
          },
          0.12,
        )
        .set(
          outgoing,
          { yPercent: 0, rotation: 0, scale: 1, zIndex: 0 },
          0.32,
        )
        .set(outgoingLabel, { autoAlpha: 0 }, 0.58)
        .set(
          incoming,
          {
            autoAlpha: 1,
            yPercent: -118,
            rotation: -2.2,
            scale: 1,
            zIndex: 2,
          },
          0.32,
        )
        .set(incomingLabel, { autoAlpha: 1 }, 0.32)
        .set(
          incomingLabel.querySelectorAll(".hero-dish-label-char"),
          { yPercent: 110, autoAlpha: 0 },
          0.32,
        )
        .to(
          incoming,
          {
            yPercent: 1.8,
            rotation: 1.15,
            scale: 0.995,
            duration: 0.68,
            ease: "power2.in",
          },
          0.32,
        )
        .to(
          incoming,
          {
            yPercent: -0.8,
            rotation: -0.55,
            scale: 1.003,
            duration: 0.16,
            ease: "power1.out",
          },
          1,
        )
        .to(
          incoming,
          {
            yPercent: 0.3,
            rotation: 0.2,
            scale: 0.999,
            duration: 0.14,
            ease: "power1.inOut",
          },
          1.16,
        )
        .to(
          incoming,
          {
            yPercent: 0,
            rotation: 0,
            scale: 1,
            duration: 0.2,
            ease: "power1.out",
          },
          1.3,
        )
        .to(
          incomingLabel.querySelectorAll(".hero-dish-label-char"),
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.38,
            stagger: 0.024,
            ease: "power3.out",
          },
          0.58,
        );
    };

    const setPanelActive = (event: Event) => {
      isActive = (event as CustomEvent<boolean>).detail;
      if (!isActive) {
        isHovered = false;
        floating?.kill();
        floating = undefined;
        if (motionEnabled) {
          gsap.to(float, { y: 0, duration: 0.45, ease: "power2.out" });
          quickX?.(0);
          quickY?.(0);
          quickRotationX?.(0);
          quickRotationY?.(0);
        }
        timer?.pause();
        transition?.pause();
        return;
      }
      timer?.resume();
      transition?.resume();
      scheduleNext();
    };

    const hoverCapable = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const onPointerEnter = () => {
      if (!motionEnabled || !isActive) return;
      isHovered = true;
      timer?.pause();
      transition?.pause();
      floating = gsap.to(float, {
        y: -5,
        duration: 1.8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!motionEnabled || !isHovered) return;
      const bounds = element.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      quickX?.((x - 0.5) * 16);
      quickY?.((y - 0.5) * 12);
      quickRotationY?.((x - 0.5) * 9);
      quickRotationX?.((0.5 - y) * 7);
    };
    const onPointerLeave = () => {
      if (!isHovered) return;
      isHovered = false;
      floating?.kill();
      floating = undefined;
      if (!motionEnabled) return;
      gsap.to(float, { y: 0, duration: 0.65, ease: "power2.out" });
      quickX?.(0);
      quickY?.(0);
      quickRotationX?.(0);
      quickRotationY?.(0);
      if (!isActive) return;
      transition?.resume();
      timer?.resume();
      scheduleNext();
    };

    const onMotionPreferenceChange = () => {
      motionEnabled = !motionPreference.matches;
      if (motionEnabled) {
        scheduleNext();
        return;
      }

      isHovered = false;
      timer?.kill();
      timer = undefined;
      transition?.kill();
      transition = undefined;
      floating?.kill();
      floating = undefined;
      gsap.set(layers, {
        autoAlpha: 0,
        yPercent: 0,
        rotation: 0,
        scale: 1,
        zIndex: 0,
      });
      gsap.set(layers[current], { autoAlpha: 1, zIndex: 1 });
      gsap.set(labels, { autoAlpha: 0 });
      gsap.set(labels[current], { autoAlpha: 1 });
      gsap.set(labels[current].querySelectorAll(".hero-dish-label-char"), {
        yPercent: 0,
        autoAlpha: 1,
      });
      gsap.set(tilt, { x: 0, y: 0, rotationX: 0, rotationY: 0 });
      gsap.set(float, { y: 0 });
    };

    panel.addEventListener("panelactivity", setPanelActive);
    motionPreference.addEventListener("change", onMotionPreferenceChange);
    if (hoverCapable) {
      quickX = gsap.quickTo(tilt, "x", { duration: 0.4, ease: "power3.out" });
      quickY = gsap.quickTo(tilt, "y", { duration: 0.4, ease: "power3.out" });
      quickRotationX = gsap.quickTo(tilt, "rotationX", {
        duration: 0.4,
        ease: "power3.out",
      });
      quickRotationY = gsap.quickTo(tilt, "rotationY", {
        duration: 0.4,
        ease: "power3.out",
      });
      element.addEventListener("pointerenter", onPointerEnter);
      element.addEventListener("pointermove", onPointerMove);
      element.addEventListener("pointerleave", onPointerLeave);
    }

    scheduleNext();

    return () => {
      panel.removeEventListener("panelactivity", setPanelActive);
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
      element.removeEventListener("pointerenter", onPointerEnter);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerleave", onPointerLeave);
      timer?.kill();
      transition?.kill();
      floating?.kill();
      gsap.killTweensOf([tilt, float]);
    };
  }, [panelRef, ready]);

  return (
    <div
      className="hero-plate"
      ref={root}
      role="group"
      aria-label={`${dishes[0].name}: ${dishes[0].alt}`}
    >
      <div className="hero-plate-tilt">
        <div className="hero-plate-float">
          <div className="hero-dish-layers">
            {dishes.map((dish, index) => (
              <div
                className="hero-dish-layer"
                data-dish-layer
                key={dish.image}
                aria-hidden="true"
              >
                <Image
                  src={`/images/favorites/${dish.image}`}
                  width={1254}
                  height={1254}
                  sizes="(max-width: 700px) min(82vw, 42vh), min(53vw, 56vh, 620px)"
                  alt=""
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : undefined}
                  onLoad={index === 0 ? onFirstImageReady : undefined}
                  onError={index === 0 ? onFirstImageReady : undefined}
                />
              </div>
            ))}
          </div>
          <div className="hero-dish-labels" aria-hidden="true">
            {dishes.map((dish, index) => (
              <div
                className="hero-dish-label"
                data-dish-label
                key={dish.name}
              >
                {dish.name.split("").map((character, characterIndex) => (
                  <span className="hero-dish-label-char" key={characterIndex}>
                    {character === " " ? "\u00a0" : character}
                  </span>
                ))}
                {index === 0 && (
                  <span className="hero-dish-label-char hero-dish-label-spark">
                    !
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <span className="hero-dish-announcement sr-only" aria-live="polite" aria-atomic="true">
        {dishes[0].name}
      </span>
    </div>
  );
}
