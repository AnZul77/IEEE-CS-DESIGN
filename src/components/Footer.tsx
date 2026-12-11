"use client";

import { Instagram, Twitter, Linkedin, ArrowUpRight } from "lucide-react";
import { useScrollContext } from "./ScrollContext";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/ieeecs_vit",
    label: "IEEE-CS VIT on Instagram",
    icon: Instagram,
  },
  {
    name: "Twitter / X",
    href: "https://x.com/ieeecsvit",
    label: "IEEE-CS VIT on Twitter / X",
    icon: Twitter,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/ieee-cs-vit/",
    label: "IEEE-CS VIT on LinkedIn",
    icon: Linkedin,
  },
] as const;

export default function Footer() {
  const { scrollTo } = useScrollContext();
  const scrollToSection = (target: "home" | "excellence" | "gallery") => {
    const vh = window.innerHeight;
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
    <footer
      id="contact"
      className="w-full bg-[#1e1e1e] text-white pt-16 md:pt-24 pb-12"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 w-full">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 md:gap-12 mb-16 md:mb-24">
          <h2 className="text-[35px] sm:text-[45px] md:text-[60px] font-bold leading-[1.1] tracking-tight text-left">
            Be Part of <span className="text-[#F5A623]">IEEE-CS</span>
            <br />
            Design Culture
          </h2>

          <a
            href="https://ieeecsvit.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5A623] hover:bg-[#dba120] text-black text-sm font-bold tracking-wide transition-colors shrink-0"
          >
            Visit IEEE-CS VIT
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Links Array */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-12 mb-12 md:mb-16 border-b border-gray-800 pb-12 md:pb-16 text-left">
          <div className="col-span-2 md:col-span-1">
            <h4 className="text-white font-bold text-base md:text-lg mb-3 md:mb-4 tracking-wider">
              IEEE-CS VIT
            </h4>
            <p className="text-gray-400 text-xs md:text-sm leading-relaxed max-w-sm md:max-w-xs pr-4">
              IEEE Computer Society VIT fosters creativity and innovation among
              students. This gallery celebrates design talent crafted across
              our events and workshops.
            </p>
          </div>

          <div className="col-span-1 flex flex-col items-start gap-3 md:gap-4">
            <h4 className="text-[#F5A623] font-bold tracking-widest text-[10px] md:text-xs uppercase mb-1 md:mb-2">
              Explore
            </h4>
            <button
              type="button"
              onClick={() => scrollToSection("home")}
              className="text-gray-400 hover:text-white transition-colors text-xs md:text-sm cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("excellence")}
              className="text-gray-400 hover:text-white transition-colors text-xs md:text-sm cursor-pointer"
            >
              Design Excellence
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("gallery")}
              className="text-gray-400 hover:text-white transition-colors text-xs md:text-sm cursor-pointer"
            >
              Featured Works
            </button>
          </div>

          <div className="col-span-1 flex flex-col items-start gap-3 md:gap-4">
            <h4 className="text-[#F5A623] font-bold tracking-widest text-[10px] md:text-xs uppercase mb-1 md:mb-2">
              Chapter
            </h4>
            <a
              href="https://ieeecsvit.com"
              target="_blank"
              rel="noreferrer"
              className="text-gray-400 hover:text-white transition-colors text-xs md:text-sm"
            >
              Official Website
            </a>
            <a
              href="https://linktr.ee/ieeecs_vitv"
              target="_blank"
              rel="noreferrer"
              className="text-gray-400 hover:text-white transition-colors text-xs md:text-sm"
            >
              IEEE-CS VIT Hub
            </a>
          </div>

          <div className="col-span-2 md:col-span-1 flex flex-col items-start gap-3 md:gap-4">
            <h4 className="text-[#F5A623] font-bold tracking-widest text-[10px] md:text-xs uppercase mb-1 md:mb-2">
              Socials
            </h4>
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="text-gray-400 hover:text-white transition-colors text-xs md:text-sm"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col-reverse md:flex-row justify-between items-center gap-6 mt-8">
          <p className="text-gray-500 text-[10px] md:text-xs text-center md:text-left mt-4 md:mt-0">
            © IEEE Computer Society VIT – Design Portfolio
          </p>

          {/* Social Icons */}
          <div className="flex items-center justify-center gap-4">
            {SOCIAL_LINKS.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full border border-gray-700 flex items-center justify-center hover:bg-[#F5A623] hover:border-[#F5A623] hover:text-black transition-all text-gray-400"
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
