"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

// ─── Mini orb (matches the background orb, scaled down) ──────────────────────

function MiniOrb() {
  return (
    <div className="relative shrink-0" style={{ width: 20, height: 20 }}>
      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <defs>
          <filter id="mini-spray-orb" x="-80%" y="-80%" width="260%" height="260%"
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

      <div className="absolute inset-0 rounded-full" style={{
        background: "radial-gradient(circle at 50% 50%, rgba(239,68,68,1) 0%, rgba(239,68,68,1) 28%, rgba(239,68,68,0) 62%)",
      }} />

      <motion.div
        className="absolute rounded-full"
        style={{
          inset: -5,
          WebkitMaskImage: "radial-gradient(circle at 50% 50%, transparent 18%, rgba(0,0,0,0.85) 28%, rgba(0,0,0,0.5) 44%, rgba(0,0,0,0.15) 62%, transparent 80%)",
          maskImage: "radial-gradient(circle at 50% 50%, transparent 18%, rgba(0,0,0,0.85) 28%, rgba(0,0,0,0.5) 44%, rgba(0,0,0,0.15) 62%, transparent 80%)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 8, ease: "linear", repeat: Infinity }}
      >
        <div className="absolute inset-0 rounded-full bg-red-500"
          style={{ filter: "url(#mini-spray-orb)" }} />
      </motion.div>
    </div>
  );
}

// ─── Nav items ────────────────────────────────────────────────────────────────

const navItems = [
  { label: "Tjänster", href: "#tjanster", type: "scroll" as const },
  { label: "Capabilities", href: "#capabilities", type: "scroll" as const },
  { label: "Priser", href: "#pricing", type: "scroll" as const },
  { label: "FAQ", href: "#faq", type: "scroll" as const },
  { label: "Artiklar", href: "/artiklar", type: "page" as const },
  { label: "Kontakta oss", href: "#contact", type: "scroll" as const },
];

// ─── Active section tracking ────────────────────────────────────────────────

function useActiveSection() {
  const [active, setActive] = useState("");

  useEffect(() => {
    const scrollIds = navItems
      .filter((n) => n.type === "scroll")
      .map((n) => n.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];

    scrollIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id); },
        { threshold: 0.35 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return active;
}

// ─── Shared styles ──────────────────────────────────────────────────────────

const glassStyle = {
  background: "rgba(255, 255, 255, 0.21)",
  boxShadow: "0 4px 30px rgba(0, 0, 0, 0.18)",
  backdropFilter: "blur(5.1px)",
  WebkitBackdropFilter: "blur(5.1px)",
};

const activePillStyle = {
  background: "rgba(0, 0, 0, 0.75)",
  boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
  backdropFilter: "blur(7.4px)",
  WebkitBackdropFilter: "blur(7.4px)",
};

// ─── Nav links (desktop) ────────────────────────────────────────────────────

function NavLinks({ active, onNavigate }: { active: string; onNavigate: (item: typeof navItems[number]) => void }) {
  return (
    <nav className="flex items-center gap-1">
      {navItems.map((item) => {
        const isActive = item.type === "scroll" && active === item.href.replace("#", "");
        return (
          <button
            key={item.href}
            onClick={() => onNavigate(item)}
            className={`relative rounded-full px-4 py-[7px] text-[13px] font-medium transition-colors duration-200 cursor-pointer border-none bg-transparent ${
              isActive ? "text-white" : "text-[#333] hover:text-[#000]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="nav-active-pill"
                className="absolute inset-0 rounded-full"
                style={activePillStyle}
                transition={{ type: "spring", stiffness: 340, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-[6px]">
              {isActive && (
                <span className="w-[5px] h-[5px] rounded-full bg-red-500 shrink-0" />
              )}
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

// ─── Logo ───────────────────────────────────────────────────────────────────

function LogoBlock() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-[10px] px-1 py-0.5 no-underline"
    >
      <MiniOrb />
      <div className="flex flex-col">
        <span className="text-[15px] font-bold tracking-[-0.01em] text-[#111] leading-tight">
          Min Webbapp
        </span>
        <span className="text-[10px] text-[#888] leading-tight">
          Tagline här
        </span>
      </div>
    </Link>
  );
}

// ─── Navbar ─────────────────────────────────────────────────────────────────

export default function DynamicNavbar() {
  const active = useActiveSection();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = useCallback(
    (item: typeof navItems[number]) => {
      if (item.type === "page") {
        router.push(item.href);
        return;
      }
      const id = item.href.replace("#", "");
      const scrollMargin = 20;
      if (pathname === "/") {
        const el = document.getElementById(id);
        if (el) {
          window.scrollTo({
            top: el.getBoundingClientRect().top + window.pageYOffset - scrollMargin,
            behavior: "smooth",
          });
        }
      } else {
        router.push(`/#${id}`);
      }
    },
    [pathname, router]
  );

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el) {
        setTimeout(() => {
          window.scrollTo({
            top: el.getBoundingClientRect().top + window.pageYOffset - 20,
            behavior: "smooth",
          });
        }, 100);
      }
    }
  }, [pathname]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-5 z-[40] flex items-center justify-between px-6">

      {/* Logo pill — left */}
      <motion.div
        className="pointer-events-auto rounded-full border border-white/40 px-5 py-2.5"
        style={glassStyle}
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
      >
        <LogoBlock />
      </motion.div>

      {/* Nav pill — right (desktop) */}
      <motion.div
        className="pointer-events-auto rounded-full border border-white/40 px-3 py-1.5 hidden md:block"
        style={glassStyle}
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut", delay: 0.2 }}
      >
        <NavLinks active={active} onNavigate={handleNavigate} />
      </motion.div>

      {/* Mobile hamburger — right */}
      <motion.div
        className="pointer-events-auto md:hidden"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut", delay: 0.2 }}
      >
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <button
              className="rounded-full border border-white/40 px-4 py-2.5 text-[18px] text-[#333] cursor-pointer"
              style={glassStyle}
            >
              ☰
            </button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-l-0 shadow-none touch-pan-y overflow-y-auto
              [&_[data-radix-sheet-close]]:text-3xl
              [&_[data-radix-sheet-close]]:text-[#333]
              [&_[data-radix-sheet-close]]:hover:text-red-500
              [&_[data-radix-sheet-close]]:top-4
              [&_[data-radix-sheet-close]]:right-4
              [&_[data-radix-sheet-close]]:absolute"
            style={{
              background: "rgba(255, 255, 255, 0.85)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
            }}
          >
            <div className="mt-10 space-y-2">
              {navItems.map((item) => (
                <Button
                  key={item.href}
                  variant="ghost"
                  className="text-[#222] text-lg w-full justify-start rounded-xl hover:bg-black/5"
                  onClick={() => {
                    handleNavigate(item);
                    setMobileMenuOpen(false);
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </motion.div>

    </header>
  );
}
