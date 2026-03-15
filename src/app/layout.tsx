import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from '@vercel/analytics/react';
import CookieConsentBanner from "./components/CookieConsent";
import { SpeedInsights } from '@vercel/speed-insights/next';

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Min Webbapp",
  description: "Beskrivning av din webbapp",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <body className={`${jetbrainsMono.className} antialiased bg-black text-white`}>
        {children}
        <Analytics />
        <SpeedInsights />
        <CookieConsentBanner />
      </body>
    </html>
  );
}