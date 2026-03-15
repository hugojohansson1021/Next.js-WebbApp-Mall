"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { kicker, sectionH2, sectionSpacing } from "./shared";

// ─── Timing ───────────────────────────────────────────────────────────────────

// Text last element finishes at delay+0.40; add deliberate pause before arrow
const ARR_DUR  = 0.75;
const TEXT_DUR = 0.65; // text done ~0.40s + 0.25s deliberate pause

const T = {
  s1:   0.1,
  arr1: 0.1  + TEXT_DUR,                                             // 1.10
  s2:   0.1  + TEXT_DUR + ARR_DUR,                                   // 1.85
  arr2: 0.1  + TEXT_DUR + ARR_DUR + TEXT_DUR,                        // 2.85
  s3:   0.1  + TEXT_DUR + ARR_DUR + TEXT_DUR + ARR_DUR,              // 3.60
  arr3: 0.1  + TEXT_DUR + ARR_DUR + TEXT_DUR + ARR_DUR + TEXT_DUR,   // 4.60
  s4:   0.1  + TEXT_DUR + ARR_DUR + TEXT_DUR + ARR_DUR + TEXT_DUR + ARR_DUR, // 5.35
};

// ─── Arrows ───────────────────────────────────────────────────────────────────

function RightArrow({ delay, inView }: { delay: number; inView: boolean }) {
  return (
    <div className="flex items-center justify-center w-full h-8 px-4">
      <svg width="100%" height="20" viewBox="0 0 200 20" preserveAspectRatio="none">
        <motion.line x1="0" y1="10" x2="188" y2="10"
          stroke="#9ca3af" strokeWidth="2" strokeLinecap="round"
          strokeDasharray="188"
          initial={{ strokeDashoffset: 188 }}
          animate={inView ? { strokeDashoffset: 0 } : {}}
          transition={{ duration: ARR_DUR, delay, ease: "easeInOut" }}
        />
        <motion.polygon points="184,5 200,10 184,15" fill="#9ca3af"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: delay + ARR_DUR - 0.1, duration: 0.15 }}
        />
      </svg>
    </div>
  );
}

function DownArrow({ delay, inView }: { delay: number; inView: boolean }) {
  return (
    <div className="flex justify-center w-full py-2">
      <svg width="20" height="60" viewBox="0 0 20 60">
        <motion.line x1="10" y1="0" x2="10" y2="48"
          stroke="#9ca3af" strokeWidth="2" strokeLinecap="round"
          strokeDasharray="48"
          initial={{ strokeDashoffset: 48 }}
          animate={inView ? { strokeDashoffset: 0 } : {}}
          transition={{ duration: ARR_DUR, delay, ease: "easeInOut" }}
        />
        <motion.polygon points="5,44 10,60 15,44" fill="#9ca3af"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: delay + ARR_DUR - 0.1, duration: 0.15 }}
        />
      </svg>
    </div>
  );
}

function LeftArrow({ delay, inView }: { delay: number; inView: boolean }) {
  return (
    <div className="flex items-center justify-center w-full h-8 px-4">
      <svg width="100%" height="20" viewBox="0 0 200 20" preserveAspectRatio="none">
        <motion.line x1="200" y1="10" x2="12" y2="10"
          stroke="#9ca3af" strokeWidth="2" strokeLinecap="round"
          strokeDasharray="188"
          initial={{ strokeDashoffset: 188 }}
          animate={inView ? { strokeDashoffset: 0 } : {}}
          transition={{ duration: ARR_DUR, delay, ease: "easeInOut" }}
        />
        <motion.polygon points="16,5 0,10 16,15" fill="#9ca3af"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: delay + ARR_DUR - 0.1, duration: 0.15 }}
        />
      </svg>
    </div>
  );
}

// ─── Step text ────────────────────────────────────────────────────────────────

function StepText({
  num, title, desc, delay, inView,
}: {
  num: string; title: string; desc: string;
  delay: number; inView: boolean; align?: "left" | "right";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.32, delay, ease: "easeOut" }}
      className="text-center"
    >
      {/* Ping on arrival */}
      <motion.span
        className="inline-flex items-center justify-center gap-2 mb-3 w-full"
        animate={inView ? {} : {}}
      >
        <motion.span
          className="relative inline-flex"
          initial={{ scale: 0 }}
          animate={inView ? { scale: 1 } : {}}
          transition={{ type: "spring", stiffness: 500, damping: 20, delay }}
        >
          <span className="relative z-10 text-[11px] font-bold tracking-[0.14em] uppercase text-violet-700">
            {num}
          </span>
          <motion.span
            className="absolute inset-[-6px] rounded-full bg-violet-500/20"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={inView ? { scale: [0.4, 1.6, 1], opacity: [0, 0.6, 0] } : {}}
            transition={{ duration: 0.5, delay: delay + 0.04 }}
          />
        </motion.span>
      </motion.span>

      <motion.h3
        className="m-0 mb-2 text-[20px] font-semibold text-[#1a1a1a] leading-[1.2]"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.25, delay: delay + 0.08 }}
      >
        {title}
      </motion.h3>
      <motion.p
        className="m-0 text-[14px] text-[#5a5a5a] leading-[1.65] max-w-[260px] mx-auto"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.25, delay: delay + 0.15 }}
      >
        {desc}
      </motion.p>
    </motion.div>
  );
}

