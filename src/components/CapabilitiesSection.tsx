"use client";

import React from "react";
import { motion } from "framer-motion";
import { Globe2, ClipboardCheck, ShieldCheck, Briefcase, ArrowUpRight } from "lucide-react";
import { Lang, translations } from "@/lib/i18n";

const ICONS = [Globe2, ClipboardCheck, ShieldCheck, Briefcase];

export function CapabilitiesSection({
  lang,
  onSelectCapability,
}: {
  lang: Lang;
  onSelectCapability: (title: string) => void;
}) {
  const t = translations[lang].capabilities;

  return (
    <section id="capabilities" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            {t.eyebrow}
          </div>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F0] sm:text-4xl">
            {t.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
            {t.subtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.items.map((item, idx) => {
            const Icon = ICONS[idx] ?? Globe2;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -8, scale: 1.015 }}
                className="depth-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] p-6 transition-colors duration-300 hover:border-[#D4AF37]/70"
              >
                {/* Top subtle gold highlight on hover */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2E2E2E] bg-[#161616] text-[#D4AF37] transition-colors group-hover:border-[#D4AF37]/50 group-hover:bg-[#D4AF37] group-hover:text-[#161616]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#A3A3A3]">
                      {item.code}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-[#F5F5F0] transition-colors group-hover:text-[#E5C158]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3]">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#2E2E2E] pt-4">
                  <span className="font-mono text-[11px] text-[#D4AF37]">
                    {item.highlight}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectCapability(item.title)}
                    aria-label={`Request ${item.title}`}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#2E2E2E] bg-[#161616] text-[#A3A3A3] transition-all group-hover:border-[#D4AF37] group-hover:text-[#D4AF37]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
