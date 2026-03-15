"use client";

import { motion, MotionValue } from "framer-motion";

interface AnimatedOrbProps {
  orbLocked: boolean;
  orbLockedTop: number;
  orbRotate: MotionValue<number>;
  orbScale: MotionValue<number>;
  orbY: MotionValue<number>;
  sprayTwist: MotionValue<number>;
  particleTwist: MotionValue<number>;
  scrollProgress: MotionValue<number>;
}

export default function AnimatedOrb({
  orbLocked,
  orbLockedTop,
  orbRotate,
  orbScale,
  orbY,
  sprayTwist,
  particleTwist,
}: AnimatedOrbProps) {
  return (
    <>
      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <defs>
          <filter id="spray-bg-red" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="4" seed="8" result="noise" />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.3  0 0 0 0 0.3  0 0 0 20 -7" result="dots" />
          </filter>
        </defs>
      </svg>

      <motion.div
        className={`pointer-events-none z-[2] ${orbLocked ? "absolute" : "fixed"}`}
        style={{
          width: "124vmin",
          height: "124vmin",
          top: orbLocked ? orbLockedTop : "50%",
          left: "50%",
          rotate: orbRotate,
          scale: orbLocked ? 1 : orbScale,
          y: orbLocked ? 0 : orbY,
          transform: "translate(-50%, -50%)",
          willChange: "transform",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(circle at 50% 50%, rgba(239,68,68,1) 0%, rgba(239,68,68,1) 18%, rgba(239,68,68,0) 40%)",
          }}
        />
        <motion.div
          className="absolute inset-0"
          style={{
            rotate: sprayTwist,
            WebkitMaskImage:
              "radial-gradient(circle at 50% 50%, transparent 10%, rgba(0,0,0,0.9) 18%, rgba(0,0,0,0.7) 26%, rgba(0,0,0,0.25) 38%, rgba(0,0,0,0.08) 52%, rgba(0,0,0,0.02) 66%, transparent 100%)",
            maskImage:
              "radial-gradient(circle at 50% 50%, transparent 10%, rgba(0,0,0,0.9) 18%, rgba(0,0,0,0.7) 26%, rgba(0,0,0,0.25) 38%, rgba(0,0,0,0.08) 52%, rgba(0,0,0,0.02) 66%, transparent 100%)",
          }}
        >
          <div className="absolute bg-red-500" style={{ inset: "-20px", filter: "url(#spray-bg-red)" }} />
          <motion.div
            className="absolute opacity-[.38]"
            style={{
              inset: "-8px",
              rotate: particleTwist,
              backgroundImage:
                "radial-gradient(circle, rgba(239,68,68,0.48) 0 1.1px, transparent 1.4px), radial-gradient(circle, rgba(239,68,68,0.32) 0 2.2px, transparent 2.5px)",
              backgroundSize: "70px 70px, 132px 132px",
              backgroundPosition: "0 0, 26px 32px",
              willChange: "transform",
            }}
          />
        </motion.div>
      </motion.div>
    </>
  );
}
