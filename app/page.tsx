"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import HTMLFlipBook from "react-pageflip";
import { animateIntro } from "../components/animateIntro";
import Homepage from "../components/Homepage";
import Intro from "../components/Intro";

export default function Home() {
  const width = typeof window === "undefined" ? 1024 : window.innerWidth;
  const height = typeof window === "undefined" ? 768 : window.innerHeight;
  const [homepageReady, setHomepageReady] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [flipbookInitialized, setFlipbookInitialized] = useState(false);
  const homepageRoot = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const book = useRef<Parameters<typeof animateIntro>[1] | null>(null);
  const homepageBackgroundReady = useRef(false);
  const peelBackgroundReady = useRef(false);
  const introStarted = useRef(false);
  const cleanup = useRef<(() => void) | undefined>(undefined);

  const startIntro = useCallback(() => {
    const scene = cover.current?.querySelector<HTMLElement>(".intro-scene");
    const pageFlip = book.current;
    if (
      !homepageBackgroundReady.current ||
      !peelBackgroundReady.current ||
      !scene ||
      !pageFlip ||
      introStarted.current
    ) {
      return;
    }

    introStarted.current = true;
    cleanup.current = animateIntro(scene, pageFlip);
  }, []);

  const onHeroBackgroundReady = useCallback(() => {
    homepageBackgroundReady.current = true;
    startIntro();
  }, [startIntro]);

  useEffect(() => () => cleanup.current?.(), []);

  return (
    <main className="relative h-dvh overflow-hidden select-none">
      <Homepage
        ready={homepageReady}
        rootRef={homepageRoot}
        onHeroBackgroundReady={onHeroBackgroundReady}
      />

      {introVisible && (
        <div
          ref={cover}
          className="intro-overlay fixed inset-0 z-50 overflow-hidden"
          style={{
            backgroundColor: flipbookInitialized
              ? "transparent"
              : "var(--paper, #fff9ee)",
          }}
        >
          <HTMLFlipBook
            className="intro-book"
            style={{ width: "100%", height: "100%", background: "transparent" }}
            width={width}
            height={height}
            size="fixed"
            minWidth={width}
            maxWidth={width}
            minHeight={height}
            maxHeight={height}
            startPage={0}
            startZIndex={1}
            autoSize={false}
            usePortrait
            drawShadow
            maxShadowOpacity={1}
            flippingTime={1500}
            showCover={false}
            showPageCorners={false}
            mobileScrollSupport={false}
            useMouseEvents={false}
            clickEventForward={false}
            disableFlipByClick
            swipeDistance={30}
            onInit={({ object }) => {
              setFlipbookInitialized(true);
              cleanup.current?.();
              cleanup.current = undefined;
              introStarted.current = false;
              book.current = object;
              startIntro();
            }}
            onFlip={({ data }) => {
              if (data !== 1) return;
              cleanup.current?.();
              cleanup.current = undefined;
              setHomepageReady(true);
              setIntroVisible(false);
            }}
          >
            <div className="intro-cover">
              <Intro />
            </div>
            <div className="intro-underlay" aria-hidden="true">
              <Image
                className="intro-underlay-image"
                src="/images/background-hero.png"
                alt=""
                fill
                loading="eager"
                sizes={`${width}px`}
                onLoad={(event) => {
                  void event.currentTarget.decode().then(
                    () => {
                      peelBackgroundReady.current = true;
                      startIntro();
                    },
                    (error: unknown) =>
                      console.error("Could not decode the page-peel hero image.", error),
                  );
                }}
                onError={(event) =>
                  console.error("Could not load the page-peel hero image.", event.currentTarget.src)
                }
              />
            </div>
          </HTMLFlipBook>
        </div>
      )}
    </main>
  );
}
