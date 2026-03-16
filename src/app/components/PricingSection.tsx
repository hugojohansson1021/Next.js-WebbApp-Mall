"use client";

import { motion } from "framer-motion";
import { fadeUp, kicker, sectionH2, sectionSpacing } from "./shared";

const plans = [
  {
    name: "Starter",
    price: "$89",
    period: "/ month",
    tagline: "For smaller sites ready to take SEO seriously.",
    cta: "Request early access",
    ctaStyle: "secondary",
    popular: false,
    features: [
      "Up to 1,000 pages crawled per audit",
      "Full Site Audit MDR",
      "AI-prioritised task list",
      "Bot Accessibility MDR",
      "Google Search Console integration",
      "Weekly email digest",
    ],
  },
  {
    name: "Growth",
    price: "$229",
    period: "/ month",
    tagline: "For teams that need speed, depth, and competitive edge.",
    cta: "Request early access",
    ctaStyle: "primary",
    popular: true,
    features: [
      "Up to 20,000 pages crawled per audit",
      "Everything in Starter",
      "Server SEO MDR",
      "CompComp² competitor analysis",
      "Automated content briefs",
      "Slack & Notion integrations",
      "Priority support",
    ],
  },
  {
    name: "Scale",
    price: "Custom",
    period: "",
    tagline: "Enterprise-grade SEO infrastructure, built around your team.",
    cta: "Talk to us",
    ctaStyle: "secondary",
    popular: false,
    features: [
      "Unlimited pages & unlimited audits",
      "Everything in Growth",
      "Dedicated account manager",
      "Custom integrations & full API access",
      "SSO & role-based permissions",
      "Uptime SLA & security review",
    ],
  },
];

export default function PricingSection() {
  return (
    <motion.section
      className={sectionSpacing}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }}
    >
      {/* Header */}
      <header className="mb-12 text-center">
        <p className={kicker}>Pricing</p>
        <h2 className={`${sectionH2} mt-[10px]`}>Choose a plan based on ambition, not limitations</h2>
        <p className="mt-3 text-[#5a5a5a] text-[15px]">All plans include a 14-day free trial. No credit card required.</p>
      </header>

      {/* Cards */}
      <div className="grid grid-cols-3 gap-5 items-start max-lg:grid-cols-1 max-lg:gap-4">
        {plans.map((plan, i) => (
          <motion.article
            key={plan.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: "easeOut", delay: i * 0.1 }}
            className={`relative rounded-2xl p-7 flex flex-col ${
              plan.popular
                ? "border-2 border-violet-500/40 bg-[linear-gradient(160deg,rgba(237,233,254,0.72),rgba(255,255,255,0.88))] shadow-[0_12px_40px_rgba(109,40,217,0.14)]"
                : "border border-black/[.09] bg-white/[.72] shadow-[0_4px_20px_rgba(0,0,0,0.06)]"
            } backdrop-blur-sm`}
          >
            {/* Popular badge */}
            {plan.popular && (
              <span className="absolute -top-[13px] left-1/2 -translate-x-1/2 bg-violet-600 text-white text-[11px] font-semibold tracking-[0.06em] uppercase px-3 py-[5px] rounded-full">
                Most popular
              </span>
            )}

            {/* Plan name */}
            <p className="m-0 mb-1 text-[12px] font-semibold tracking-[0.12em] uppercase text-violet-700">{plan.name}</p>

            {/* Price */}
            <div className="flex items-baseline gap-1 mt-1 mb-3">
              <span className="text-[42px] font-bold tracking-tight text-[#111]">{plan.price}</span>
              {plan.period && <span className="text-[#888] text-[15px]">{plan.period}</span>}
            </div>

            <p className="m-0 mb-6 text-[#5a5a5a] text-[14px] leading-[1.55]">{plan.tagline}</p>

            {/* CTA */}
            <button
              className={`w-full rounded-xl px-4 py-[11px] text-sm font-semibold cursor-pointer transition-all mb-7 ${
                plan.ctaStyle === "primary"
                  ? "bg-violet-600 text-white hover:bg-violet-700 shadow-[0_4px_14px_rgba(109,40,217,0.28)]"
                  : "bg-black/[.05] border border-black/[.10] text-[#1a1a1a] hover:bg-black/[.09]"
              }`}
            >
              {plan.cta}
            </button>

            {/* Divider */}
            <div className="border-t border-black/[.07] mb-6" />

            {/* Features */}
            <ul className="m-0 p-0 list-none flex flex-col gap-[10px]">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-[10px] text-[14px] text-[#3a3a3a] leading-[1.5]">
                  <span className="mt-[2px] shrink-0 text-violet-600 font-bold text-sm">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
}
