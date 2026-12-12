"use client";

import { useRef } from "react";
import Homepage from "@/components/home/Homepage";
import { useGlobalPageTransition } from "@/components/transition/pageTransitionContext";

export default function Home() {
  const { entranceReady, onHomeHeroBackgroundReady } = useGlobalPageTransition();
  const homepageRoot = useRef<HTMLDivElement>(null);

  return (
    <div className="relative h-dvh overflow-hidden select-none">

      <Homepage
        ready={entranceReady}
        rootRef={homepageRoot}
        onHeroBackgroundReady={onHomeHeroBackgroundReady}
      />
    </div>
  );
}
