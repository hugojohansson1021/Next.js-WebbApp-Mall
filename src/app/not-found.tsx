'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function NotFound() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-10">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          >
            <div className="w-2 h-2 bg-green-300 rounded-full"></div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className={`text-center transform transition-all duration-1000 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        
        {/* 404 Text - Mer professionell */}
        <div className="mb-8 relative">
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-4 tracking-wide">
            404
          </h1>
          
          <div className="w-24 h-1 bg-green-300 mx-auto mb-6"></div>
          
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-300 mb-4">
            Sidan hittades inte
          </h2>
        </div>

        {/* Varg Logga - Enkel utan hover */}
        <div className="mb-12 flex justify-center">
          <Image
  src="/logo_wolf.png"
  alt="Cybersajt Varg"
  width={250}
  height={250}
  className="drop-shadow-2xl filter brightness-90 contrast-120"
  style={{
    filter: 'brightness(0.8) contrast(1.2) drop-shadow(0 0 20px rgba(134, 239, 172, 0.3))'
  }}
  priority
/>
        </div>

        {/* Error message */}
        <div className="text-center space-y-2">
          <p className="text-gray-600 text-sm font-mono">
            Error Code: HTTP 404 - Target Not Found
          </p>
        </div>
      </div>

      {/* Scanning line effect */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-200 to-transparent animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-200 to-transparent animate-pulse" style={{ animationDelay: '1s' }}></div>
    </div>
  );
}