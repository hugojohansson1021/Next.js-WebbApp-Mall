// Shared Tailwind class strings and animation variants used across all sections.
//
// glassBase = visual glass effect without background or border-radius.
// Each usage site sets its own bg and rounded so sections can vary
// (e.g. gradient backgrounds for pricing / trusted-by sections).

export const glassBase =
  "border border-white/[.84] [backdrop-filter:blur(10px)_saturate(145%)] [-webkit-backdrop-filter:blur(10px)_saturate(145%)] shadow-[0_10px_28px_rgba(0,0,0,0.08)]";

export const glassCard = `bg-white/[.44] ${glassBase} rounded-3xl p-7 max-lg:p-6`;

export const sectionSpacing = "mb-[320px] max-lg:mb-[160px]";

export const sectionH2 =
  "mt-[10px] mb-0 text-[clamp(27px,3vw,40px)] text-[#191919] leading-[1.08]";

export const kicker =
  "m-0 text-[12px] leading-none tracking-[0.14em] uppercase text-violet-700";

export const pill =
  "inline-block mb-4 bg-black/[.05] text-violet-700 border border-black/[.08] rounded-full px-[10px] py-[5px] text-[11px] tracking-[0.08em] uppercase";

export const cardH3 = "mt-0 mb-[14px] text-[#1b1b1b] text-[22px] leading-[1.2]";
export const cardP  = "m-0 text-[#4c4c4c] leading-[1.6]";

export const primaryBtn =
  "border-0 rounded-xl px-[18px] py-3 font-[inherit] text-sm cursor-pointer text-white bg-[linear-gradient(120deg,#dc2626,#ef4444_55%,#8b5cf6)] shadow-[0_8px_20px_rgba(220,38,38,0.22)]";

export const fadeUp = {
  hidden:  { opacity: 0, y: 34 },
  visible: { opacity: 1, y: 0 },
};
