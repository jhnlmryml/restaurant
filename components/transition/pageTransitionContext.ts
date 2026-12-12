"use client";

import { createContext, useContext } from "react";

export const PageTransitionContext = createContext<{
  introComplete: boolean;
  markIntroComplete: () => void;
  entranceReady: boolean;
  onHomeHeroBackgroundReady: () => void;
} | null>(null);

export function useGlobalPageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context) {
    throw new Error("useGlobalPageTransition must be used within GlobalPageTransition");
  }
  return context;
}
