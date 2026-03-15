"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { fadeUp, kicker, sectionH2, sectionSpacing } from "./shared";

// ─── Tree data ────────────────────────────────────────────────────────────────

const NODES = [
  { id: 0, label: "yourwebsite.com", cx: 240, cy: 52,  r: 13, parentId: null },
  { id: 1, label: "/about",          cx: 80,  cy: 150, r: 9,  parentId: 0 },
  { id: 2, label: "/blog",           cx: 240, cy: 150, r: 9,  parentId: 0 },
  { id: 3, label: "/pricing",        cx: 400, cy: 150, r: 9,  parentId: 0 },
  { id: 4, label: "/blog/seo-tips",  cx: 155, cy: 265, r: 9,  parentId: 2 },
  { id: 5, label: "/blog/rankings",  cx: 300, cy: 265, r: 9,  parentId: 2 },
  { id: 6, label: "/pricing/pro",    cx: 420, cy: 265, r: 9,  parentId: 3 },
];

const EDGES = NODES.filter((n) => n.parentId !== null).map((n) => {
  const parent = NODES.find((p) => p.id === n.parentId)!;
  const dx = n.cx - parent.cx;
  const dy = n.cy - parent.cy;
  const len = Math.sqrt(dx * dx + dy * dy);
  return { id: n.id, x1: parent.cx, y1: parent.cy, x2: n.cx, y2: n.cy, len };
});

const FINAL_COLORS: Record<number, string> = {
  0: "#4ade80",
  1: "#4ade80",
  2: "#4ade80",
  3: "#eab308",
  4: "#4ade80",
  5: "#ef4444",
  6: "#eab308",
};

// ─── Phase timings (ms) ───────────────────────────────────────────────────────
const DISCOVERY_STAGGER = 350;
const AUDIT_STAGGER     = 500;
const AUDIT_PULSE_MS    = 400;
const COMPLETE_PAUSE    = 1000;
const FADE_OUT_MS       = 700;
const BLANK_PAUSE       = 300;

type NodeState = "hidden" | "discovered" | "auditing" | "done";

interface AnimState {
  nodes: NodeState[];
  edges: boolean[];   // edge visible?
  showBadge: boolean;
  fadeOut: boolean;
}

const INIT: AnimState = {
  nodes: NODES.map(() => "hidden"),
  edges: EDGES.map(() => false),
  showBadge: false,
  fadeOut: false,
};

// ─── Animated crawler card ────────────────────────────────────────────────────

