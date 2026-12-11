"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

interface ScrollContextType {
  scrollY: number;
  scrollVelocity: number;
  isReady: boolean;
  /** Smoothly scroll to a pixel offset (uses Lenis when active, native otherwise). */
  scrollTo: (top: number) => void;
}

const nativeScrollTo = (top: number) =>
  window.scrollTo({ top, behavior: "smooth" });

const ScrollCtx = createContext<ScrollContextType>({
  scrollY: 0,
  scrollVelocity: 0,
  isReady: true,
  scrollTo: nativeScrollTo,
});

export const useScrollContext = () => useContext(ScrollCtx);

export default function ScrollContext({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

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

    // Avoid pinned sections jumping when the mobile address bar shows/hides
    ScrollTrigger.config({ ignoreMobileResize: true });

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let tick: ((time: number) => void) | null = null;

    if (!reduceMotion) {
      // Inertial smooth scrolling so scrubbed/pinned animations interpolate
      // between wheel steps instead of jumping.
      const lenis = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.4,
        smoothWheel: true,
        // Let modal dialogs (project preview) scroll natively
        prevent: (node: HTMLElement) => !!node.closest("dialog"),
      });
      lenisRef.current = lenis;

      // Keep ScrollTrigger in lock-step with Lenis, both driven by GSAP's ticker
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    ScrollTrigger.refresh();

    return () => {
      if (tick) gsap.ticker.remove(tick);
      lenisRef.current?.destroy();
      lenisRef.current = null;
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  const scrollTo = useCallback((top: number) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(top, {
        duration: 1.6,
        easing: (t: number) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
      });
    } else {
      nativeScrollTo(top);
    }
  }, []);

  return (
    <ScrollCtx.Provider
      value={{ scrollY: 0, scrollVelocity: 0, isReady: true, scrollTo }}
    >
      {children}
    </ScrollCtx.Provider>
  );
}
