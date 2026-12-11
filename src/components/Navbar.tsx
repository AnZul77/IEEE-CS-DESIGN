"use client";

import { useState } from "react";
import Image from "next/image";
import { Layers, Menu, X } from "lucide-react";
import { useScrollContext } from "./ScrollContext";

const NAV_ITEMS = [
  { label: "Home", target: "home" },
  { label: "Excellence", target: "excellence" },
  { label: "Gallery", target: "gallery" },
  { label: "Contact", target: "contact" },
] as const;

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { scrollTo } = useScrollContext();

  const handleNavClick = (target: (typeof NAV_ITEMS)[number]["target"]) => {
    setIsOpen(false);
    const vh = window.innerHeight;

    // Pinned sections are stacked with pinSpacing: false; scroll to their reveal offset
    if (target === "home") {
      scrollTo(0);
      return;
    }
    if (target === "excellence") {
      scrollTo(vh * 3.5);
      return;
    }
    if (target === "gallery") {
      scrollTo(vh * 4.6);
      return;
    }

    const el = document.getElementById(target);
    if (el) {
      scrollTo(el.getBoundingClientRect().top + window.scrollY);
    }
  };

  return (
    <nav className="fixed top-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-4">
      <div
        className={`bg-[#1f1f1f] md:rounded-full px-6 py-[14px] flex flex-col md:flex-row items-center justify-between shadow-2xl border border-white/5 relative transition-all duration-300 ${
          isOpen ? "rounded-3xl" : "rounded-full"
        }`}
      >
        {/* Top bar (Always visible) */}
        <div className="flex items-center justify-between w-full md:w-auto">
          {/* Logo Section */}
          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <Layers className="text-[#F5A623] w-5 h-5 fill-transparent" />
            <div className="flex items-baseline gap-1">
              <span className="text-white font-[700] tracking-wider text-[13px]">
                DESIGN
              </span>
              <span className="text-gray-500 font-normal text-[13px]">/26</span>
            </div>
          </button>

          {/* Right Logo & Menu Button (Mobile) */}
          <div className="flex items-center gap-4 md:hidden">
            <Image
              src="/ieee-logo.png"
              alt="IEEE Computer Society"
              width={96}
              height={20}
              loading="eager"
              style={{ width: "auto", height: "20px" }}
              className="object-contain mix-blend-screen opacity-90"
            />
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isOpen}
              className="text-white p-1 focus:outline-none cursor-pointer"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Links Section */}
        <div
          className={`${
            isOpen ? "flex" : "hidden"
          } mt-6 md:mt-0 md:flex flex-col md:flex-row items-center gap-6 md:gap-7 text-[13px] text-[#A0A0A0] font-semibold w-full md:w-auto pb-4 md:pb-0 transition-all`}
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleNavClick(item.target)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right Logo (Desktop) */}
        <div className="hidden md:flex items-center">
          <Image
            src="/ieee-logo.png"
            alt="IEEE Computer Society"
            width={110}
            height={24}
            loading="eager"
            style={{ width: "auto", height: "24px" }}
            className="object-contain mix-blend-screen opacity-90"
          />
        </div>
      </div>
    </nav>
  );
}
