import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowLeftRight,
  Cpu,
  ShieldCheck,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import type { Currency, Language } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";
import { convertCurrency, formatMoney } from "../utils/currency";

interface ShowcaseBentoSectionProps {
  balanceUsd: number;
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
  hasPinLock: boolean;
  onOpenPinSettings: () => void;
}

export function ShowcaseBentoSection({
  balanceUsd,
  displayCurrency,
  exchangeRate,
  language,
  hasPinLock,
  onOpenPinSettings,
}: ShowcaseBentoSectionProps) {
  const t = TRANSLATIONS[language];
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll-Driven Parallax for 3D Smart Card
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.4,
  });

  const scrollRotateX = useTransform(smoothProgress, [0, 0.5, 1], [18, 0, -14]);
  const scrollRotateY = useTransform(smoothProgress, [0, 0.5, 1], [-16, 0, 14]);
  const scrollScale = useTransform(smoothProgress, [0, 0.48, 1], [0.9, 1.04, 0.94]);
  const scrollYFloat = useTransform(smoothProgress, [0, 0.5, 1], [32, 0, -28]);
  const sheenX = useTransform(smoothProgress, [0, 1], ["-65%", "135%"]);

  // Interactive Pointer 3D Tilt on Hover
  const [hoverTilt, setHoverTilt] = useState({ rx: 0, ry: 0 });
  const hoverRx = useSpring(hoverTilt.rx, { stiffness: 260, damping: 22 });
  const hoverRy = useSpring(hoverTilt.ry, { stiffness: 260, damping: 22 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setHoverTilt({
      rx: -py * 14,
      ry: px * 16,
    });
  };

  const handlePointerLeave = () => {
    setHoverTilt({ rx: 0, ry: 0 });
  };

  const primaryBalance = convertCurrency(
    balanceUsd,
    "USD",
    displayCurrency,
    exchangeRate
  );
  const secondaryCurrency: Currency = displayCurrency === "USD" ? "KHR" : "USD";
  const secondaryBalance = convertCurrency(
    balanceUsd,
    "USD",
    secondaryCurrency,
    exchangeRate
  );

  return (
    <section
      ref={containerRef}
      className="relative space-y-10 py-6 sm:py-10"
      aria-label={t.showcaseTitle}
    >
      {/* Section Header */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-2xl text-center space-y-2.5"
      >
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-cyan-300/90">
          {t.showcaseEyebrow}
        </p>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
          {t.showcaseTitle}
        </h2>
        <p className="text-sm leading-relaxed text-slate-400">
          {t.showcaseSubtitle}
        </p>
      </motion.div>

      {/* 1. 3D Card Parallax Scroll Showcase (HONOR 600 / Apple Style) */}
      <div className="relative flex items-center justify-center py-4 [perspective:1400px]">
        {/* Ambient Cyan-Emerald Backlight Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-64 w-full max-w-lg rounded-full blur-3xl opacity-70"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(34,211,238,0.28) 0%, rgba(16,185,129,0.22) 48%, rgba(5,11,20,0) 76%)",
          }}
        />

        <motion.div
          style={
            prefersReduced
              ? undefined
              : {
                  rotateX: scrollRotateX,
                  rotateY: scrollRotateY,
                  scale: scrollScale,
                  y: scrollYFloat,
                  transformStyle: "preserve-3d",
                }
          }
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative w-full max-w-[440px]"
        >
          <motion.div
            style={
              prefersReduced
                ? undefined
                : {
                    rotateX: hoverRx,
                    rotateY: hoverRy,
                    transformStyle: "preserve-3d",
                  }
            }
            className="relative overflow-hidden rounded-[28px] border border-cyan-300/35 p-6 sm:p-7 shadow-[0_32px_80px_-18px_rgba(6,182,212,0.42),0_18px_45px_-12px_rgba(16,185,129,0.3)]"
          >
            {/* Cyan-to-Emerald Metallic Glass Card Surface */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(135deg, #07192E 0%, #09354C 36%, #0B4D4B 68%, #072926 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-75"
              style={{
                background:
                  "radial-gradient(circle at 18% 18%, rgba(34,211,238,0.42), transparent 52%), radial-gradient(circle at 86% 84%, rgba(16,185,129,0.45), transparent 55%)",
              }}
            />

            {/* Dynamic Scroll-Driven Specular Light Sheen */}
            {!prefersReduced && (
              <motion.div
                aria-hidden="true"
                style={{ left: sheenX }}
                className="pointer-events-none absolute -top-10 h-[140%] w-28 -rotate-12 bg-gradient-to-r from-transparent via-white/18 to-transparent blur-md"
              />
            )}

            {/* Card Content */}
            <div className="relative z-10 flex flex-col justify-between gap-7">
              {/* Top Row: Logo & Contactless */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-white/95 p-1 shadow-sm">
                    <img
                      src="/logo.png"
                      alt="PisethPay"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold tracking-wide text-white">
                      {t.smartCardLabel}
                    </p>
                    <p className="text-[11px] font-medium text-cyan-200/80">
                      {t.smartCardStatus}
                    </p>
                  </div>
                </div>

                <Wifi className="h-5 w-5 rotate-90 text-cyan-200/80" />
              </div>

              {/* Middle Row: EMV Metallic Chip + Live Balance */}
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-200/80">
                    {t.smartCardBalance}
                  </p>
                  <p className="mt-1 font-mono-nums text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {formatMoney(primaryBalance, displayCurrency)}
                  </p>
                  <p className="mt-0.5 font-mono-nums text-xs text-cyan-200/85">
                    ≈ {formatMoney(secondaryBalance, secondaryCurrency)}
                  </p>
                </div>

                {/* Metallic EMV Chip SVG */}
                <div className="flex h-9 w-12 items-center justify-center rounded-lg border border-amber-200/45 bg-gradient-to-br from-amber-200/80 via-amber-300/70 to-amber-500/75 shadow-inner">
                  <div className="h-5 w-7 rounded-sm border border-amber-900/35 grid grid-cols-2 grid-rows-2">
                    <span className="border-r border-b border-amber-900/25" />
                    <span className="border-b border-amber-900/25" />
                    <span className="border-r border-amber-900/25" />
                    <span />
                  </div>
                </div>
              </div>

              {/* Bottom Row: Card Number & TryPiseth.LLC */}
              <div className="flex items-center justify-between border-t border-white/15 pt-3.5 text-xs">
                <span className="font-mono-nums tracking-[0.22em] text-slate-200/90">
                  •••• •••• •••• 6769
                </span>
                <span className="font-display font-bold tracking-wider text-emerald-300">
                  TryPiseth.LLC
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* 2. Scroll-Reveal 4-Box Bento Grid (HONOR 600 Style) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Bento Box 1: KHR ៛ & USD $ */}
        <motion.a
          href="#overview"
          initial={prefersReduced ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface group relative overflow-hidden rounded-3xl p-6 hover:border-cyan-400/40 transition-colors md:col-span-7"
        >
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                <ArrowLeftRight className="h-5 w-5" />
              </div>
              <span className="font-mono-nums text-xs font-semibold text-cyan-300/90">
                1$ = {exchangeRate.toLocaleString()}៛
              </span>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                {t.bentoTitle1}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t.bentoDesc1}
              </p>
            </div>

            {/* Crisp Mini Visual Bar */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-2xl border border-white/10 bg-slate-900/65 px-3.5 py-2.5">
                <span className="text-[11px] font-medium text-slate-400">USD $</span>
                <p className="font-mono-nums text-sm font-bold text-emerald-300">
                  $100.00
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/65 px-3.5 py-2.5">
                <span className="text-[11px] font-medium text-slate-400">KHR ៛</span>
                <p className="font-mono-nums text-sm font-bold text-cyan-300">
                  {(100 * exchangeRate).toLocaleString()} ៛
                </p>
              </div>
            </div>
          </div>
        </motion.a>

        {/* Bento Box 2: Smart AI Analytics */}
        <motion.a
          href="#advisor"
          initial={prefersReduced ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface group relative overflow-hidden rounded-3xl p-6 hover:border-emerald-400/40 transition-colors md:col-span-5"
        >
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <Cpu className="h-4 w-4 text-emerald-400/70" />
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-white">
                {t.bentoTitle2}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t.bentoDesc2}
              </p>
            </div>

            {/* Minimal Sparkline Bars */}
            <div className="flex items-end gap-1.5 pt-1" aria-hidden="true">
              {[42, 68, 54, 88, 72, 96].map((pct, i) => (
                <div
                  key={i}
                  style={{ height: `${Math.round(pct * 0.36)}px` }}
                  className={`flex-1 rounded-t-md ${
                    i >= 4
                      ? "bg-gradient-to-t from-emerald-500 to-cyan-300"
                      : "bg-white/12 group-hover:bg-white/20 transition-colors"
                  }`}
                />
              ))}
            </div>
          </div>
        </motion.a>

        {/* Bento Box 3: 4-Digit PIN Lock */}
        <motion.button
          type="button"
          onClick={onOpenPinSettings}
          initial={prefersReduced ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface group relative overflow-hidden rounded-3xl p-6 text-left hover:border-cyan-400/40 transition-colors cursor-pointer md:col-span-5"
        >
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span
                className={`text-xs font-semibold ${
                  hasPinLock ? "text-emerald-300" : "text-slate-400"
                }`}
              >
                {hasPinLock ? t.pinLockedLabel : t.pinLockToggle}
              </span>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-white">
                {t.bentoTitle3}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t.bentoDesc3}
              </p>
            </div>

            {/* 4-Digit PIN Dot Visual */}
            <div className="flex items-center gap-2.5 pt-1" aria-hidden="true">
              {[0, 1, 2, 3].map((dot) => (
                <span
                  key={dot}
                  className="h-3 w-3 rounded-full border border-cyan-300/60 bg-cyan-400/30 group-hover:bg-emerald-400/60 transition-colors"
                />
              ))}
            </div>
          </div>
        </motion.button>

        {/* Bento Box 4: One-Tap Templates */}
        <motion.a
          href="#recurring"
          initial={prefersReduced ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface group relative overflow-hidden rounded-3xl p-6 hover:border-emerald-400/40 transition-colors md:col-span-7"
        >
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <Zap className="h-5 w-5" />
              </div>
              <span className="font-mono-nums text-xs font-semibold text-emerald-300">
                1.0s
              </span>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                {t.bentoTitle4}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t.bentoDesc4}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded-xl border border-emerald-400/30 bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-200">
                {t.recurringOneTapLog}
              </span>
              <span className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300">
                ប្រាក់ខែ · Wi-Fi · ភ្លើង
              </span>
            </div>
          </div>
        </motion.a>
      </div>
    </section>
  );
}
