export type PortfolioCategory = "UI/UX" | "Graphics";

export interface PortfolioProject {
  id: number;
  title: string;
  category: PortfolioCategory;
  colors: [string, string, string, string];
  thumb: string;
  image: string;
}

export const FEATURED_CARDS: PortfolioProject[] = [
  // UI/UX Group
  {
    id: 1,
    title: "Echo",
    category: "UI/UX",
    colors: ["#18181b", "#F5A623", "#dc2626", "#09090b"],
    thumb: "/portfolio/thumbs/echo.webp",
    image: "/portfolio/full/echo.webp",
  },
  {
    id: 2,
    title: "Model Arena",
    category: "UI/UX",
    colors: ["#111111", "#bef264", "#818cf8", "#000000"],
    thumb: "/portfolio/thumbs/model-arena.webp",
    image: "/portfolio/full/model-arena.webp",
  },
  {
    id: 3,
    title: "Redefine",
    category: "UI/UX",
    colors: ["#be185d", "#fda4af", "#18181b", "#09090b"],
    thumb: "/portfolio/thumbs/redefine.webp",
    image: "/portfolio/full/redefine.webp",
  },
  {
    id: 4,
    title: "Hackbattle",
    category: "UI/UX",
    colors: ["#0369a1", "#facc15", "#38bdf8", "#0c4a6e"],
    thumb: "/portfolio/thumbs/hackbattle.webp",
    image: "/portfolio/full/hackbattle.webp",
  },
  {
    id: 5,
    title: "OOTSAV",
    category: "UI/UX",
    colors: ["#f43f5e", "#4c1d95", "#f8fafc", "#1e1b4b"],
    thumb: "/portfolio/thumbs/event-screen.webp",
    image: "/portfolio/full/event-screen.webp",
  },
  {
    id: 6,
    title: "Testing Experts",
    category: "UI/UX",
    colors: ["#0f172a", "#0284c7", "#0d9488", "#f8fafc"],
    thumb: "/portfolio/thumbs/tx-foundation.webp",
    image: "/portfolio/full/tx-foundation.webp",
  },

  // Graphics Group
  {
    id: 7,
    title: "Cicada Post",
    category: "Graphics",
    colors: ["#1c1917", "#f59e0b", "#fef3c7", "#09090b"],
    thumb: "/portfolio/thumbs/cicada-post.webp",
    image: "/portfolio/full/cicada-post.webp",
  },
  {
    id: 8,
    title: "Hackbattle Post",
    category: "Graphics",
    colors: ["#1e3a8a", "#22c55e", "#f59e0b", "#0f172a"],
    thumb: "/portfolio/thumbs/hackbattle-post.webp",
    image: "/portfolio/full/hackbattle-post.webp",
  },
  {
    id: 9,
    title: "What The Flag Post",
    category: "Graphics",
    colors: ["#052e16", "#22c55e", "#86efac", "#020617"],
    thumb: "/portfolio/thumbs/wtf-post.webp",
    image: "/portfolio/full/wtf-post.webp",
  },
  {
    id: 10,
    title: "NCSAM",
    category: "Graphics",
    colors: ["#dc2626", "#111111", "#ef4444", "#09090b"],
    thumb: "/portfolio/thumbs/ncsam.webp",
    image: "/portfolio/full/ncsam.webp",
  },
];

export const PORTFOLIO_CATEGORIES = ["All", "UI/UX", "Graphics"] as const;
