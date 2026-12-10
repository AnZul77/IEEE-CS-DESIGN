"use client";

import { createContext, useContext, useEffect, ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollContextType {
  scrollY: number;
  scrollVelocity: number;
  isReady: boolean;
}

const ScrollCtx = createContext<ScrollContextType>({
  scrollY: 0,
  scrollVelocity: 0,
  isReady: true,
});

export const useScrollContext = () => useContext(ScrollCtx);

export default function ScrollContext({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.config({ force3D: true });

    if (!gsap.parseEase("premiumEase")) {
      try {
        gsap.registerEase("premiumEase", (progress: number) => {
          const t = progress;
          if (t < 0.5) {
            return 2 * t * t;
          }
          return 1 - Math.pow(-2 * t + 2, 2) / 2;
        });
      } catch {
        // Ease may already be registered
      }
    }

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <ScrollCtx.Provider value={{ scrollY: 0, scrollVelocity: 0, isReady: true }}>
      {children}
    </ScrollCtx.Provider>
  );
}
