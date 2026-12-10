"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import {
  FEATURED_CARDS,
  PORTFOLIO_CATEGORIES,
  PortfolioProject,
} from "@/data/portfolio";
import ProjectDialog from "./ProjectDialog";

gsap.registerPlugin(ScrollTrigger);

function PortfolioCard({
  item,
  onSelect,
}: {
  item: PortfolioProject;
  onSelect: (id: number) => void;
}) {
  const isUI = item.category === "UI/UX";

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="flex-shrink-0 w-[330px] sm:w-[430px] md:w-[500px] lg:w-[540px] group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a1a1a] rounded-3xl"
    >
      <div className="w-full aspect-[4/4.3] bg-[#141414] rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.18)] ring-1 ring-black/10 relative transition-all duration-500 ease-out group-hover:-translate-y-2 group-hover:shadow-[0_36px_80px_rgba(0,0,0,0.28)]">
        {/* Fallback gradient */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background: `linear-gradient(135deg, ${item.colors[0]} 0%, ${item.colors[1]} 100%)`,
          }}
        />

        {/* Full-bleed Design Artwork */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.thumb}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className={`relative z-10 w-full h-full object-cover ${
            isUI ? "object-top" : "object-center"
          } transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />

        {/* Subtle bottom vignette only for clean title legibility */}
        <div className="absolute inset-x-0 bottom-0 h-32 z-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none opacity-85 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Minimal Hover Category Pill */}
        <div className="absolute top-5 left-5 right-5 z-30 flex items-center justify-between">
          <span
            className={`px-3.5 py-1 rounded-full backdrop-blur-md text-[10px] font-bold tracking-widest uppercase border opacity-90 group-hover:opacity-100 transition-opacity ${
              isUI
                ? "bg-black/60 text-[#F8A519] border-[#F8A519]/30"
                : "bg-black/60 text-emerald-300 border-emerald-400/30"
            }`}
          >
            {item.category}
          </span>
          <span className="w-10 h-10 rounded-full bg-white/95 text-black flex items-center justify-center shadow-lg opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>

        {/* Clean Title Overlay */}
        <div className="absolute inset-x-0 bottom-0 z-30 p-6 sm:p-7 flex items-end justify-between gap-4">
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white group-hover:text-[#F8A519] transition-colors">
            {item.title}
          </h3>
        </div>
      </div>
    </button>
  );
}

export default function PortfolioSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<gsap.core.Tween | null>(null);

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return FEATURED_CARDS;
    return FEATURED_CARDS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  // Repeat enough times so a 2-copy seamless loop is always wider than viewport
  const loopBase = useMemo(() => {
    if (filteredItems.length >= 4) return filteredItems;
    const repeated: PortfolioProject[] = [];
    while (repeated.length < 4) {
      repeated.push(...filteredItems);
    }
    return repeated;
  }, [filteredItems]);

  const doubledItems = useMemo(() => [...loopBase, ...loopBase], [loopBase]);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const inner = innerRef.current;
    if (!section || !track || !inner) return;

    gsap.set(inner, { x: 0 });
    const totalWidth = Math.max(inner.scrollWidth / 2, 1);
    let scrollOffset = 0;

    const marquee = gsap.to(inner, {
      x: -totalWidth,
      duration: Math.max(28, loopBase.length * 5.5),
      ease: "none",
      repeat: -1,
      modifiers: {
        x: gsap.utils.unitize((x: number) => {
          const currentX = parseFloat(x as unknown as string);
          return gsap.utils.wrap(-totalWidth, 0, currentX + scrollOffset);
        }),
      },
    });

    marqueeRef.current = marquee;

    const scrollDriven = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "+=140%",
      pin: true,
      scrub: 0.7,
      onUpdate: (self) => {
        scrollOffset = -(self.progress * totalWidth * 0.5);
      },
    });

    return () => {
      marquee.kill();
      scrollDriven.kill();
      marqueeRef.current = null;
    };
  }, [loopBase]);

  // Hover & off-screen speed control
  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;

    const targetScale =
      !isInView || selectedId !== null ? 0 : isHovered ? 0.12 : 1;
    gsap.to(marquee, {
      timeScale: targetScale,
      duration: 0.35,
      ease: "power2.out",
    });
  }, [isHovered, isInView, selectedId]);

  const selectedIndex = filteredItems.findIndex((item) => item.id === selectedId);
  const selectedItem = selectedIndex >= 0 ? filteredItems[selectedIndex] : null;

  const handlePrev = () => {
    if (selectedIndex < 0) return;
    const prevIdx =
      (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
    setSelectedId(filteredItems[prevIdx].id);
  };

  const handleNext = () => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % filteredItems.length;
    setSelectedId(filteredItems[nextIdx].id);
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="snap-section relative w-full min-h-screen bg-[#f4ebe1] overflow-hidden flex flex-col justify-center"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 w-full pt-12 md:pt-16">
        {/* Title & Category Filter */}
        <div className="w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 md:mb-10">
          <div className="text-left">
            <p className="text-[#ff9900] text-sm sm:text-base md:text-lg font-bold mb-1">
              All Designs
            </p>
            <h2 className="text-[42px] sm:text-[56px] md:text-[72px] font-black leading-[1] text-[#1a1a1a] tracking-tight">
              Portfolio
            </h2>
          </div>

          {/* Filter Pills */}
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter portfolio by category"
          >
            {PORTFOLIO_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              const count =
                category === "All"
                  ? FEATURED_CARDS.length
                  : FEATURED_CARDS.filter((c) => c.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={active}
                  className={`px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1a1a1a] text-white"
                      : "bg-white/75 text-[#1a1a1a] hover:bg-white"
                  }`}
                >
                  {category}{" "}
                  <span className={active ? "text-[#F8A519]" : "text-gray-500"}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Infinite Carousel Track */}
      <div
        ref={trackRef}
        className="w-full overflow-hidden pb-12 md:pb-16"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          ref={innerRef}
          className="flex gap-8 md:gap-10 will-change-transform px-6"
          style={{ width: "max-content" }}
        >
          {doubledItems.map((item, i) => (
            <PortfolioCard
              key={`${item.id}-${i}`}
              item={item}
              onSelect={(id) => setSelectedId(id)}
            />
          ))}
        </div>
      </div>

      {/* Case Study Modal */}
      <ProjectDialog
        project={selectedItem}
        onClose={() => setSelectedId(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </section>
  );
}
