"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Fuel, Plane, Radio, Globe } from "lucide-react";
import { Lang, translations } from "@/lib/i18n";
import { MAP_HUBS, MapHub } from "@/data/ferryData";
import {
  PROJECTED_HUBS,
  PROJECTED_ROUTES,
  PROJECTED_WAYPOINTS,
  WORLD_BORDERS_PATH,
  WORLD_GRATICULE_PATH,
  WORLD_LAND_PATH,
} from "@/data/worldMapGeo";

type MapScope = "global" | "americas" | "atlantic";

const SCOPE_VIEWBOX: Record<MapScope, string> = {
  global: "70 30 780 500",
  americas: "110 130 430 390",
  atlantic: "200 50 560 390",
};

const ROUTE_KEYS = ["caribbean", "argentina", "europe", "africa"] as const;

export function GlobalRouteMap({ lang }: { lang: Lang }) {
  const t = translations[lang].map;
  const [selectedHubId, setSelectedHubId] = useState<string>("argentina");
  const [mapScope, setMapScope] = useState<MapScope>("global");

  const activeHub: MapHub =
    MAP_HUBS.find((h) => h.id === selectedHubId) ?? MAP_HUBS[2];

  const scopeLabels: Record<MapScope, { en: string; es: string }> = {
    global: { en: "Global Theater", es: "Teatro Global" },
    americas: { en: "Americas & Caribbean", es: "Américas y Caribe" },
    atlantic: { en: "North & South Atlantic", es: "Atlántico Norte/Sur" },
  };

  return (
    <section
      id="routes"
      className="relative overflow-hidden py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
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

          <div className="flex flex-wrap items-center gap-2">
            {/* Map Region Zoom Switcher */}
            <div className="flex items-center rounded-xl border border-white/10 bg-[#161616]/80 p-1 backdrop-blur-md">
              {(["global", "americas", "atlantic"] as const).map((scope) => {
                const active = mapScope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setMapScope(scope)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                      active
                        ? "bg-[#D4AF37] text-[#161616]"
                        : "text-[#A3A3A3] hover:text-[#F5F5F0]"
                    }`}
                  >
                    {scopeLabels[scope][lang]}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-[#161616]/80 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#E5C158] backdrop-blur-md">
              <Radio className="h-3.5 w-3.5 animate-pulse text-[#D4AF37]" />
              <span>{t.tapHint}</span>
            </div>
          </div>
        </div>

        {/* Realistic Cartographic Map + Telemetry */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="depth-panel relative overflow-hidden rounded-2xl border border-white/10 p-3 sm:p-5 lg:col-span-8">
            <div className="relative w-full overflow-hidden rounded-xl border border-[#2E2E2E] bg-[#0B0D10]">
              {/* Top-left Radar Overlay Badge */}
              <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2 rounded-md border border-white/10 bg-[#141414]/80 px-2.5 py-1 font-mono text-[10px] text-[#E5C158] backdrop-blur-md">
                <Globe className="h-3 w-3 text-[#D4AF37]" />
                <span>NATURAL EARTH • GEODESIC GREAT-CIRCLE OPS</span>
              </div>

              <motion.svg
                animate={{ viewBox: SCOPE_VIEWBOX[mapScope] }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                viewBox={SCOPE_VIEWBOX.global}
                className="h-auto w-full select-none"
                role="img"
                aria-label="Realistic Global Aircraft Ferry Routes Map"
              >
                <defs>
                  <radialGradient id="ocean-vignette" cx="50%" cy="50%" r="70%">
                    <stop offset="0%" stopColor="#141920" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#090A0D" stopOpacity="1" />
                  </radialGradient>
                  <radialGradient id="hq-glow-real" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="land-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#26282E" />
                    <stop offset="100%" stopColor="#1A1B1F" />
                  </linearGradient>
                </defs>

                {/* Deep Oceanic Canvas */}
                <rect x="0" y="0" width="1000" height="560" fill="url(#ocean-vignette)" />

                {/* Real Spherical 10-degree Graticule */}
                <path
                  d={WORLD_GRATICULE_PATH}
                  fill="none"
                  stroke="#1E232B"
                  strokeWidth="0.6"
                  strokeDasharray="2 4"
                />

                {/* Real World Landmasses (Natural Earth 110m) */}
                <path
                  d={WORLD_LAND_PATH}
                  fill="url(#land-grad)"
                  stroke="#3E424B"
                  strokeWidth="0.7"
                  strokeLinejoin="round"
                />

                {/* Real Country Borders */}
                <path
                  d={WORLD_BORDERS_PATH}
                  fill="none"
                  stroke="#2E3139"
                  strokeWidth="0.45"
                  strokeLinejoin="round"
                />

                {/* Great-Circle Multi-Leg Geodesic Ferry Routes */}
                {ROUTE_KEYS.map((routeId) => {
                  const isActive = selectedHubId === routeId;
                  const routeD = PROJECTED_ROUTES[routeId];
                  const waypoints = PROJECTED_WAYPOINTS[routeId];
                  return (
                    <g
                      key={routeId}
                      className="cursor-pointer"
                      onMouseEnter={() => setSelectedHubId(routeId)}
                      onClick={() => setSelectedHubId(routeId)}
                    >
                      <path d={routeD} stroke="transparent" strokeWidth="18" fill="none" />

                      {isActive && (
                        <path
                          d={routeD}
                          stroke="#D4AF37"
                          strokeOpacity="0.26"
                          strokeWidth="5.5"
                          strokeLinecap="round"
                          fill="none"
                        />
                      )}

                      <motion.path
                        d={routeD}
                        fill="none"
                        stroke={isActive ? "#E5C158" : "#D4AF37"}
                        strokeOpacity={isActive ? 1 : 0.42}
                        strokeWidth={isActive ? 2.2 : 1.3}
                        strokeDasharray="5 5"
                        strokeLinecap="round"
                        animate={{ strokeDashoffset: [0, -20] }}
                        transition={{
                          repeat: Infinity,
                          duration: isActive ? 1.2 : 2.6,
                          ease: "linear",
                        }}
                      />

                      {/* Intermediate Fuel Stop Dots when Route is Active */}
                      {isActive &&
                        waypoints.slice(1, -1).map((wp, i) => (
                          <g key={`${routeId}-wp-${i}`}>
                            <circle
                              cx={wp.x}
                              cy={wp.y}
                              r="2.6"
                              fill="#161616"
                              stroke="#E5C158"
                              strokeWidth="1.2"
                            />
                          </g>
                        ))}
                    </g>
                  );
                })}

                {/* Hub Nodes at Exact Geographic Coordinates */}
                {MAP_HUBS.map((hub) => {
                  const pt = PROJECTED_HUBS[hub.id as keyof typeof PROJECTED_HUBS];
                  if (!pt) return null;
                  const isSelected = selectedHubId === hub.id;
                  return (
                    <g
                      key={hub.id}
                      className="cursor-pointer"
                      onMouseEnter={() => setSelectedHubId(hub.id)}
                      onClick={() => setSelectedHubId(hub.id)}
                    >
                      <circle cx={pt.x} cy={pt.y} r="20" fill="transparent" />
                      {(isSelected || hub.isHq) && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 22 : 15}
                          fill="url(#hq-glow-real)"
                        />
                      )}
                      {isSelected && (
                        <motion.circle
                          cx={pt.x}
                          cy={pt.y}
                          r="10"
                          stroke="#E5C158"
                          strokeWidth="1.2"
                          fill="none"
                          initial={{ scale: 0.75, opacity: 0.95 }}
                          animate={{ scale: 1.6, opacity: 0 }}
                          transition={{ repeat: Infinity, duration: 1.8 }}
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hub.isHq ? 5.5 : isSelected ? 5.2 : 4}
                        fill={isSelected || hub.isHq ? "#D4AF37" : "#161616"}
                        stroke="#E5C158"
                        strokeWidth="1.8"
                      />

                      {/* Crisp Label Tag */}
                      <g transform={`translate(${pt.x}, ${pt.y - 14})`}>
                        <rect
                          x="-38"
                          y="-12"
                          width="76"
                          height="14"
                          rx="3.5"
                          fill={isSelected ? "#D4AF37" : "#121418"}
                          fillOpacity={isSelected ? 0.96 : 0.88}
                          stroke={isSelected ? "#E5C158" : "#383B44"}
                          strokeWidth="0.7"
                        />
                        <text
                          x="0"
                          y="-2.5"
                          textAnchor="middle"
                          className={`font-mono text-[7.5px] font-bold ${
                            isSelected ? "fill-[#161616]" : "fill-[#F5F5F0]"
                          }`}
                        >
                          {hub.id === "florida"
                            ? "FLORIDA HQ"
                            : hub.id === "argentina"
                            ? "ARGENTINA"
                            : hub.id.toUpperCase()}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </motion.svg>
            </div>

            {/* Quick Hub Selector Chips */}
            <div className="mt-3 flex flex-wrap gap-2">
              {MAP_HUBS.map((hub) => {
                const active = hub.id === selectedHubId;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedHubId(hub.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium transition-all ${
                      active
                        ? "border-[#D4AF37] bg-[#D4AF37] text-[#161616]"
                        : "border-white/10 bg-[#161616]/80 text-[#A3A3A3] hover:border-[#D4AF37]/50 hover:text-[#F5F5F0]"
                    }`}
                  >
                    {hub.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Corridor Telemetry Card */}
          <div className="depth-panel flex flex-col justify-between rounded-2xl border border-white/10 p-6 lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeHub.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                      {activeHub.isHq ? t.hqBadge : t.hubLabel}
                    </span>
                    <span className="rounded border border-[#D4AF37]/40 bg-[#161616] px-2 py-0.5 font-mono text-[11px] text-[#E5C158]">
                      {activeHub.distance}
                    </span>
                  </div>

                  <h3 className="mt-3 text-2xl font-extrabold text-[#F5F5F0]">
                    {activeHub.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#A3A3A3]">
                    {activeHub.regionLabel[lang]}
                  </p>

                  <div className="mt-6 space-y-4">
                    <div className="rounded-xl border border-white/10 bg-[#161616]/85 p-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#A3A3A3]">
                        <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>{t.durationLabel}</span>
                      </div>
                      <div className="mt-1.5 text-base font-bold text-[#E5C158]">
                        {activeHub.duration[lang]}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#161616]/85 p-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#A3A3A3]">
                        <Fuel className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>{t.stopsLabel}</span>
                      </div>
                      <div className="mt-1.5 text-sm font-medium leading-relaxed text-[#F5F5F0]">
                        {activeHub.stops}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#161616]/85 p-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#A3A3A3]">
                        <Plane className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>{t.aircraftLabel}</span>
                      </div>
                      <div className="mt-1.5 text-sm font-medium leading-relaxed text-[#F5F5F0]">
                        {activeHub.aircraft}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4 font-mono text-[11px] text-[#A3A3A3]">
                  SATCOM TRACKING • FAA / GLOBAL OVERFLIGHT CLEARANCE
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
