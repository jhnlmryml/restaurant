"use client";

import { useCallback, useEffect, useRef, useState, type AnimationEvent, type ComponentType } from "react";
import Intro from "./Intro";
import { animateIntro } from "./animateIntro";
import type { PaperCrumpleProps } from "./PaperCrumple";

type PaperComponent = ComponentType<PaperCrumpleProps>;

function loadTransitionModules() {
  return Promise.all([import("./PaperCrumple"), import("html-to-image")] as const);
}

export default function IntroPaperTransition({
  active,
  onRevealStart,
  onComplete,
}: {
  active: boolean;
  onRevealStart: () => void;
  onComplete: () => void;
}) {
  const introRef = useRef<HTMLDivElement>(null);
  const modulesRef = useRef<ReturnType<typeof loadTransitionModules> | null>(null);
  const completedRef = useRef(false);
  const paperReadyRef = useRef(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [paperSource, setPaperSource] = useState<string | null>(null);
  const [paperSize, setPaperSize] = useState<{ width: number; height: number; sceneHeight: number } | null>(null);
  const [Paper, setPaper] = useState<PaperComponent | null>(null);
  const [fallback, setFallback] = useState(false);
  const [completed, setCompleted] = useState(false);

  const loadModules = useCallback(() => {
    if (!modulesRef.current) modulesRef.current = loadTransitionModules();
    return modulesRef.current;
  }, []);

  const complete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setCompleted(true);
    onComplete();
  }, [onComplete]);

  const activateFallback = useCallback(() => {
    setPaper(null);
    setPaperSource(null);
    setFallback(true);
    onRevealStart();
  }, [onRevealStart]);

  useEffect(() => {
    if (!active || completedRef.current) return;
    let disposed = false;
    const root = introRef.current;
    const scene = root?.querySelector<HTMLElement>(".intro-scene");
    if (!root || !scene) {
      console.error("Intro paper transition could not find its intro scene.");
      activateFallback();
      return;
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void loadModules().catch(() => undefined);
    }

    const cleanup = animateIntro(scene, () => {
      if (disposed || completedRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        onRevealStart();
        complete();
        return;
      }

      void (async () => {
        try {
          const [paperModule, imageModule] = await loadModules();
          if (disposed) return;

          const rect = root.getBoundingClientRect();
          const width = Math.max(1, Math.round(rect.width));
          const height = Math.max(1, Math.round(rect.height));
          const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2,
            2048 / Math.max(width, height),
          );
          const snapshot = await imageModule.toCanvas(root, {
            width,
            height,
            pixelRatio,
            cacheBust: true,
          });
          if (disposed) return;

          setPaperSource(snapshot.toDataURL("image/png"));
          setPaperSize({ width, height, sceneHeight: height });
          setPaper(() => paperModule.default);
        } catch (error) {
          if (disposed) return;
          console.error("Unable to prepare the intro paper texture; using the CSS fallback.", error);
          activateFallback();
        }
      })();
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [active, activateFallback, complete, loadModules, onRevealStart]);

  const handlePaperReady = useCallback(() => {
    paperReadyRef.current = true;
    setIntroVisible(false);
  }, []);

  const handlePaperError = useCallback((error: Error) => {
    console.error("WebGL paper crumple failed.", error);
    if (paperReadyRef.current) {
      onRevealStart();
      complete();
      return;
    }
    activateFallback();
  }, [activateFallback, complete, onRevealStart]);

  const handleFallbackAnimationEnd = useCallback((event: AnimationEvent<HTMLDivElement>) => {
    if (event.currentTarget === event.target && event.animationName === "intro-paper-fallback") {
      complete();
    }
  }, [complete]);

  if (completed) return null;

  return (
    <>
      {introVisible && (
        <div
          ref={introRef}
          className={`intro-overlay fixed inset-0 z-[11001] overflow-hidden${fallback ? " intro-overlay--fallback" : ""}`}
          onAnimationEnd={handleFallbackAnimationEnd}
        >
          <Intro />
        </div>
      )}
      {Paper && paperSource && paperSize && (
        <Paper
          src={paperSource}
          alt="Saloob intro artwork"
          width={paperSize.width}
          height={paperSize.height}
          sceneHeight={paperSize.sceneHeight}
          imageFit="cover"
          releaseBehavior="stay"
          crumpleAmount={1}
          crumpleDuration={0.7}
          foldCount={7}
          foldSharpness={0.72}
          wrinkleDepth={0.9}
          paperTexture={0.11}
          lightIntensity={2}
          shadow={false}
          detail={48}
          draggable={false}
          disabled
          autoStart
          fullBleed
          fallDuration={1.05}
          fallRotation={34}
          onReady={handlePaperReady}
          onAnimationStart={onRevealStart}
          onAnimationComplete={complete}
          onError={handlePaperError}
        />
      )}
    </>
  );
}
