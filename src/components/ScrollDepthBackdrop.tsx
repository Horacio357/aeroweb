"use client";

import React, { useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";

const BACKDROP_SCENES = [
  {
    id: "hero",
    src: "/images/hero-at802.jpg",
    alt: "Air Tractor AT-802 on twilight ramp",
    tag: "01 // TARMAC DISPATCH • AT-802",
  },
  {
    id: "hangar-ag",
    src: "/images/fleet-ag.jpg",
    alt: "Agricultural turboprop inside dark studio hangar",
    tag: "02 // HANGAR INSPECTION • PT6A",
  },
  {
    id: "hangar-turboprop",
    src: "/images/fleet-turboprop.jpg",
    alt: "Executive turboprop in matte charcoal hangar",
    tag: "03 // CORRIDOR OPS • TURBOPROP",
  },
  {
    id: "ocean-cruise",
    src: "/images/fleet-piston.jpg",
    alt: "Transoceanic ferry flight above sunset clouds",
    tag: "04 // OCEANIC CRUISE • DELIVERY",
  },
];

export function ScrollDepthBackdrop() {
  const { scrollYProgress } = useScroll();
  const [activeScene, setActiveScene] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.24) setActiveScene(0);
    else if (latest < 0.52) setActiveScene(1);
    else if (latest < 0.78) setActiveScene(2);
    else setActiveScene(3);
  });

  // Sharp, unmistakable crossfades between the 4 scenes as the user scrolls
  const opacity0 = useTransform(scrollYProgress, [0, 0.16, 0.28], [0.92, 0.85, 0]);
  const opacity1 = useTransform(scrollYProgress, [0.16, 0.28, 0.48, 0.58], [0, 0.82, 0.78, 0]);
  const opacity2 = useTransform(scrollYProgress, [0.46, 0.58, 0.74, 0.84], [0, 0.82, 0.78, 0]);
  const opacity3 = useTransform(scrollYProgress, [0.72, 0.84, 1], [0, 0.84, 0.9]);

  // Strong multi-plane parallax motion (Y + Scale + subtle X drift)
  const scale0 = useTransform(scrollYProgress, [0, 0.3], [1.04, 1.18]);
  const y0 = useTransform(scrollYProgress, [0, 0.3], ["0%", "-10%"]);

  const scale1 = useTransform(scrollYProgress, [0.14, 0.6], [1.14, 1.03]);
  const y1 = useTransform(scrollYProgress, [0.14, 0.6], ["8%", "-10%"]);
  const x1 = useTransform(scrollYProgress, [0.14, 0.6], ["-1.5%", "1.5%"]);

  const scale2 = useTransform(scrollYProgress, [0.44, 0.86], [1.05, 1.18]);
  const y2 = useTransform(scrollYProgress, [0.44, 0.86], ["8%", "-9%"]);
  const x2 = useTransform(scrollYProgress, [0.44, 0.86], ["1.5%", "-1.5%"]);

  const scale3 = useTransform(scrollYProgress, [0.7, 1], [1.15, 1.04]);
  const y3 = useTransform(scrollYProgress, [0.7, 1], ["9%", "-4%"]);

  // Faster midground coordinate grid & golden light sweep for real Z-depth separation
  const gridY = useTransform(scrollYProgress, [0, 1], ["0px", "-320px"]);
  const orbY = useTransform(scrollYProgress, [0, 1], ["12%", "85%"]);
  const orbX = useTransform(scrollYProgress, [0, 0.5, 1], ["72%", "16%", "68%"]);

  const layers = [
    { ...BACKDROP_SCENES[0], opacity: opacity0, scale: scale0, y: y0, x: "0%" },
    { ...BACKDROP_SCENES[1], opacity: opacity1, scale: scale1, y: y1, x: x1 },
    { ...BACKDROP_SCENES[2], opacity: opacity2, scale: scale2, y: y2, x: x2 },
    { ...BACKDROP_SCENES[3], opacity: opacity3, scale: scale3, y: y3, x: "0%" },
  ];

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#101010]"
        aria-hidden="true"
      >
        {/* Crisp Dynamic Aviation Scenes */}
        {layers.map((layer) => (
          <motion.div
            key={layer.id}
            style={{
              opacity: layer.opacity,
              scale: layer.scale,
              y: layer.y,
              x: layer.x,
            }}
            className="absolute -inset-6 will-change-transform"
          >
            <img
              src={layer.src}
              alt={layer.alt}
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        ))}

        {/* Midground Parallax Aviation Grid */}
        <motion.div
          style={{ y: gridY }}
          className="aviation-grid-bg absolute -inset-y-64 inset-x-0 opacity-35 will-change-transform"
        />

        {/* Volumetric Gold Depth Glow */}
        <motion.div
          style={{ top: orbY, left: orbX }}
          className="absolute h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF37]/14 blur-[130px] will-change-transform"
        />

        {/* Balanced Editorial Scrim — keeps left typography readable while letting aircraft scenes shine */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/86 via-[#141414]/45 to-[#111111]/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/55 via-transparent to-[#0E0E0E]/75" />
      </div>

      {/* Subtle Fixed Scroll-Scene Telemetry Badge (Desktop) */}
      <div
        className="pointer-events-none fixed bottom-5 left-6 z-40 hidden items-center gap-3 rounded-full border border-white/10 bg-[#141414]/75 px-3.5 py-1.5 backdrop-blur-md lg:flex"
        aria-hidden="true"
      >
        <div className="flex items-center gap-1">
          {BACKDROP_SCENES.map((s, idx) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeScene === idx
                  ? "w-5 bg-[#E5C158]"
                  : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </div>
        <span className="font-mono text-[10px] tracking-widest text-[#D4AF37]">
          {BACKDROP_SCENES[activeScene]?.tag}
        </span>
      </div>
    </>
  );
}
