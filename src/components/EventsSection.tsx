"use client";

import React from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, ArrowUpRight } from "lucide-react";
import { Lang, translations } from "@/lib/i18n";
import { AEROSPACE_EVENTS } from "@/data/ferryData";

export function EventsSection({
  lang,
  onScheduleMeeting,
}: {
  lang: Lang;
  onScheduleMeeting: (eventName: string) => void;
}) {
  const t = translations[lang].events;

  return (
    <section
      id="events"
      className="relative py-20 sm:py-24"
    >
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

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {AEROSPACE_EVENTS.map((ev, idx) => (
            <motion.article
              key={ev.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="depth-card flex flex-col justify-between rounded-2xl border border-white/[0.08] p-6 transition-colors hover:border-[#D4AF37]/65 sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#161616] px-3 py-1 font-mono text-[11px] font-semibold text-[#E5C158]">
                    <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>{ev.date[lang]}</span>
                  </span>
                  <span className="font-mono text-[11px] tracking-widest text-[#A3A3A3]">
                    {ev.badge}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-extrabold text-[#F5F5F0]">
                  {ev.name}
                </h3>

                <div className="mt-2 flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{ev.location}</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#C7C7C1]">
                  {ev.focus[lang]}
                </p>

                <div className="mt-5 rounded-xl border border-[#2E2E2E] bg-[#161616] px-4 py-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                    {t.boothLabel}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#F5F5F0]">
                    {ev.booth[lang]}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onScheduleMeeting(`${ev.name} (${ev.date.en})`)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#161616] transition-all hover:bg-[#E5C158] active:scale-[0.98]"
                >
                  <span>{t.cta}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
