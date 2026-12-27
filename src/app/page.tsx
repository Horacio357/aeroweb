"use client";

import React, { useState } from "react";
import { ScrollDepthBackdrop } from "@/components/ScrollDepthBackdrop";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { StatsStrip } from "@/components/StatsStrip";
import { ProcessScrollytelling } from "@/components/ProcessScrollytelling";
import { GlobalRouteMap } from "@/components/GlobalRouteMap";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { FleetAndLiverySection } from "@/components/FleetAndLiverySection";
import { EventsSection } from "@/components/EventsSection";
import {
  QuoteDispatchFooter,
  QuotePrefill,
} from "@/components/QuoteDispatchFooter";
import { AiDispatchChat } from "@/components/AiDispatchChat";
import { Lang } from "@/lib/i18n";

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill | null>(null);

  const scrollToQuote = () => {
    const el = document.getElementById("quote-dispatch");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen bg-[#121212] text-[#F5F5F0]">
      <ScrollDepthBackdrop />

      <div className="relative z-10">
        <Navbar
          lang={lang}
          onToggleLang={setLang}
          onQuoteClick={scrollToQuote}
        />

        <main>
        <HeroSection
          lang={lang}
          onRequestQuote={scrollToQuote}
          onSendEstimateToDispatch={({ aircraft, origin, destination, estimate }) => {
            setQuotePrefill({
              model: aircraft,
              origin,
              destination,
              requiresAux: true,
              needsCustoms: origin !== destination,
              notes: `Quick Route Estimate: ${estimate.corridor} (${estimate.stops} stops, ~${estimate.days} days, ${estimate.distanceNm}). Waypoints: ${estimate.waypoints.join(" -> ")}`,
              sourceLabel: "estimator",
              timestamp: Date.now(),
            });
            scrollToQuote();
          }}
        />

        <StatsStrip lang={lang} />

        <ProcessScrollytelling lang={lang} />

        <GlobalRouteMap lang={lang} />

        <CapabilitiesSection
          lang={lang}
          onSelectCapability={(capTitle) => {
            setQuotePrefill({
              notes: `Inquiry regarding: ${capTitle}`,
              needsPreBuy: capTitle.toLowerCase().includes("pre-buy"),
              needsCustoms: capTitle.toLowerCase().includes("customs"),
              sourceLabel: "capability",
              timestamp: Date.now(),
            });
            scrollToQuote();
          }}
        />

        <FleetAndLiverySection
          lang={lang}
          onQuoteModel={(modelName) => {
            setQuotePrefill({
              model: modelName,
              requiresAux: true,
              sourceLabel: "fleet",
              timestamp: Date.now(),
            });
            scrollToQuote();
          }}
        />

        <EventsSection
          lang={lang}
          onScheduleMeeting={(eventName) => {
            setQuotePrefill({
              notes: `Requesting an On-Site Meeting during ${eventName}.`,
              sourceLabel: "event",
              timestamp: Date.now(),
            });
            scrollToQuote();
          }}
        />
      </main>

      <QuoteDispatchFooter lang={lang} prefill={quotePrefill} />

      <AiDispatchChat lang={lang} />
      </div>
    </div>
  );
}
