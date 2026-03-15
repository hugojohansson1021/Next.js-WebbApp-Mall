"use client";

import { useState, useEffect } from "react";

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookie-consent", "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem("cookie-consent", "declined");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-md z-50">
      <div
        className="rounded-2xl border border-white/40 p-5 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
        style={{
          background: "rgba(255, 255, 255, 0.72)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
        }}
      >
        <p className="text-sm text-black/80 leading-relaxed mb-4">
          Vi använder cookies för att förbättra din upplevelse.{" "}
          <a
            href="/integritetspolicy"
            className="underline text-black/60 hover:text-black transition-colors"
          >
            Läs mer
          </a>
        </p>
        <div className="flex gap-3">
          <button
            onClick={decline}
            className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-black/10 text-black/60 hover:bg-black/5 transition-all cursor-pointer font-medium"
          >
            Avböj
          </button>
          <button
            onClick={accept}
            className="flex-1 px-4 py-2.5 text-sm rounded-xl text-white font-medium cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02]"
            style={{
              background: "linear-gradient(135deg, #ef4444, #dc2626, #b91c1c)",
            }}
          >
            Godkänn
          </button>
        </div>
      </div>
    </div>
  );
}
