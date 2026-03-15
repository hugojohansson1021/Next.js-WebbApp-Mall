"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { kicker, sectionH2, sectionSpacing } from "./shared";

const faqItems = [
  {
    q: "Vad erbjuder ni?",
    a: "Beskriv din tjänst eller produkt här. Vad gör den unik och hur hjälper den kunden?",
  },
  {
    q: "Hur snabbt ser jag resultat?",
    a: "Beskriv förväntad tidsram och vad kunden kan förvänta sig här.",
  },
  {
    q: "Vad kostar det?",
    a: "Beskriv din prismodell här. Finns det en gratis provperiod? Olika planer?",
  },
  {
    q: "Hur kommer jag igång?",
    a: "Beskriv onboarding-processen steg för steg här.",
  },
  {
    q: "Finns det en gratis provperiod?",
    a: "Beskriv villkoren för din provperiod här.",
  },
  {
    q: "Kan jag integrera med andra verktyg?",
    a: "Beskriv vilka integrationer som finns tillgängliga här.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-black/[.07] last:border-b-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 py-5 text-left cursor-pointer group"
      >
        <span className="text-[16px] font-semibold text-[#1a1a1a] leading-[1.35] group-hover:text-violet-700 transition-colors">
          {q}
        </span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.22, ease: "easeInOut" }}
          className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full border border-black/[.12] bg-white text-[#555] text-[18px] leading-none"
        >
          +
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <p className="m-0 pb-5 text-[15px] text-[#5a5a5a] leading-[1.7] max-w-[680px]">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FaqSection() {
  return (
    <motion.section
      className={sectionSpacing}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="grid grid-cols-[1fr_1.8fr] gap-16 items-start max-lg:grid-cols-1 max-lg:gap-8">

        {/* Left — sticky header */}
        <div className="lg:sticky lg:top-28">
          <p className={kicker}>FAQ</p>
          <h2 className={`${sectionH2} mt-[10px] mb-4`}>
            Vanliga frågor
          </h2>
          <p className="m-0 text-[15px] text-[#5a5a5a] leading-[1.65]">
            Hittar du inte svaret? Kontakta oss så återkommer vi personligen.
          </p>
        </div>

        {/* Right — accordion */}
        <div className="rounded-2xl border border-black/[.07] bg-white/[.72] backdrop-blur-sm px-7 max-lg:px-5">
          {faqItems.map((item) => (
            <FaqItem key={item.q} q={item.q} a={item.a} />
          ))}
        </div>

      </div>
    </motion.section>
  );
}
