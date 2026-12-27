"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Lang, translations } from "@/lib/i18n";

export function ProcessScrollytelling({ lang }: { lang: Lang }) {
  const t = translations[lang].process;
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const pathLength = useTransform(scrollYProgress, [0.05, 0.92], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.28) setActiveIndex(0);
    else if (latest < 0.54) setActiveIndex(1);
    else if (latest < 0.8) setActiveIndex(2);
    else setActiveIndex(3);
  });

  return (
    <section
      id="process"
      ref={containerRef}
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Sticky / Pinned Left Telemetry Column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                {t.eyebrow}
              </div>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F0] sm:text-4xl">
                {t.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
                {t.subtitle}
              </p>

              {/* Flight Path SVG Scrollytelling Visual */}
              <div className="depth-panel mt-8 rounded-2xl border border-white/[0.08] p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3]">
                  <span>FERRY MISSION TELEMETRY</span>
                  <span className="text-[#E5C158]">
                    PHASE {t.steps[activeIndex]?.num} / 04
                  </span>
                </div>

                <div className="relative h-56 w-full sm:h-64">
                  <svg
                    viewBox="0 0 360 220"
                    className="h-full w-full overflow-visible"
                    fill="none"
                    aria-hidden="true"
                  >
                    {/* Subtle Radar Grid */}
                    <line x1="0" y1="55" x2="360" y2="55" stroke="#2E2E2E" strokeDasharray="3 4" />
                    <line x1="0" y1="110" x2="360" y2="110" stroke="#2E2E2E" strokeDasharray="3 4" />
                    <line x1="0" y1="165" x2="360" y2="165" stroke="#2E2E2E" strokeDasharray="3 4" />

                    {/* Base Track */}
                    <path
                      d="M 32 184 C 95 184, 95 132, 145 128 C 195 124, 195 72, 245 68 C 295 64, 295 34, 328 34"
                      stroke="#2E2E2E"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {/* Animated Gold Scroll-Driven SVG Line */}
                    <motion.path
                      d="M 32 184 C 95 184, 95 132, 145 128 C 195 124, 195 72, 245 68 C 295 64, 295 34, 328 34"
                      stroke="#D4AF37"
                      strokeWidth="3"
                      strokeLinecap="round"
                      style={{ pathLength }}
                    />

                    {/* Waypoint Nodes */}
                    {[
                      { cx: 32, cy: 184, code: "01" },
                      { cx: 145, cy: 128, code: "02" },
                      { cx: 245, cy: 68, code: "03" },
                      { cx: 328, cy: 34, code: "04" },
                    ].map((node, i) => {
                      const reached = activeIndex >= i;
                      const current = activeIndex === i;
                      return (
                        <g key={node.code}>
                          {current && (
                            <circle
                              cx={node.cx}
                              cy={node.cy}
                              r="14"
                              fill="#D4AF37"
                              fillOpacity="0.18"
                            />
                          )}
                          <circle
                            cx={node.cx}
                            cy={node.cy}
                            r="7"
                            fill={reached ? "#D4AF37" : "#161616"}
                            stroke={reached ? "#E5C158" : "#444"}
                            strokeWidth="2"
                          />
                          <text
                            x={node.cx}
                            y={node.cy + 22}
                            textAnchor="middle"
                            className="fill-[#A3A3A3] font-mono text-[10px]"
                          >
                            {node.code}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Active Phase Summary */}
                <div className="mt-2 border-t border-[#2E2E2E] pt-3">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#D4AF37]">
                    {t.steps[activeIndex]?.tag}
                  </div>
                  <div className="mt-1 text-base font-bold text-[#F5F5F0]">
                    {t.steps[activeIndex]?.num}. {t.steps[activeIndex]?.title}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sequential Revealed Step Cards */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {t.steps.map((step, index) => {
              const isActive = activeIndex === index;
              return (
                <motion.article
                  key={step.num}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`depth-card relative rounded-2xl border p-6 transition-all duration-300 sm:p-8 ${
                    isActive
                      ? "border-[#D4AF37]/75 shadow-[0_24px_60px_rgba(0,0,0,0.72),0_0_32px_rgba(212,175,55,0.1)]"
                      : "border-white/[0.07] hover:border-[#D4AF37]/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-lg font-mono text-sm font-bold transition-colors ${
                          isActive
                            ? "bg-[#D4AF37] text-[#161616]"
                            : "border border-[#2E2E2E] bg-[#161616] text-[#D4AF37]"
                        }`}
                      >
                        {step.num}
                      </span>
                      <div>
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                          {step.tag}
                        </div>
                        <h3 className="text-xl font-bold text-[#F5F5F0] sm:text-2xl">
                          {step.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#C7C7C1] sm:text-base">
                    {step.desc}
                  </p>

                  <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#2E2E2E] pt-4">
                    {step.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-xs text-[#A3A3A3] sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
