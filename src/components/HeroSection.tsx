"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Carousel3D from "./Carousel3D";

gsap.registerPlugin(ScrollTrigger);

// Hero pin progress at which the page cross-fades into Design Excellence
const FADE_START = 0.8;
const FADE_END = 0.9;

// Fixed tear shape (does not change with scroll, so the edge glides instead of wobbling)
const ripJag = (i: number) =>
  Math.sin(i * 1.5) * 15 + Math.sin(i * 3.7) * 8 + Math.cos(i * 2.1) * 10;

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const ripCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(true);
  const isActiveRef = useRef(true);
  const ripClearedRef = useRef(true);
  const lastFadeRef = useRef(1);

  useEffect(() => {
    const canvas = ripCanvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Size canvas for device pixel ratio so the torn edge stays crisp
    let cssW = window.innerWidth;
    let cssH = window.innerHeight;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ripClearedRef.current = false;
    };
    resize();
    window.addEventListener("resize", resize);

    // ScrollTrigger for the layered pinning effect
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "+=350%", // Extended pin time: 300vh reading time, 50vh exit
      pin: true,
      pinSpacing: false, // Core of overlapping: next section slides up underneath
      scrub: true,
      onUpdate: (self) => {
        const progress = self.progress;

        if (progress < 0.1) {
          if (!ripClearedRef.current) {
            ctx.clearRect(0, 0, cssW, cssH);
            ripClearedRef.current = true;
          }
        } else {
          ripClearedRef.current = false;
          drawRip(ctx, cssW, cssH, progress);
        }

        // Once the rip has covered the screen (0.8), cross-fade the whole hero
        // out so the real Design Excellence section shows through underneath,
        // instead of a hard cut at the very end of the pin.
        const fade =
          progress <= FADE_START
            ? 1
            : Math.max(0, 1 - (progress - FADE_START) / (FADE_END - FADE_START));
        if (fade !== lastFadeRef.current) {
          lastFadeRef.current = fade;
          gsap.set(section, { autoAlpha: fade });
        }

        // Pause the 3D carousel as soon as it is fully covered
        const shouldBeActive = progress < FADE_START;
        if (shouldBeActive !== isActiveRef.current) {
          isActiveRef.current = shouldBeActive;
          setIsActive(shouldBeActive);
        }
      },
    });

    return () => {
      window.removeEventListener("resize", resize);
      trigger.kill();
    };
  }, []);

  return (
    <section
      id="hero-section"
      ref={sectionRef}
      className="snap-section relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-background"
    >
      {/* 2D Typography Layer */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none mt-10 px-4">
        <div className="relative font-sans uppercase flex flex-col items-start w-max mx-auto">
          {/* IEEE CS */}
          <h2 className="text-[#F5A623] text-[28px] sm:text-[40px] md:text-[50px] lg:text-[60px] font-black leading-none tracking-normal mb-[-2px] md:mb-[-10px] z-10 relative">
            IEEE CS
          </h2>

          {/* DESIGN DOMAIN */}
          <div className="flex flex-col lg:flex-row items-center lg:items-start relative z-0">
            <h1 className="text-[18vw] lg:text-[190px] font-black leading-[0.8] tracking-[-0.01em] text-ieee-dark whitespace-nowrap">
              DESIGN
            </h1>
            <h1 className="text-[18vw] lg:text-[190px] font-black leading-[0.8] tracking-[-0.01em] text-ieee-dark mt-[-2vw] lg:mt-[150px] ml-0 lg:ml-[-120px] whitespace-nowrap">
              PORTFOLIO
            </h1>
          </div>
        </div>
      </div>

      {/* 3D Carousel Layer */}
      <div className="absolute inset-0 w-full h-full z-20 pointer-events-auto">
        <Carousel3D className="w-full h-full" active={isActive} />
      </div>

      {/* Rip Effect Canvas */}
      <canvas
        ref={ripCanvasRef}
        className="absolute inset-0 w-full h-full z-30 pointer-events-none"
      />
    </section>
  );
}

function drawRip(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number
) {
  ctx.clearRect(0, 0, width, height);

  if (progress < 0.1) return;

  const adjustedProgress = Math.min((progress - 0.1) / 0.7, 1);
  // Extra push near the end so the tear's lowest teeth fully clear the bottom
  // edge before the cross-fade (barely affects the centre the figure rides)
  const ripHeight =
    adjustedProgress * height + Math.pow(adjustedProgress, 4) * 48;

  if (ripHeight <= 0) return;

  ctx.save();

  // Create jagged rip path starting from top
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, ripHeight);

  // Jagged bottom edge (V-shape peaking at center where figure pulls)
  const segments = 40;
  const segWidth = width / segments;
  const centerX = width / 2;

  for (let i = segments; i >= 0; i--) {
    const x = i * segWidth;
    
    // The rip pulls down most in the center, tapering to the sides
    const distFromCenter = Math.abs(x - centerX);
    const pullAmount = Math.max(0, 1 - distFromCenter / (width * 0.4));
    
    // Add jaggedness (stable shape)
    const jaggedOffset = ripJag(i);

    // The actual Y incorporates the overall rip height, the V-shape pull, and the jagged edge
    const y = ripHeight + (pullAmount * ripHeight * 0.3) + jaggedOffset;
    
    ctx.lineTo(x, y);
  }

  ctx.closePath();

  // Fill with a dark color representing the next section
  ctx.fillStyle = "#222222";
  ctx.fill();

  // Draw torn paper edge explicitly (no expensive full-screen shadowBlur)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Add paper fiber texture at the rip edge
  if (adjustedProgress > 0) {
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < segments; i += 2) {
      const x = i * segWidth + segWidth / 2;
      const distFromCenter = Math.abs(x - centerX);
      const pullAmount = Math.max(0, 1 - distFromCenter / (width * 0.4));

      // Fibers sit on the same edge as the tear (interpolated between its points)
      const baseY =
        ripHeight +
        pullAmount * ripHeight * 0.3 +
        (ripJag(i) + ripJag(i + 1)) / 2;

      for (let j = 0; j < 2; j++) {
        const offset = ((i * 7 + j * 13) % 11) - 5;
        const fiberLen = 5 + ((i * 3 + j * 5) % 10);
        ctx.moveTo(x + offset, baseY);
        ctx.lineTo(x + offset * 0.6, baseY - fiberLen);
      }
    }
    ctx.stroke();
  }

  ctx.restore();
}
