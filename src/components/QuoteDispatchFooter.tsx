"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { Lang, translations } from "@/lib/i18n";

export interface QuotePrefill {
  model?: string;
  origin?: string;
  destination?: string;
  notes?: string;
  requiresAux?: boolean;
  needsPreBuy?: boolean;
  needsCustoms?: boolean;
  sourceLabel?: "estimator" | "event" | "fleet" | "capability";
  timestamp: number;
}

export function QuoteDispatchFooter({
  lang,
  prefill,
}: {
  lang: Lang;
  prefill: QuotePrefill | null;
}) {
  const t = translations[lang].quote;
  const cT = translations[lang].contacts;
  const fT = translations[lang].footer;

  const [model, setModel] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [notes, setNotes] = useState("");

  const [needsPreBuy, setNeedsPreBuy] = useState(false);
  const [requiresAux, setRequiresAux] = useState(false);
  const [needsCustoms, setNeedsCustoms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [bannerType, setBannerType] = useState<QuotePrefill["sourceLabel"] | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.model !== undefined) setModel(prefill.model);
    if (prefill.origin !== undefined) setOrigin(prefill.origin);
    if (prefill.destination !== undefined) setDestination(prefill.destination);
    if (prefill.notes !== undefined) setNotes(prefill.notes);
    if (prefill.requiresAux !== undefined) setRequiresAux(prefill.requiresAux);
    if (prefill.needsPreBuy !== undefined) setNeedsPreBuy(prefill.needsPreBuy);
    if (prefill.needsCustoms !== undefined) setNeedsCustoms(prefill.needsCustoms);
    if (prefill.sourceLabel) setBannerType(prefill.sourceLabel);
    setSubmitted(false);
    setSubmitError(null);
  }, [prefill]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const params = new URLSearchParams();
    params.append("form-name", "ferry-quote");
    params.append("bot-field", "");
    params.append("model", model);
    params.append("origin", origin);
    params.append("destination", destination);
    params.append("date", date);
    params.append("name", name);
    params.append("email", email);
    params.append("whatsapp", whatsapp);
    params.append("needsPreBuy", needsPreBuy ? "Yes" : "No");
    params.append("requiresAux", requiresAux ? "Yes" : "No");
    params.append("needsCustoms", needsCustoms ? "Yes" : "No");
    params.append("notes", notes);

    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
      });
      const isLocalPreview =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1");

      if (res.ok || isLocalPreview) {
        setSubmitted(true);
      } else {
        setSubmitError(
          lang === "es"
            ? "No se pudo registrar en el servidor. Puedes enviarlo directo por WhatsApp."
            : "Dispatch server returned an error. Please use WhatsApp Dispatch below."
        );
      }
    } catch {
      setSubmitError(
        lang === "es"
          ? "Error de conexión. Intenta nuevamente o envía por WhatsApp."
          : "Network error. Please retry or send directly via WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsappHref = () => {
    const flags = [
      needsPreBuy ? "Needs Pre-Buy Inspection" : null,
      requiresAux ? "Requires Aux Tanks" : null,
      needsCustoms ? "Needs Customs Support" : null,
    ]
      .filter(Boolean)
      .join(", ");

    const msg = [
      "THE FERRY COMPANY — DISPATCH REQUEST",
      model ? `Aircraft: ${model}` : null,
      origin ? `Origin: ${origin}` : null,
      destination ? `Destination: ${destination}` : null,
      date ? `Target Date: ${date}` : null,
      name ? `Contact: ${name}` : null,
      flags ? `Support: ${flags}` : null,
      notes ? `Notes: ${notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/13055423512?text=${encodeURIComponent(msg)}`;
  };

  return (
    <footer
      id="quote-dispatch"
      className="relative border-t border-white/[0.08] bg-[#101010]/68 backdrop-blur-md pt-20 pb-12 sm:pt-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Multi-Field Technical Quote Form */}
          <div className="lg:col-span-7">
            <div className="depth-panel rounded-2xl border border-white/[0.08] p-6 sm:p-8">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                {t.eyebrow}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#F5F5F0] sm:text-3xl">
                {t.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">
                {t.subtitle}
              </p>

              {bannerType && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-2 text-xs font-medium text-[#E5C158]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {bannerType === "event" ? t.eventBanner : t.prefilledBanner}
                  </span>
                </div>
              )}

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 rounded-xl border border-[#D4AF37]/50 bg-[#161616] p-6 text-center sm:p-8"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#D4AF37]/20 text-[#E5C158]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-[#F5F5F0]">
                    {t.successTitle}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#A3A3A3]">
                    {t.successDesc}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildWhatsappHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#161616] hover:bg-[#E5C158]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t.whatsappDirect}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="cursor-pointer rounded-lg border border-[#2E2E2E] bg-[#1F1F1F] px-4 py-2.5 text-xs font-semibold text-[#F5F5F0] hover:border-[#D4AF37]"
                    >
                      {t.resetBtn}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form
                  name="ferry-quote"
                  method="POST"
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-4"
                >
                  <input type="hidden" name="form-name" value="ferry-quote" />
                  <p hidden>
                    <label>
                      Do not fill: <input name="bot-field" readOnly value="" />
                    </label>
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="q-model"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                      >
                        {t.fields.model}
                      </label>
                      <input
                        id="q-model"
                        name="model"
                        type="text"
                        required
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        placeholder={t.placeholders.model}
                        className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#141414] px-3.5 text-sm text-[#F5F5F0] placeholder-[#525252] outline-none transition-colors focus:border-[#D4AF37]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="q-origin"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                      >
                        {t.fields.origin}
                      </label>
                      <input
                        id="q-origin"
                        name="origin"
                        type="text"
                        required
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        placeholder={t.placeholders.origin}
                        className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#141414] px-3.5 text-sm text-[#F5F5F0] placeholder-[#525252] outline-none transition-colors focus:border-[#D4AF37]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="q-dest"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                      >
                        {t.fields.destination}
                      </label>
                      <input
                        id="q-dest"
                        name="destination"
                        type="text"
                        required
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder={t.placeholders.destination}
                        className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#141414] px-3.5 text-sm text-[#F5F5F0] placeholder-[#525252] outline-none transition-colors focus:border-[#D4AF37]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="q-date"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                      >
                        {t.fields.date}
                      </label>
                      <input
                        id="q-date"
                        name="date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#141414] px-3.5 text-sm text-[#F5F5F0] outline-none transition-colors [color-scheme:dark] focus:border-[#D4AF37]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="q-name"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                      >
                        {t.fields.name}
                      </label>
                      <input
                        id="q-name"
                        name="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.placeholders.name}
                        className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#141414] px-3.5 text-sm text-[#F5F5F0] placeholder-[#525252] outline-none transition-colors focus:border-[#D4AF37]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="q-email"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                      >
                        {t.fields.email}
                      </label>
                      <input
                        id="q-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.placeholders.email}
                        className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#141414] px-3.5 text-sm text-[#F5F5F0] placeholder-[#525252] outline-none transition-colors focus:border-[#D4AF37]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="q-whatsapp"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                      >
                        {t.fields.whatsapp}
                      </label>
                      <input
                        id="q-whatsapp"
                        name="whatsapp"
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder={t.placeholders.whatsapp}
                        className="h-11 w-full rounded-lg border border-[#2E2E2E] bg-[#141414] px-3.5 text-sm text-[#F5F5F0] placeholder-[#525252] outline-none transition-colors focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>

                  {/* Operational Support Checkboxes */}
                  <div className="pt-2">
                    <div className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]">
                      {t.checksLabel}
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {[
                        {
                          id: "chk-prebuy",
                          label: t.checks.preBuy,
                          checked: needsPreBuy,
                          onChange: setNeedsPreBuy,
                        },
                        {
                          id: "chk-aux",
                          label: t.checks.auxTanks,
                          checked: requiresAux,
                          onChange: setRequiresAux,
                        },
                        {
                          id: "chk-customs",
                          label: t.checks.customs,
                          checked: needsCustoms,
                          onChange: setNeedsCustoms,
                        },
                      ].map((chk) => (
                        <label
                          key={chk.id}
                          htmlFor={chk.id}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                            chk.checked
                              ? "border-[#D4AF37]/70 bg-[#D4AF37]/10 text-[#F5F5F0]"
                              : "border-[#2E2E2E] bg-[#141414] text-[#A3A3A3] hover:border-[#3E3E3E]"
                          }`}
                        >
                          <input
                            id={chk.id}
                            type="checkbox"
                            checked={chk.checked}
                            onChange={(e) => chk.onChange(e.target.checked)}
                            className="h-4 w-4 accent-[#D4AF37]"
                          />
                          <span>{chk.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="q-notes"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                    >
                      {t.fields.notes}
                    </label>
                    <textarea
                      id="q-notes"
                      name="notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.placeholders.notes}
                      className="w-full rounded-lg border border-[#2E2E2E] bg-[#141414] p-3 text-sm text-[#F5F5F0] placeholder-[#525252] outline-none transition-colors focus:border-[#D4AF37]"
                    />
                  </div>

                  {submitError && (
                    <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#161616] shadow-[0_8px_28px_rgba(212,175,55,0.22)] transition-all hover:bg-[#E5C158] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      <span>{submitting ? "..." : t.submit}</span>
                    </button>

                    <a
                      href={buildWhatsappHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2E2E2E] bg-[#141414] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#F5F5F0] transition-colors hover:border-[#D4AF37] hover:text-[#E5C158]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
                      <span>{t.whatsappDirect}</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Separate Direct Contact Cards */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Florida USA HQ */}
            <div className="depth-card rounded-2xl border border-white/[0.08] p-6 transition-colors hover:border-[#D4AF37]/60">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  USA HEADQUARTERS
                </span>
                <span className="rounded border border-[#2E2E2E] bg-[#161616] px-2 py-0.5 font-mono text-[10px] text-[#E5C158]">
                  KOPF • FL
                </span>
              </div>
              <h3 className="mt-3 text-xl font-bold text-[#F5F5F0]">
                {cT.usaTitle}
              </h3>
              <p className="mt-1 text-xs text-[#A3A3A3]">{cT.usaRole}</p>
              <p className="mt-0.5 text-xs text-[#737373]">{cT.usaLocation}</p>
              <a
                href="tel:+13055423512"
                className="mt-4 inline-flex items-center gap-2.5 text-lg font-extrabold tracking-wide text-[#E5C158] transition-colors hover:text-[#F5F5F0]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>+1 305 542-3512</span>
              </a>
            </div>

            {/* Argentina / South America */}
            <div className="depth-card rounded-2xl border border-white/[0.08] p-6 transition-colors hover:border-[#D4AF37]/60">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  LATAM DISPATCH
                </span>
                <span className="rounded border border-[#2E2E2E] bg-[#161616] px-2 py-0.5 font-mono text-[10px] text-[#E5C158]">
                  SAAR • AR
                </span>
              </div>
              <h3 className="mt-3 text-xl font-bold text-[#F5F5F0]">
                {cT.argTitle}
              </h3>
              <p className="mt-1 text-xs text-[#A3A3A3]">{cT.argRole}</p>
              <p className="mt-0.5 text-xs text-[#737373]">{cT.argLocation}</p>
              <a
                href="tel:+5493416417232"
                className="mt-4 inline-flex items-center gap-2.5 text-lg font-extrabold tracking-wide text-[#E5C158] transition-colors hover:text-[#F5F5F0]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>+54 9 341 641-7232</span>
              </a>
            </div>

            {/* Direct Operations Email */}
            <div className="depth-card rounded-2xl border border-white/[0.08] p-6 transition-colors hover:border-[#D4AF37]/60">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                FLIGHT OPS DESK
              </div>
              <h3 className="mt-3 text-xl font-bold text-[#F5F5F0]">
                {cT.emailTitle}
              </h3>
              <p className="mt-1 text-xs text-[#A3A3A3]">{cT.emailRole}</p>
              <a
                href="mailto:ops@theferrycompany.com"
                className="mt-4 flex items-start gap-2.5 text-base font-bold text-[#E5C158] transition-colors hover:text-[#F5F5F0] sm:text-lg"
              >
                <Mail className="mt-1 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span className="min-w-0 break-all sm:break-words">
                  ops@theferrycompany.com
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#2E2E2E] pt-8 text-xs text-[#737373] sm:flex-row sm:items-center">
          <div className="max-w-xl text-[#A3A3A3]">{fT.tagline}</div>
          <div className="font-mono text-[11px]">
            © {new Date().getFullYear()} The Ferry Company. {fT.rights}
          </div>
        </div>
      </div>
    </footer>
  );
}
