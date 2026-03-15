"use client";

import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

function AnimatedCounter({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.4,
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "0px", amount: 0.05 });
  const value = useMotionValue(0);
  const formatted = useTransform(value, (latest) => {
    if (decimals > 0) return Number(latest).toFixed(decimals);
    return Math.round(latest).toLocaleString("en-US");
  });

  useEffect(() => {
    if (!inView) return;
    const controls = animate(value, to, {
      duration,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [inView, to, duration, value]);

  return (
    <span ref={ref}>
      {prefix}
      <motion.span>{formatted}</motion.span>
      {suffix}
    </span>
  );
}

export default function SocialProof() {
  return (
    <div className="mt-7 grid grid-cols-1 gap-2 md:mt-8 md:grid-cols-3 md:gap-4">
      <div className="px-3 py-5 text-center md:px-2 md:py-5">
        <strong className="mb-2 block text-[clamp(28px,3.4vw,44px)] leading-[1] font-bold tracking-[-0.02em] text-[#0f0f0f]">
          <AnimatedCounter to={500} suffix="+" />
        </strong>
        <span className="text-[14px] font-medium text-[#4a4a4a]">nöjda kunder</span>
      </div>
      <div className="px-3 py-5 text-center md:px-2 md:py-5">
        <strong className="mb-2 block text-[clamp(28px,3.4vw,44px)] leading-[1] font-bold tracking-[-0.02em] text-[#0f0f0f]">
          <AnimatedCounter to={50} suffix="+" />
        </strong>
        <span className="text-[14px] font-medium text-[#4a4a4a]">projekt levererade</span>
      </div>
      <div className="px-3 py-5 text-center md:px-2 md:py-5">
        <strong className="mb-2 block text-[clamp(28px,3.4vw,44px)] leading-[1] font-bold tracking-[-0.02em] text-[#0f0f0f]">
          <AnimatedCounter to={99} decimals={1} suffix="%" />
        </strong>
        <span className="text-[14px] font-medium text-[#4a4a4a]">kundnöjdhet</span>
      </div>
    </div>
  );
}
