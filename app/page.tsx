"use client";

import { useEffect, useRef } from "react";
import { animateIntro } from "../components/animateIntro";
import HTMLFlipBook from "react-pageflip";
import Intro from "../components/Intro";

export default function Home() {
  const width = typeof window === "undefined" ? 1024 : window.innerWidth;
  const height = typeof window === "undefined" ? 768 : window.innerHeight;

  const cover = useRef<HTMLDivElement>(null);
  const cleanup = useRef<() => void>(undefined);

  useEffect(() => {
    return () => cleanup.current?.();
  }, []);

  return (
    <main className="grid min-h-svh place-items-center bg-green text-center text-cream">

      <div ref={cover} className="fixed inset-0 overflow-hidden">

        <HTMLFlipBook
          className="intro-book" style={{ width: "100%", height: "100%" }}
          width={width} height={height} size="fixed"
          minWidth={width} maxWidth={width}
          minHeight={height} maxHeight={height}
          startPage={0} startZIndex={1} autoSize={false} usePortrait
          drawShadow maxShadowOpacity={1} flippingTime={1500}
          showCover={false} showPageCorners={false} mobileScrollSupport={false}
          useMouseEvents={false} clickEventForward={false} disableFlipByClick swipeDistance={30}
          onInit={({ object }) => {
            cleanup.current?.();
            const scene = cover.current?.querySelector<HTMLElement>(".intro-scene");
            if (scene) cleanup.current = animateIntro(scene, object);
          }}

          onFlip={({ data }) => { if (data === 1) cleanup.current?.(); }}
        >
          <div className="intro-cover"><Intro /></div>
          <div>
            <div className="grid h-full content-center bg-green">
              <h1 className="font-display text-4xl">Welcome to Saloob</h1>
              <p className="text-lg">FILIPINO KITCHEN & TABLE</p>
            </div>
          </div>
        </HTMLFlipBook>

      </div>

    </main>
  );
}

