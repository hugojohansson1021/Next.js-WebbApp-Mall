"use client";

import { useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import AnimatedOrb from "./AnimatedOrb";
import HeroSection from "./HeroSection";
import CapabilitiesSection from "./CapabilitiesSection";
import HowItWorksSection from "./HowItWorksSection";
import PricingSection from "./PricingSection";
import WorkflowSection from "./WorkflowSection";
import FaqSection from "./FaqSection";
import ContactForm from "./ContactForm";

export default function HomePage() {
  const pricingRef = useRef<HTMLElement>(null);
  const isLockedRef = useRef(false);
  const [orbLocked, setOrbLocked] = useState(false);
  const [orbLockedTop, setOrbLockedTop] = useState(0);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.24 });
  const orbRotate = useTransform(smoothScroll, [0, 1], [0, 320]);
  const orbScale = useTransform(smoothScroll, [0, 0.4, 1], [1, 1.04, 0.96]);
  const orbY = useTransform(smoothScroll, [0, 0.5, 1], [-8, 12, -8]);
  const sprayTwist = useTransform(smoothScroll, [0, 1], [0, -120]);
  const particleTwist = useTransform(smoothScroll, [0, 1], [0, 420]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (!pricingRef.current) return;
    const pricingTop = pricingRef.current.getBoundingClientRect().top;
    const midViewport = window.innerHeight * 0.5;

    if (pricingTop <= midViewport && !isLockedRef.current) {
      isLockedRef.current = true;
      setOrbLocked(true);
      setOrbLockedTop(latest + midViewport);
    } else if (pricingTop > midViewport && isLockedRef.current) {
      isLockedRef.current = false;
      setOrbLocked(false);
    }
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-white">
      <AnimatedOrb
        orbLocked={orbLocked}
        orbLockedTop={orbLockedTop}
        orbRotate={orbRotate}
        orbScale={orbScale}
        orbY={orbY}
        sprayTwist={sprayTwist}
        particleTwist={particleTwist}
        scrollProgress={smoothScroll}
      />

      <main className="relative z-[12] max-w-[1160px] mx-auto px-7 pt-[166px] pb-[190px] max-lg:px-5 max-lg:pt-[128px] max-lg:pb-[120px]">
        <section id="home">
          <HeroSection />
        </section>

        <HowItWorksSection />

        <section id="tjanster">
          <section id="workflow"><WorkflowSection /></section>
        </section>

        <section id="capabilities">
          <CapabilitiesSection />
        </section>

        <section id="pricing">
          <PricingSection />
        </section>

        <section id="faq">
          <FaqSection />
        </section>

        <section id="contact">
          <ContactForm />
        </section>
      </main>
    </div>
  );
}
