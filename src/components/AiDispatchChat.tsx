"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { Lang, translations } from "@/lib/i18n";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
}

function getDispatchReply(input: string, lang: Lang): string {
  const q = input.toLowerCase();

  if (q.includes("whatsapp") || q.includes("talk") || q.includes("hablar") || q.includes("human")) {
    return lang === "es"
      ? "Nuestro equipo de Guardia Operativa está activo ahora mismo por WhatsApp (+1 305 542-3512 / +54 9 341 641-7232). Usa el botón dorado inferior para abrir el chat directo con un Capitán."
      : "Our 24/7 Dispatch Desk is live on WhatsApp (+1 305 542-3512 / +54 9 341 641-7232). Tap the gold button below to connect directly with a Lead Ferry Captain.";
  }

  if (q.includes("802") || q.includes("502") || q.includes("tractor") || q.includes("argentina") || q.includes("ruta") || q.includes("route")) {
    return lang === "es"
      ? "Para un Air Tractor AT-802 / AT-502 desde EE. UU. (Olney TX o Florida) hacia Argentina, el tránsito toma típicamente 5 a 7 días con ~7 escalas técnicas (Providenciales, Antigua, Georgetown, Manaus, Asunción). Instalamos sistema ferry en tolva y gestionamos Special Flight Permits y eAPIS."
      : "An Air Tractor AT-802 / AT-502 ferry from the USA (Texas/Florida) to Argentina typically takes 5–7 flight days with ~7 technical fuel stops (Providenciales, Antigua, Georgetown, Manaus, Asuncion). We coordinate hopper ferry kits, Special Flight Permits, and SATCOM tracking.";
  }

  if (q.includes("pre-buy") || q.includes("prebuy") || q.includes("inspec")) {
    return lang === "es"
      ? "Nuestra Pre-Buy Inspection incluye auditoría completa de libros y ADs, boroscopía y tendencias de turbina PT6A (o compresión en pistón), chequeo estructural, vuelo de prueba y reporte técnico antes del cierre de compra."
      : "Our Pre-Buy Inspection covers complete logbook & AD verification, PT6A borescope/trend review (or piston compression), structural & avionics inspection, and an acceptance test flight prior to closing.";
  }

  if (q.includes("tank") || q.includes("tanque") || q.includes("permit") || q.includes("permiso") || q.includes("aux")) {
    return lang === "es"
      ? "Gestionamos tanques auxiliares certificados (hopper kits STC / Turtle-Pac), permisos especiales de vuelo FAA/ANAC/EASA, autorizaciones diplomáticas de sobrevuelo, HF/Iridium SATCOM y soporte aduanero completo."
      : "We handle certified auxiliary ferry tanks (STC hopper kits / Turtle-Pac), FAA/ANAC/EASA Special Flight Permits, diplomatic overflight clearances, HF/Iridium SATCOM, and full import customs support.";
  }

  return lang === "es"
    ? "Podemos cotizar tu traslado internacional, pre-buy o permisos en pocas horas. Indícanos modelo de aeronave, origen y destino, o conéctate directo con WhatsApp Dispatch."
    : "We can prepare a complete ferry, pre-buy, or permit plan within hours. Share your aircraft model, origin, and destination, or connect directly with WhatsApp Dispatch below.";
}

export function AiDispatchChat({ lang }: { lang: Lang }) {
  const t = translations[lang].chat;
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "init", sender: "bot", text: t.greeting },
  ]);

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: getDispatchReply(trimmed, lang),
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="mb-3 flex w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-[#2E2E2E] bg-[#1A1A1A] shadow-[0_24px_64px_rgba(0,0,0,0.78)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#2E2E2E] bg-[#161616] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#1F1F1F] text-[#D4AF37]">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#F5F5F0]">
                    {t.title}
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#E5C158]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>{t.status}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Dispatch Chat"
                className="cursor-pointer rounded-lg p-1.5 text-[#A3A3A3] transition-colors hover:bg-[#1F1F1F] hover:text-[#F5F5F0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="max-h-72 space-y-3 overflow-y-auto p-4 text-xs">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${
                    m.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                      m.sender === "user"
                        ? "bg-[#D4AF37] font-medium text-[#161616]"
                        : "border border-[#2E2E2E] bg-[#1F1F1F] text-[#E5E5E0]"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 border-t border-[#2E2E2E] bg-[#161616]/70 px-3 py-2.5">
              {t.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendPrompt(chip)}
                  className="cursor-pointer rounded-md border border-[#2E2E2E] bg-[#1F1F1F] px-2.5 py-1 text-[11px] text-[#C7C7C1] transition-colors hover:border-[#D4AF37] hover:text-[#E5C158]"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input + Direct WhatsApp Handoff */}
            <div className="border-t border-[#2E2E2E] bg-[#161616] p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPrompt(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t.placeholder}
                  className="h-9 flex-1 rounded-lg border border-[#2E2E2E] bg-[#1F1F1F] px-3 text-xs text-[#F5F5F0] placeholder-[#737373] outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#D4AF37] text-[#161616] transition-colors hover:bg-[#E5C158]"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

              <a
                href="https://wa.me/13055423512?text=Hello%20The%20Ferry%20Company%20Dispatch%2C%20I%20would%20like%20assistance%20with%20an%20aircraft%20ferry%20quote."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/12 py-2 text-[11px] font-bold uppercase tracking-wider text-[#E5C158] transition-colors hover:bg-[#D4AF37] hover:text-[#161616]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{t.whatsappBtn}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.title}
        className="ml-auto flex h-13 items-center gap-2.5 rounded-full border border-[#D4AF37]/60 bg-[#1F1F1F]/95 px-4 text-xs font-bold text-[#F5F5F0] shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all hover:border-[#E5C158] hover:bg-[#262626] active:scale-95 cursor-pointer"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D4AF37] opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#D4AF37]" />
        </span>
        <Bot className="h-4 w-4 text-[#D4AF37]" />
        <span className="hidden sm:inline">AI Dispatch 24/7</span>
      </button>
    </div>
  );
}
