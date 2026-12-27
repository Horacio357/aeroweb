"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  MessageCircle,
  Plane,
  MapPin,
  Clock,
  Fuel,
  ChevronRight,
  Compass,
} from "lucide-react";
import { Lang, translations } from "@/lib/i18n";
import {
  AircraftEstimatorType,
  DESTINATION_REGIONS,
  ESTIMATOR_AIRCRAFT,
  ORIGIN_REGIONS,
  RegionOption,
  RouteEstimate,
  calculateRouteEstimate,
} from "@/data/ferryData";

interface HeroSectionProps {
  lang: Lang;
  onRequestQuote: () => void;
  onSendEstimateToDispatch: (payload: {
    aircraft: AircraftEstimatorType;
    origin: RegionOption;
    destination: RegionOption;
    estimate: RouteEstimate;
  }) => void;
}

export function HeroSection({
  lang,
  onRequestQuote,
  onSendEstimateToDispatch,
}: HeroSectionProps) {
  const t = translations[lang].hero;
  const estT = translations[lang].estimator;

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const estimatorY = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.2]);

  const [aircraft, setAircraft] = useState<AircraftEstimatorType>("Air Tractor AT-802");
  const [origin, setOrigin] = useState<RegionOption>("USA");
  const [destination, setDestination] = useState<RegionOption>("South America");
  const [estimate, setEstimate] = useState<RouteEstimate | null>(null);

  const handleEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    setEstimate(calculateRouteEstimate(aircraft, origin, destination));
  };

  const buildWhatsappUrl = (est: RouteEstimate | null) => {
    const base = "https://wa.me/13055423512";
    const text = est
      ? `Hello The Ferry Company Dispatch! I would like a ferry quote for ${aircraft} from ${origin} to ${destination} (Est: ${est.stops} stops, ${est.days} days).`
      : "Hello The Ferry Company Dispatch! I would like to request an international ferry flight / pre-buy quote.";
    return `${base}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16"
    >
      {/* Main Hero Copy (Mid-foreground plane) */}
      <motion.div
        style={{ opacity: contentOpacity, y: copyY }}
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-8 pb-10 will-change-transform sm:px-6 lg:px-8 lg:pt-12"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/35 bg-[#1F1F1F]/80 px-3.5 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#D4AF37] shadow-[0_0_10px_#D4AF37]" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E5C158] sm:text-xs">
              {t.eyebrow}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F5F0] sm:text-5xl lg:text-6xl xl:text-[4rem] xl:leading-[1.04]">
            <span className="block text-[#F5F5F0]">{t.headlineTop}</span>
            <span className="mt-1 block bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#F5F5F0] bg-clip-text text-transparent">
              {t.headlineMain}
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#D4D4CE] sm:text-base lg:text-lg">
            {t.subtitle}
          </p>

          {/* Dual CTA */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={onRequestQuote}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#161616] shadow-[0_10px_32px_rgba(212,175,55,0.28)] transition-all hover:bg-[#E5C158] active:scale-[0.98] sm:text-sm"
            >
              <span>{t.ctaQuote}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <a
              href={buildWhatsappUrl(estimate)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2E2E2E] bg-[#1F1F1F]/85 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F5F0] backdrop-blur-md transition-all hover:border-[#D4AF37]/70 hover:text-[#E5C158] sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
              <span>{t.ctaWhatsapp}</span>
            </a>
          </div>
        </motion.div>
      </motion.div>

      {/* Quick Route Estimator Mini-App (Elevated Foreground Plane) */}
      <motion.div
        style={{ y: estimatorY }}
        className="relative z-20 mx-auto w-full max-w-7xl px-4 will-change-transform sm:px-6 lg:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="depth-panel rounded-2xl border border-[#2E2E2E]/90 p-4 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#2E2E2E] pb-3">
            <div className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 text-[#D4AF37]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                {estT.badge}
              </span>
            </div>
            <span className="text-xs text-[#A3A3A3]">{estT.title}</span>
          </div>

          <form
            onSubmit={handleEstimate}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end lg:gap-4"
          >
            {/* Aircraft Type */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="est-aircraft"
                className="font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
              >
                {estT.aircraftLabel}
              </label>
              <select
                id="est-aircraft"
                value={aircraft}
                onChange={(e) => {
                  setAircraft(e.target.value as AircraftEstimatorType);
                  setEstimate(null);
                }}
                className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#161616] px-3 text-sm text-[#F5F5F0] outline-none transition-colors focus:border-[#D4AF37]"
              >
                {ESTIMATOR_AIRCRAFT.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Origin */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="est-origin"
                className="font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
              >
                {estT.originLabel}
              </label>
              <select
                id="est-origin"
                value={origin}
                onChange={(e) => {
                  setOrigin(e.target.value as RegionOption);
                  setEstimate(null);
                }}
                className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#161616] px-3 text-sm text-[#F5F5F0] outline-none transition-colors focus:border-[#D4AF37]"
              >
                {ORIGIN_REGIONS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            {/* Destination */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="est-destination"
                className="font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
              >
                {estT.destinationLabel}
              </label>
              <select
                id="est-destination"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value as RegionOption);
                  setEstimate(null);
                }}
                className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#161616] px-3 text-sm text-[#F5F5F0] outline-none transition-colors focus:border-[#D4AF37]"
              >
                {DESTINATION_REGIONS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 text-xs font-bold uppercase tracking-[0.12em] text-[#161616] transition-all hover:bg-[#E5C158] active:scale-[0.98]"
            >
              <Plane className="h-4 w-4" />
              <span>{estT.button}</span>
            </button>
          </form>

          {/* Animated Result Card */}
          <AnimatePresence mode="wait">
            {estimate && (
              <motion.div
                key={`${aircraft}-${origin}-${destination}`}
                initial={{ opacity: 0, y: 12, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                transition={{ duration: 0.32, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="mt-4 rounded-xl border border-[#D4AF37]/40 bg-[#161616] p-4 sm:p-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg border border-[#2E2E2E] bg-[#1F1F1F]/60 p-3">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                        <Fuel className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>{estT.legsLabel}</span>
                      </div>
                      <div className="mt-1 text-lg font-bold text-[#F5F5F0]">
                        {estimate.stops} {estT.stopsUnit}
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#2E2E2E] bg-[#1F1F1F]/60 p-3">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                        <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>{estT.daysLabel}</span>
                      </div>
                      <div className="mt-1 text-lg font-bold text-[#E5C158]">
                        {estimate.days} {estT.daysUnit}
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#2E2E2E] bg-[#1F1F1F]/60 p-3">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                        <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>{estT.distanceLabel}</span>
                      </div>
                      <div className="mt-1 text-lg font-bold text-[#F5F5F0]">
                        {estimate.distanceNm}
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#2E2E2E] bg-[#1F1F1F]/60 p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                        {estT.auxLabel}
                      </div>
                      <div className="mt-1 text-xs font-medium leading-snug text-[#F5F5F0]">
                        {estimate.auxConfig}
                      </div>
                    </div>
                  </div>

                  {/* Waypoints + Dispatch CTAs */}
                  <div className="mt-4 flex flex-col justify-between gap-4 border-t border-[#2E2E2E] pt-4 lg:flex-row lg:items-center">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#A3A3A3]">
                      {estimate.waypoints.map((wp, idx) => (
                        <React.Fragment key={wp}>
                          <span className="rounded border border-[#2E2E2E] bg-[#1F1F1F] px-2 py-0.5 font-mono text-[11px] text-[#F5F5F0]">
                            {wp}
                          </span>
                          {idx < estimate.waypoints.length - 1 && (
                            <ChevronRight className="h-3.5 w-3.5 text-[#D4AF37]" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onSendEstimateToDispatch({
                            aircraft,
                            origin,
                            destination,
                            estimate,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#161616] transition-colors hover:bg-[#E5C158]"
                      >
                        <span>{estT.sendToDispatch}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      <a
                        href={buildWhatsappUrl(estimate)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2E2E] bg-[#1F1F1F] px-3.5 py-2 text-xs font-semibold text-[#F5F5F0] transition-colors hover:border-[#D4AF37]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>{estT.sendWhatsapp}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  );
}
