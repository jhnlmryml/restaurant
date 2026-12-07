"use client";

import { useLayoutEffect, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { arc, motion, useAnimate, useMotionValue } from "motion/react";

type Rect = Pick<DOMRect, "left" | "top" | "width" | "height">;

const subscribeToMount = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

export interface BasketFlight {
  id: number;
  dishId: string;
  name: string;
  src: string;
  from: Rect;
  to: Rect;
  objectFit: CSSProperties["objectFit"];
  objectPosition: string;
  padding: string;
  mixBlendMode: CSSProperties["mixBlendMode"];
  borderRadius: string;
}

export interface BasketImpactVelocity {
  x: number;
  y: number;
}

function FlyingImage({
  flight,
  onImpact,
  onComplete,
}: {
  flight: BasketFlight;
  onImpact: (flight: BasketFlight, velocity: BasketImpactVelocity) => void;
  onComplete: (id: number) => void;
}) {
  const [scope, animate] = useAnimate<HTMLImageElement>();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useLayoutEffect(() => {
    const image = scope.current;
    if (!image) {
      onImpact(flight, { x: 0, y: 0 });
      onComplete(flight.id);
      return;
    }

    const dx = flight.to.left + flight.to.width / 2 - (flight.from.left + flight.from.width / 2);
    const dy = flight.to.top + flight.to.height / 2 - (flight.from.top + flight.from.height / 2);
    const scale = Math.min(flight.to.width / flight.from.width, flight.to.height / flight.from.height, 1);
    let cancelled = false;
    let playback: ReturnType<typeof animate> | null = null;

    playback = animate(
      image,
      {
        x: dx,
        y: dy,
        scale,
        opacity: [1, 1, 0],
      },
      {
        duration: 0.45,
        path: arc({ strength: 0.5, peak: 0.15, rotate: 0.9, direction: "cw" }),
        ease: [0.74, 0.18, 0.93, 0.69],
        opacity: { inherit: true, times: [0, 0.95, 1] },
      },
    );

    void playback.then(() => {
      if (cancelled) return;
      onImpact(flight, { x: x.getVelocity(), y: y.getVelocity() });
      onComplete(flight.id);
    });

    return () => {
      cancelled = true;
      playback?.stop();
    };
  }, [animate, flight, onComplete, onImpact, scope, x, y]);

  return (
    <motion.img
      ref={scope}
      src={flight.src}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      style={{
        position: "fixed",
        left: flight.from.left,
        top: flight.from.top,
        width: flight.from.width,
        height: flight.from.height,
        objectFit: flight.objectFit,
        objectPosition: flight.objectPosition,
        padding: flight.padding,
        mixBlendMode: flight.mixBlendMode,
        borderRadius: flight.borderRadius,
        transformOrigin: "center center",
        pointerEvents: "none",
        zIndex: 12003,
        willChange: "transform, opacity",
        x,
        y,
      }}
      className="market-flight-image"
    />
  );
}

export default function AddToBasketFlight({
  flights,
  onImpact,
  onComplete,
}: {
  flights: BasketFlight[];
  onImpact: (flight: BasketFlight, velocity: BasketImpactVelocity) => void;
  onComplete: (id: number) => void;
}) {
  const mounted = useSyncExternalStore(subscribeToMount, getMountedSnapshot, getServerSnapshot);

  if (!mounted) return null;

  return createPortal(
    <div className="market-flight-layer" aria-hidden="true">
      {flights.map(flight => (
        <FlyingImage
          key={flight.id}
          flight={flight}
          onImpact={onImpact}
          onComplete={onComplete}
        />
      ))}
    </div>,
    document.body,
  );
}