function CrawlerCard() {
  const [anim, setAnim] = useState<AnimState>(INIT);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const after = (ms: number, fn: () => void) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
  };

  const runLoop = () => {
    setAnim(INIT);
    let t = 0;

    // Phase 1 — Discovery
    NODES.forEach((_, i) => {
      t += DISCOVERY_STAGGER;
      const capturedT = t;
      after(capturedT, () => {
        setAnim((prev) => {
          const nodes = [...prev.nodes];
          const edges = [...prev.edges];
          nodes[i] = "discovered";
          if (i > 0) edges[i - 1] = true; // edge index = nodeIndex-1
          return { ...prev, nodes, edges };
        });
      });
    });

    // Phase 2 — Auditing
    const auditStart = t + 200;
    NODES.forEach((_, i) => {
      const auditT = auditStart + i * AUDIT_STAGGER;
      after(auditT, () =>
        setAnim((prev) => {
          const nodes = [...prev.nodes];
          nodes[i] = "auditing";
          return { ...prev, nodes };
        })
      );
      after(auditT + AUDIT_PULSE_MS, () =>
        setAnim((prev) => {
          const nodes = [...prev.nodes];
          nodes[i] = "done";
          return { ...prev, nodes };
        })
      );
    });

    // Phase 3 — Complete badge
    const badgeT = auditStart + NODES.length * AUDIT_STAGGER + AUDIT_PULSE_MS + 200;
    after(badgeT, () => setAnim((prev) => ({ ...prev, showBadge: true })));

    // Phase 4 — Fade out + reset
    const fadeT = badgeT + COMPLETE_PAUSE;
    after(fadeT, () => setAnim((prev) => ({ ...prev, fadeOut: true })));
    after(fadeT + FADE_OUT_MS + BLANK_PAUSE, () => runLoop());
  };

  useEffect(() => {
    runLoop();
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-white/[.10]"
      style={{ background: "#0f0f11", width: "100%", maxWidth: 480, aspectRatio: "480/360" }}
    >
      {/* Dot grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[.18]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Glow orbs */}
      <div className="absolute top-[-60px] left-1/2 -translate-x-1/2 w-[280px] h-[280px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(109,40,217,0.35) 0%, transparent 70%)" }} />
      <div className="absolute bottom-[-40px] right-[-40px] w-[200px] h-[200px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)" }} />

      {/* Browser bar */}
      <div className="relative z-10 flex items-center gap-[6px] px-4 py-3 border-b border-white/[.07]">
        <span className="w-[10px] h-[10px] rounded-full bg-white/[.15]" />
        <span className="w-[10px] h-[10px] rounded-full bg-white/[.15]" />
        <span className="w-[10px] h-[10px] rounded-full bg-white/[.15]" />
        <span className="ml-3 text-[11px] font-mono text-zinc-500">yourwebsite.com</span>
      </div>

      {/* SVG tree */}
      <motion.div
        className="relative z-10"
        animate={{ opacity: anim.fadeOut ? 0 : 1 }}
        transition={{ duration: FADE_OUT_MS / 1000, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 480 310" width="100%" height="100%" style={{ display: "block" }}>
          {/* Edges */}
          {EDGES.map((edge, i) => (
            <motion.line
              key={edge.id}
              x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2}
              stroke="rgba(255,255,255,0.15)"
              strokeWidth={1.5}
              strokeDasharray={edge.len}
              animate={{ strokeDashoffset: anim.edges[i] ? 0 : edge.len }}
              initial={{ strokeDashoffset: edge.len }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
          ))}

          {/* Nodes */}
          {NODES.map((node, i) => {
            const state = anim.nodes[i];
            const fill =
              state === "hidden"     ? "transparent" :
              state === "discovered" ? "#52525b" :
              state === "auditing"   ? "#6366f1" :
              FINAL_COLORS[node.id];

            return (
              <g key={node.id}>
                {/* Pulse ring during audit */}
                {state === "auditing" && (
                  <motion.circle
                    cx={node.cx} cy={node.cy}
                    r={node.r + 4}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth={1.5}
                    animate={{ r: [node.r + 4, node.r + 10, node.r + 4], opacity: [0.4, 0.05, 0.4] }}
                    transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}

                {/* Main circle */}
                <motion.circle
                  cx={node.cx} cy={node.cy} r={node.r}
                  fill={fill}
                  animate={{ scale: state === "hidden" ? 0 : 1, fill }}
                  initial={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                />

                {/* Label */}
                <motion.text
                  x={node.cx} y={node.cy + node.r + 13}
                  textAnchor="middle"
                  fontSize={node.id === 0 ? 11 : 10}
                  fontWeight={node.id === 0 ? 600 : 400}
                  fill={node.id === 0 ? "#fff" : "#a1a1aa"}
                  animate={{ opacity: state === "hidden" ? 0 : 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {node.label}
                </motion.text>
              </g>
            );
          })}
        </svg>
      </motion.div>

      {/* Complete badge */}
      <AnimatePresence>
        {anim.showBadge && !anim.fadeOut && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 backdrop-blur"
          >
            <span className="text-emerald-400 text-sm font-semibold">✓ Audit complete</span>
            <span className="text-zinc-400 text-sm">· 7 pages</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

const processSteps = [
  {
    num: "01",
    title: "Kom igång snabbt",
    text: "Beskriv det första steget för att komma igång med din tjänst här.",
  },
  {
    num: "02",
    title: "Automatisk analys",
    text: "Beskriv vad som händer automatiskt i bakgrunden här.",
  },
  {
    num: "03",
    title: "Löpande uppdateringar",
    text: "Beskriv hur kunden hålls uppdaterad och får notifikationer här.",
  },
];

export default function WorkflowSection() {
  return (
    <motion.section
      className={sectionSpacing}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
    >
      <div className="grid grid-cols-2 gap-12 items-center max-lg:grid-cols-1 max-lg:gap-8">

        {/* Left — text */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="flex flex-col items-stretch"
        >
          <p className={kicker}>Så fungerar det</p>
          <h2 className={`${sectionH2} mb-4`}>Enkel process. Kraftfullt resultat.</h2>
          <p className="m-0 mb-8 text-[#5a5a5a] text-[15px] leading-[1.65]">
            Beskriv din arbetsprocess här — hur tjänsten fungerar steg för steg och
            varför det gör skillnad för kunden.
          </p>

          <div className="grid gap-6">
            {processSteps.map((step) => (
              <div key={step.num} className="flex gap-4">
                <span className="shrink-0 mt-[2px] w-7 h-7 rounded-full bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-[11px] font-bold text-violet-700">
                  {step.num}
                </span>
                <div>
                  <p className="m-0 mb-1 font-semibold text-[#1a1a1a]">{step.title}</p>
                  <p className="m-0 text-[#5a5a5a] leading-[1.6] text-[15px]">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right — animated crawler demo + CTA */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
          className="flex flex-col gap-4"
        >
          <CrawlerCard />
        </motion.div>

      </div>
    </motion.section>
  );
}