// ─── Step 4 — orb result ─────────────────────────────────────────────────────

function ResultStep({ delay, inView }: { delay: number; inView: boolean }) {
  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, y: 8 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.32, delay, ease: "easeOut" }}
    >
      {/* Orb spray */}
      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <defs>
          <filter id="hiw-spray" x="-100%" y="-100%" width="300%" height="300%"
            colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="4" seed="8" result="noise" />
            <feColorMatrix type="matrix"
              values="0 0 0 0 1
                      0 0 0 0 0.3
                      0 0 0 0 0.3
                      0 0 0 20 -7" />
          </filter>
        </defs>
      </svg>

      {/* Static oval spray */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: "420px",
          height: "180px",
          background: "radial-gradient(ellipse at 50% 50%, rgba(239,68,68,0.22) 0%, rgba(239,68,68,0.12) 30%, rgba(239,68,68,0.05) 58%, transparent 75%)",
        }}
      />

      {/* Spray noise — static oval */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: "480px",
          height: "200px",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, transparent 15%, rgba(0,0,0,0.7) 28%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0.08) 68%, transparent 82%)",
          maskImage: "radial-gradient(ellipse at 50% 50%, transparent 15%, rgba(0,0,0,0.7) 28%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0.08) 68%, transparent 82%)",
        }}
      >
        <div className="absolute inset-0 bg-red-500" style={{ filter: "url(#hiw-spray)", opacity: 0.5 }} />
      </div>

      {/* Text */}
      <div className="relative z-10 text-center">
        <motion.span
          className="relative inline-flex mb-3"
          initial={{ scale: 0 }}
          animate={inView ? { scale: 1 } : {}}
          transition={{ type: "spring", stiffness: 400, damping: 18, delay }}
        >
          <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-red-500">04</span>

          <motion.span
            className="absolute inset-[-6px] rounded-full bg-red-500/25"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={inView ? { scale: [0.4, 1.8, 1], opacity: [0, 0.7, 0] } : {}}
            transition={{ duration: 0.5, delay: delay + 0.04 }}
          />
        </motion.span>

        <motion.h3
          className="m-0 mb-2 text-[20px] font-semibold text-[#1a1a1a] leading-[1.2]"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.25, delay: delay + 0.08 }}
        >
          Se resultatet
        </motion.h3>
        <motion.p
          className="m-0 text-[14px] text-[#5a5a5a] leading-[1.65] max-w-[260px] mx-auto"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.25, delay: delay + 0.15 }}
        >
          Beskriv det slutliga resultatet din kund får här.
        </motion.p>
      </div>
    </motion.div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export default function HowItWorksSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  return (
    <motion.section
      className={sectionSpacing}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <header className="mb-14">
        <p className={kicker}>Så fungerar det</p>
        <h2 className={sectionH2}>Från start till resultat — fyra steg.</h2>
      </header>

      {/* Desktop snake */}
      <div ref={ref} className="max-lg:hidden"
        style={{ display: "grid", gridTemplateColumns: "1fr 160px 1fr", gridTemplateRows: "auto 100px auto" }}
      >
        {/* Row 1 */}
        <div style={{ gridColumn: 1, gridRow: 1 }}>
          <StepText num="01" title="Steg ett"
            desc="Beskriv första steget i din process här."
            delay={T.s1} inView={inView} />
        </div>
        <div style={{ gridColumn: 2, gridRow: 1 }} className="flex items-center">
          <RightArrow delay={T.arr1} inView={inView} />
        </div>
        <div style={{ gridColumn: 3, gridRow: 1 }}>
          <StepText num="02" title="Steg två"
            desc="Beskriv andra steget i din process här."
            delay={T.s2} inView={inView} />
        </div>

        {/* Row 2 — down arrow on right column */}
        <div style={{ gridColumn: 3, gridRow: 2 }} className="flex items-center justify-center py-6">
          <DownArrow delay={T.arr2} inView={inView} />
        </div>

        {/* Row 3 */}
        <div style={{ gridColumn: 1, gridRow: 3 }}>
          <ResultStep delay={T.s4} inView={inView} />
        </div>
        <div style={{ gridColumn: 2, gridRow: 3 }} className="flex items-center">
          <LeftArrow delay={T.arr3} inView={inView} />
        </div>
        <div style={{ gridColumn: 3, gridRow: 3 }}>
          <StepText num="03" title="Steg tre"
            desc="Beskriv tredje steget i din process här."
            delay={T.s3} inView={inView} />
        </div>
      </div>

      {/* Mobile stack */}
      <div className="hidden max-lg:flex flex-col gap-8">
        {[
          { num: "01", title: "Steg ett", desc: "Beskriv första steget i din process här." },
          { num: "02", title: "Steg två", desc: "Beskriv andra steget i din process här." },
          { num: "03", title: "Steg tre", desc: "Beskriv tredje steget i din process här." },
        ].map((s, i) => (
          <StepText key={s.num} {...s} delay={0.1 + i * 0.15} inView={inView} />
        ))}
        <ResultStep delay={0.55} inView={inView} />
      </div>
    </motion.section>
  );
}
