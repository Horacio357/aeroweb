"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Lang, translations } from "@/lib/i18n";

function AnimatedNumber({
  target,
  prefix = "",
  suffix = "",
  trigger,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  trigger: boolean;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let rafId = 0;
    const duration = 1400;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, trigger]);

  return (
    <span>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatsStrip({ lang }: { lang: Lang }) {
  const stats = translations[lang].stats;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });

  return (
    <section
      ref={ref}
      className="relative border-y border-white/[0.08] bg-[#141414]/55 backdrop-blur-xl shadow-[0_18px_48px_rgba(0,0,0,0.45)]"
      aria-label="Operational Track Record"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:divide-x md:divide-[#2E2E2E]">
          {stats.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: idx * 0.12 }}
              className={`flex flex-col justify-center ${
                idx > 0 ? "md:pl-8" : ""
              }`}
            >
              <div className="text-3xl font-extrabold tracking-tight text-[#E5C158] sm:text-4xl">
                {"text" in item ? (
                  <span>{item.text}</span>
                ) : (
                  <AnimatedNumber
                    target={item.value}
                    prefix={item.prefix}
                    suffix={item.suffix}
                    trigger={inView}
                  />
                )}
              </div>
              <div className="mt-1.5 text-sm font-bold uppercase tracking-[0.12em] text-[#F5F5F0]">
                {item.label}
              </div>
              <div className="mt-1 text-xs text-[#A3A3A3]">{item.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
