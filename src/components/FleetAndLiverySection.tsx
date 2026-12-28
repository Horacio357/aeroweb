"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Fuel,
  Gauge,
  MapPin,
  Palette,
  Paintbrush,
  Check,
  SlidersHorizontal,
  Cylinder,
  Layers,
  SunMedium,
} from "lucide-react";
import { Lang, translations } from "@/lib/i18n";
import {
  FLEET_CATALOG,
  FleetCategory,
  LIVERY_SCHEMES,
  LiveryScheme,
  VISUALIZER_MODELS,
  VisualizerModel,
} from "@/data/ferryData";
import { Aircraft3DViewer } from "@/components/Aircraft3DViewer";

export function FleetAndLiverySection({
  lang,
  onQuoteModel,
}: {
  lang: Lang;
  onQuoteModel: (modelName: string) => void;
}) {
  const t = translations[lang].fleet;
  const [activeFilter, setActiveFilter] = useState<FleetCategory>("all");

  // Livery Visualizer state
  const [selectedModelId, setSelectedModelId] = useState<VisualizerModel["id"]>("exec-jet");
  const [selectedSchemeId, setSelectedSchemeId] = useState<LiveryScheme["id"]>("stealth-gold");
  const [showPaint, setShowPaint] = useState<boolean>(false);
  const [showAuxTank, setShowAuxTank] = useState<boolean>(true);
  const [customReg, setCustomReg] = useState<string>("");
  const [latheSurfaces, setLatheSurfaces] = useState<boolean>(true);
  const [pbrMaterials, setPbrMaterials] = useState<boolean>(true);
  const [hdriLighting, setHdriLighting] = useState<boolean>(true);

  const filteredFleet =
    activeFilter === "all"
      ? FLEET_CATALOG
      : FLEET_CATALOG.filter((item) => item.category === activeFilter);

  const activeModel =
    VISUALIZER_MODELS.find((m) => m.id === selectedModelId) ?? VISUALIZER_MODELS[0];
  const activeScheme =
    LIVERY_SCHEMES.find((s) => s.id === selectedSchemeId) ?? LIVERY_SCHEMES[2];

  const configuredRange =
    activeModel.baseRangeNm + (showAuxTank ? activeModel.auxBonusNm : 0);

  const filterKeys: FleetCategory[] = ["all", "air-tractor", "turboprops", "piston"];

  return (
    <section
      id="fleet"
      className="relative border-t border-white/[0.08] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              {t.eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#F5F5F0] sm:text-4xl">
              {t.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D4D4CE] sm:text-base">
              {t.subtitle}
            </p>
          </div>

          {/* Animated Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#161616]/85 p-1.5 backdrop-blur-md"
            role="tablist"
            aria-label="Fleet Category Filters"
          >
            {filterKeys.map((key) => {
              const active = activeFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(key)}
                  className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    active ? "text-[#161616]" : "text-[#A3A3A3] hover:text-[#F5F5F0]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="fleet-filter-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#D4AF37]"
                    />
                  )}
                  <span className="relative z-10">{t.filters[key]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fleet Grid (Zero duplicates) */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredFleet.map((item) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
                className="depth-card group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] transition-colors hover:border-[#D4AF37]/65"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-[#161616]">
                    <img
                      src={item.image}
                      alt={item.model}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F] via-transparent to-black/35" />
                    <div className="absolute top-3 left-3 rounded-md border border-[#2E2E2E] bg-[#161616]/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E5C158] backdrop-blur-sm">
                      {item.category.replace("-", " ")}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]">
                      {item.manufacturer}
                    </div>
                    <h3 className="mt-1 text-xl font-bold text-[#F5F5F0]">
                      {item.model}
                    </h3>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-lg border border-[#2E2E2E] bg-[#161616]/90 p-2.5">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#A3A3A3]">
                          <Fuel className="h-3 w-3 text-[#D4AF37]" />
                          <span>{t.rangeLabel}</span>
                        </div>
                        <div className="mt-1 text-xs font-bold text-[#E5C158]">
                          {item.ferryRange}
                        </div>
                      </div>

                      <div className="rounded-lg border border-[#2E2E2E] bg-[#161616]/90 p-2.5">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#A3A3A3]">
                          <Gauge className="h-3 w-3 text-[#D4AF37]" />
                          <span>{t.cruiseLabel}</span>
                        </div>
                        <div className="mt-1 text-xs font-bold text-[#F5F5F0]">
                          {item.cruiseSpeed}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-xs">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#D4AF37]">
                          {t.auxLabel}:{" "}
                        </span>
                        <span className="text-[#C7C7C1]">{item.auxTanks[lang]}</span>
                      </div>
                      <div className="flex items-start gap-1.5 text-[#A3A3A3]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                        <span>{item.typicalRoutes[lang]}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#2E2E2E] px-6 py-4">
                  <button
                    type="button"
                    onClick={() => onQuoteModel(item.model)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2E2E2E] bg-[#161616]/90 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F5F0] transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#161616]"
                  >
                    <span>{t.quoteModelBtn}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Interactive 3D Livery & Color Visualizer Mini-App */}
        <div className="depth-panel mt-16 overflow-hidden rounded-2xl border border-white/10 p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                <Palette className="h-4 w-4" />
                <span>{t.visualizer.badge} • 3D STUDIO</span>
              </div>
              <h3 className="mt-2 text-2xl font-extrabold text-[#F5F5F0] sm:text-3xl">
                {t.visualizer.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm text-[#A3A3A3]">
                {t.visualizer.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-[#161616]/85 px-3.5 py-2">
                <label
                  htmlFor="tail-reg-input"
                  className="block font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]"
                >
                  {t.visualizer.tailCode}
                </label>
                <input
                  id="tail-reg-input"
                  type="text"
                  maxLength={9}
                  value={customReg}
                  onChange={(e) => setCustomReg(e.target.value.toUpperCase())}
                  placeholder={activeModel.tailReg}
                  className="mt-0.5 w-24 bg-transparent font-mono text-sm font-bold uppercase text-[#F5F5F0] placeholder-[#737373] outline-none focus:text-[#E5C158]"
                />
              </div>
              <div className="rounded-xl border border-[#D4AF37]/40 bg-[#161616]/85 px-4 py-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                  {t.visualizer.missionRange}
                </div>
                <div className="font-mono text-sm font-bold text-[#E5C158]">
                  {configuredRange.toLocaleString()} NM
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* 3D WebGL Studio Hangar Bay */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#17191E] via-[#111216] to-[#0A0B0D] p-4 sm:p-5 lg:col-span-7">
              <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#A3A3A3]">
                <span>{activeModel.code}</span>
                <span className="text-[#D4AF37]">
                  {showPaint ? activeScheme.name[lang] : t.visualizer.unpaintedLabel}
                </span>
              </div>

              <Aircraft3DViewer
                model={activeModel}
                scheme={activeScheme}
                showPaint={showPaint}
                showAuxTank={showAuxTank}
                tailReg={customReg}
                latheSurfaces={latheSurfaces}
                pbrMaterials={pbrMaterials}
                hdriLighting={hdriLighting}
              />

              {/* Toggle Paint Livery & Aux Tank Pod */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPaint((prev) => !prev)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-all ${
                      showPaint
                        ? "border-[#D4AF37] bg-[#D4AF37] text-[#161616] shadow-[0_0_20px_rgba(212,175,55,0.25)]"
                        : "border-[#D4AF37]/60 bg-[#D4AF37]/12 text-[#E5C158] hover:bg-[#D4AF37]/22"
                    }`}
                  >
                    <Paintbrush className="h-3.5 w-3.5" />
                    <span>{t.visualizer.paintToggle}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAuxTank((prev) => !prev)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                      showAuxTank
                        ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#E5C158]"
                        : "border-white/10 bg-[#1F1F1F] text-[#A3A3A3]"
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>{t.visualizer.auxToggle}</span>
                  </button>
                </div>

                <span className="font-mono text-[11px] text-[#A3A3A3]">
                  {showPaint ? activeScheme.subtitle[lang] : t.visualizer.unpaintedLabel}
                </span>
              </div>

              {/* 3D Engineering Enhancements Bar (Applies to Selected Model) */}
              <div className="mt-3 rounded-xl border border-white/10 bg-[#14161B]/80 p-3">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#A3A3A3]">
                  <span>{t.visualizer.enhancementsLabel}</span>
                  <span className="text-[#D4AF37]">{activeModel.name}</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setLatheSurfaces((prev) => !prev)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
                      latheSurfaces
                        ? "border-[#D4AF37]/80 bg-[#D4AF37]/15 text-[#E5C158]"
                        : "border-white/10 bg-[#1B1D23] text-[#A3A3A3] hover:text-[#F5F5F0]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Cylinder className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t.visualizer.enhancements.lathe}</span>
                    </span>
                    <span className="font-mono text-[9px] uppercase">
                      {latheSurfaces ? "64-SEG" : "10-SEG"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPbrMaterials((prev) => !prev)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
                      pbrMaterials
                        ? "border-[#D4AF37]/80 bg-[#D4AF37]/15 text-[#E5C158]"
                        : "border-white/10 bg-[#1B1D23] text-[#A3A3A3] hover:text-[#F5F5F0]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t.visualizer.enhancements.pbr}</span>
                    </span>
                    <span className="font-mono text-[9px] uppercase">
                      {pbrMaterials ? "ON" : "FLAT"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHdriLighting((prev) => !prev)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
                      hdriLighting
                        ? "border-[#D4AF37]/80 bg-[#D4AF37]/15 text-[#E5C158]"
                        : "border-white/10 bg-[#1B1D23] text-[#A3A3A3] hover:text-[#F5F5F0]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <SunMedium className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t.visualizer.enhancements.hdri}</span>
                    </span>
                    <span className="font-mono text-[9px] uppercase">
                      {hdriLighting ? "ON" : "OFF"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Swatches & Model Controls */}
            <div className="space-y-6 lg:col-span-5">
              <div>
                <div className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#A3A3A3]">
                  {t.visualizer.modelLabel}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {VISUALIZER_MODELS.map((m) => {
                    const selected = m.id === selectedModelId;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedModelId(m.id)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                          selected
                            ? "border-[#D4AF37] bg-[#161616] text-[#F5F5F0]"
                            : "border-white/10 bg-[#161616]/55 text-[#A3A3A3] hover:border-[#D4AF37]/40 hover:text-[#F5F5F0]"
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold">{m.name}</div>
                          <div className="font-mono text-[10px] text-[#A3A3A3]">
                            {m.code}
                          </div>
                        </div>
                        {selected && <Check className="h-4 w-4 text-[#D4AF37]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#A3A3A3]">
                  {t.visualizer.schemeLabel}
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {LIVERY_SCHEMES.map((scheme) => {
                    const active = showPaint && scheme.id === selectedSchemeId;
                    return (
                      <button
                        key={scheme.id}
                        type="button"
                        onClick={() => {
                          setSelectedSchemeId(scheme.id);
                          setShowPaint(true);
                        }}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                          active
                            ? "border-[#D4AF37] bg-[#161616] shadow-[0_0_20px_rgba(212,175,55,0.12)]"
                            : "border-white/10 bg-[#161616]/60 hover:border-[#D4AF37]/40"
                        }`}
                      >
                        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-white/20">
                          <span
                            className="absolute inset-0"
                            style={{ backgroundColor: scheme.swatchPrimary }}
                          />
                          <span
                            className="absolute right-0 bottom-0 h-4 w-8 -rotate-12"
                            style={{ backgroundColor: scheme.swatchSecondary }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[#F5F5F0]">
                            {scheme.name[lang]}
                          </div>
                          <div className="truncate text-[10px] text-[#A3A3A3]">
                            {scheme.subtitle[lang]}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
