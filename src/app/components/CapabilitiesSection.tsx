"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { fadeUp, kicker, sectionH2, sectionSpacing } from "./shared";

// ─── Data ────────────────────────────────────────────────────────────────────

const cards = [
  {
    id: 0,
    tag: "On-Page",
    title: "On-Page SEO",
    color: "violet",
    description: "Everything visible on the page that signals relevance and intent to search engines.",
    checks: [
      "Title tag & meta description",
      "Heading structure (H1–H6)",
      "Keyword placement & density",
      "Internal linking strategy",
      "Content depth & topical relevance",
      "Image alt text & file names",
      "URL structure & slug clarity",
    ],
  },
  {
    id: 1,
    tag: "Off-Page",
    title: "Off-Page SEO",
    color: "rose",
    description: "External signals that build authority and trust in the eyes of search engines.",
    checks: [
      "Backlink profile quality & quantity",
      "Domain authority signals",
      "Anchor text distribution",
      "Referring domain diversity",
      "Brand mentions & citations",
      "Link velocity & growth trend",
      "Toxic link identification",
    ],
  },
  {
    id: 2,
    tag: "Technical SEO",
    title: "Technical SEO",
    color: "teal",
    description: "Infrastructure and code-level factors that control how well search engines can crawl and index your site.",
    checks: [
      "Crawlability & indexation status",
      "Core Web Vitals (LCP, CLS, INP)",
      "Mobile-friendliness",
      "HTTPS & security headers",
      "Structured data / schema markup",
      "Canonical tags & duplicate content",
      "Redirect chains & 404 errors",
    ],
  },
  {
    id: 3,
    tag: "AEO",
    title: "Answer Engine Optimization",
    color: "amber",
    description: "Optimising for AI-powered answer engines, voice search, and featured snippet positions.",
    checks: [
      "Featured snippet targeting",
      "FAQ & HowTo schema markup",
      "Voice search readiness",
      "Question-based content structure",
      "Concise, directly answerable paragraphs",
      "E-E-A-T signals (expertise, authority)",
      "Knowledge panel & entity coverage",
    ],
  },
];

// ─── Spring config ────────────────────────────────────────────────────────────

const springConfig = { type: "spring" as const, stiffness: 250, damping: 25 };

// ─── Color maps ───────────────────────────────────────────────────────────────

const pingColor: Record<string, string> = {
  violet: "bg-violet-400",
  rose:   "bg-rose-400",
  teal:   "bg-teal-400",
  amber:  "bg-amber-400",
};
const dotColor: Record<string, string> = {
  violet: "bg-violet-500",
  rose:   "bg-rose-500",
  teal:   "bg-teal-500",
  amber:  "bg-amber-500",
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function CapabilitiesSection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex]   = useState<number | null>(null);

  const getCardStyle = (index: number) => {
    const isSelected    = selectedIndex === index;
    const isHovered     = hoveredIndex === index;
    const isAnySelected = selectedIndex !== null;
    const isAnyHovered  = hoveredIndex !== null && selectedIndex === null;

    const centerIndex   = 1.5;
    const fanAngle      = 14;
    const fanX          = 72;
    const defaultRotation = (index - centerIndex) * fanAngle;
    const defaultX        = (index - centerIndex) * fanX;
    const defaultY        = 0;

    if (isAnyHovered && !isAnySelected) {
      const hoverIdx           = hoveredIndex!;
      const distanceFromHovered = Math.abs(index - hoverIdx);
      if (isHovered) {
        return { rotateZ: defaultRotation, y: defaultY - 3, x: defaultX, scale: 1.01, zIndex: 50 };
      }
      const layerZIndex = 40 - distanceFromHovered * 10;
      if (index < hoverIdx) {
        return { rotateZ: defaultRotation - 8, y: defaultY, x: defaultX - 25, scale: 0.98, zIndex: layerZIndex };
      } else {
        return { rotateZ: defaultRotation + 8, y: defaultY, x: defaultX + 25, scale: 0.98, zIndex: layerZIndex };
      }
    }

    if (!isAnySelected) {
      return { rotateZ: defaultRotation, y: defaultY, x: defaultX, scale: 1, zIndex: 10 + index };
    }

    if (isSelected) {
      return { rotateZ: 0, y: -20, x: 0, scale: 1.08, zIndex: 50 };
    }

    if (index < selectedIndex!) {
      return { rotateZ: -35, y: 0, x: -160, scale: 0.9, zIndex: 10 + index };
    } else {
      return { rotateZ: 35,  y: 0, x: 160,  scale: 0.9, zIndex: 10 + index };
    }
  };

  return (
    <motion.section
      className={sectionSpacing}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {/* Header */}
      <header className="mb-[52px] max-lg:mb-10">
        <p className={kicker}>Core Capabilities</p>
        <h2 className={sectionH2}>Four tools. One platform.</h2>
      </header>

      {/* Card carousel */}
      <div className="relative w-full flex justify-center">
        <div className="relative w-full max-w-2xl h-[420px]">
          {cards.map((card, index) => {
            const style      = getCardStyle(index);
            const isSelected = selectedIndex === index;
            const isHovered  = hoveredIndex === index;

            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 80, rotateZ: (index - 1.5) * 10 }}
                animate={{
                  opacity: 1,
                  rotateZ: style.rotateZ,
                  y:       style.y,
                  x:       style.x,
                  scale:   style.scale,
                }}
                transition={{ ...springConfig, delay: index * 0.1 }}
                onClick={() => setSelectedIndex(selectedIndex === index ? null : index)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] cursor-pointer select-none"
                style={{ zIndex: style.zIndex, transformOrigin: "center bottom" }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className={`p-6 rounded-2xl border backdrop-blur-xl transition-all duration-200 ${
                    isSelected
                      ? "bg-white/[0.72] border-black/[.14] shadow-2xl shadow-black/20"
                      : isHovered
                      ? "bg-white/[0.60] border-black/[.12] shadow-xl shadow-black/14"
                      : "bg-white/[0.48] border-black/[.09] shadow-lg shadow-black/8"
                  }`}
                >
                  {/* Header row */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-block bg-violet-500/15 text-violet-700 border border-violet-500/20 rounded-full px-[9px] py-[4px] text-[11px] tracking-[0.08em] uppercase font-medium">
                        {card.tag}
                      </span>
                    </div>
                    {/* Live indicator */}
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pingColor[card.color]}`} />
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor[card.color]}`} />
                      </span>
                      <span className="text-[10px] text-[#555] uppercase tracking-wider font-medium">Live</span>
                    </div>
                  </div>

                  {/* Title */}
                  <p className="m-0 mb-2 text-[16px] font-semibold text-[#1a1a1a] leading-[1.3]">{card.title}</p>

                  <p className="text-[#666] text-[12px] leading-[1.55] mb-4">{card.description}</p>

                  {/* Checklist */}
                  <ul className="m-0 p-0 list-none flex flex-col gap-[7px]">
                    {card.checks.map((item) => (
                      <li key={item} className="flex items-start gap-[8px] text-[13px] text-[#333] leading-[1.45]">
                        <span className="mt-[1px] shrink-0 text-violet-600 font-bold text-sm">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}

          {/* Hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: selectedIndex === null ? 1 : 0 }}
            transition={{ duration: 0.3, delay: 0.8 }}
            className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[#888] text-sm flex items-center gap-2 pointer-events-none"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
            <span>Click a card to explore</span>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
