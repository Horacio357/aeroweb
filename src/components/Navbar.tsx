"use client";

import React, { useState } from "react";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Lang, translations } from "@/lib/i18n";

interface NavbarProps {
  lang: Lang;
  onToggleLang: (lang: Lang) => void;
  onQuoteClick: () => void;
}

export function Navbar({ lang, onToggleLang, onQuoteClick }: NavbarProps) {
  const t = translations[lang].nav;
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setCompact(latest > 48);
  });

  const navLinks = [
    { href: "#process", label: t.process },
    { href: "#routes", label: t.routes },
    { href: "#capabilities", label: t.capabilities },
    { href: "#fleet", label: t.fleet },
    { href: "#events", label: t.events },
  ];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        compact
          ? "border-b border-[#2E2E2E] bg-[#161616]/88 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          : "border-b border-[#2E2E2E]/40 bg-[#161616]/55 py-4 sm:py-5 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="#"
          className="group flex min-w-0 items-center gap-3 focus:outline-none"
          aria-label="The Ferry Company Home"
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#1F1F1F] transition-colors group-hover:border-[#E5C158]">
            <svg
              viewBox="0 0 32 32"
              className="h-5 w-5 text-[#D4AF37] transition-transform duration-300 group-hover:scale-105"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 18.5L14.5 14L17 4L19.5 14L28 11.5L26.5 15.5L19 18L17.5 26.5L14.5 26.5L15 18.5L6.5 21L4 18.5Z"
                fill="currentColor"
              />
              <circle cx="16" cy="16" r="14" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-extrabold tracking-[0.22em] text-[#F5F5F0] sm:text-sm">
              THE FERRY COMPANY
            </div>
            <div className="hidden truncate font-mono text-[10px] tracking-[0.18em] text-[#D4AF37] sm:block">
              THEFERRYCOMPANY.COM
            </div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main Navigation">
          {navLinks.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => handleNavClick(link.href)}
              className="cursor-pointer text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3A3] transition-colors hover:text-[#F5F5F0]"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Actions: EN/ES + CTA + Mobile Trigger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <div
            className="flex items-center rounded-full border border-[#2E2E2E] bg-[#1F1F1F] p-0.5"
            role="group"
            aria-label="Language selector"
          >
            {(["en", "es"] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleLang(code)}
                  className={`relative cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    active ? "text-[#161616]" : "text-[#A3A3A3] hover:text-[#F5F5F0]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#D4AF37]"
                    />
                  )}
                  <span className="relative z-10">{code}</span>
                </button>
              );
            })}
          </div>

          {/* Get Quote Button */}
          <button
            type="button"
            onClick={onQuoteClick}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[#D4AF37] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#161616] shadow-[0_0_24px_rgba(212,175,55,0.22)] transition-all hover:bg-[#E5C158] active:scale-[0.98] sm:inline-flex"
          >
            <span>{t.getQuote}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2E2E2E] bg-[#1F1F1F] text-[#F5F5F0] transition-colors hover:border-[#D4AF37]/60 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-[#2E2E2E] bg-[#161616]/98 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => handleNavClick(link.href)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium tracking-wide text-[#F5F5F0] transition-colors hover:bg-[#1F1F1F] hover:text-[#D4AF37]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#A3A3A3]" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onQuoteClick();
                }}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#161616]"
              >
                <span>{t.getQuote}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
