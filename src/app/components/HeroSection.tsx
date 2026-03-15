"use client";

import { motion } from "framer-motion";
import SocialProof from "./SocialProof";
import { kicker, sectionSpacing } from "./shared";

const heroChecks: { text: string; badge?: string; href?: string }[] = [
  { text: "Funktion ett", badge: "läs mer", href: "#workflow" },
  { text: "Funktion två" },
  { text: "Funktion tre", badge: "läs mer", href: "#features" },
  { text: "Funktion fyra" },
  { text: "Funktion fem", badge: "läs mer", href: "#faq" },
];

export default function HeroSection() {
  
  return (
    <motion.section className={sectionSpacing}>
      <div className="grid grid-cols-[1.15fr_0.85fr] gap-[34px] items-center max-lg:grid-cols-1 max-lg:gap-6">

        {/* Headline + CTA */}
        <motion.div
          className="py-[14px] pr-[6px] pl-[2px] max-w-[760px] max-lg:p-0"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.35 }}
        >
          <motion.p
            className={kicker}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }}
          >DIN PLATTFORM</motion.p>
          <motion.h1
            className="mt-[18px] mb-5 text-[clamp(36px,4.3vw,62px)] leading-[1.02] text-[#171717]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut", delay: 0.5 }}
          >
            Din rubrik här. Ändra mig.
          </motion.h1>
          <motion.p
            className="m-0 max-w-[56ch] text-[#4a4a4a] leading-[1.65]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.62 }}
          >
            Beskriv din tjänst eller produkt här. Vad gör den unik och varför ska besökaren bry sig?
          </motion.p>
          <motion.div
            className="mt-9 flex gap-[14px] flex-wrap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.76 }}
          >
            <a href="#contact" className="rounded-xl px-[18px] py-3 font-[inherit] text-sm cursor-pointer bg-violet-500/20 backdrop-blur border border-violet-500/30 text-black hover:bg-violet-500/30 hover:border-violet-500/40 transition-all no-underline">
              Kom igång
            </a>
            <a href="#workflow" className="rounded-xl px-[18px] py-3 font-[inherit] text-sm cursor-pointer bg-red-500/20 backdrop-blur border border-red-500/30 text-black hover:bg-red-500/30 hover:border-red-500/40 transition-all no-underline">
              Se hur det fungerar
            </a>
          </motion.div>
        </motion.div>

        {/* Feature checklist card */}
        <motion.aside
          className="rounded-3xl p-[34px] max-lg:p-6 border border-white/[.84] [backdrop-filter:blur(14px)_saturate(160%)] [-webkit-backdrop-filter:blur(14px)_saturate(160%)] shadow-[0_10px_32px_rgba(0,0,0,0.08)] bg-[linear-gradient(135deg,rgba(255,255,255,0.72),rgba(237,233,254,0.48))]"
          initial={{ opacity: 0, x: 30, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.55 }}
        >
          <p className="m-0 mb-[18px] text-violet-700 font-medium">Det här ingår</p>
          <div className="grid gap-3">
            {heroChecks.map((item, i) => (
              <div
                key={item.text}
                className={`flex items-start gap-[10px] py-[10px] border-b border-black/[.07] text-[#424242] leading-[1.5] ${
                  i === heroChecks.length - 1 ? "border-b-0" : ""
                }`}
              >
                <span className="mt-[1px] text-violet-600 font-bold text-sm shrink-0">✓</span>
                <span>
                  {item.text}
                  {item.badge && (
                    <sup className="ml-[5px] text-[10px] font-semibold text-red-500 hover:text-red-600 transition-colors">
                      {item.href
                        ? <a href={item.href} className="no-underline text-inherit">{item.badge}</a>
                        : item.badge
                      }
                    </sup>
                  )}
                </span>
              </div>
            ))}
          </div>
        </motion.aside>
      </div>

      <SocialProof />
    </motion.section>
  );
}
