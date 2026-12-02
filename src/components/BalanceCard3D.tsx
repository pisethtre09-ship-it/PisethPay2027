import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import type { Currency, Language } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";
import { formatMoney, fromUsd } from "../utils/currency";
import { AnimatedCounter } from "./AnimatedCounter";

interface BalanceCard3DProps {
  balanceUsd: number;
  incomeUsd: number;
  expenseUsd: number;
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
  transactionCount: number;
}

export function BalanceCard3D({
  balanceUsd,
  incomeUsd,
  expenseUsd,
  displayCurrency,
  exchangeRate,
  language,
  transactionCount,
}: BalanceCard3DProps) {
  const t = TRANSLATIONS[language];
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [7, -7]);
  const rotateY = useTransform(smoothX, [0, 1], [-8, 8]);
  const sheenX = useTransform(smoothX, [0, 1], [0, 100]);
  const sheenY = useTransform(smoothY, [0, 1], [0, 100]);

  const sheenBackground = useMotionTemplate`radial-gradient(520px circle at ${sheenX}% ${sheenY}%, rgba(16, 185, 129, 0.16), rgba(56, 189, 248, 0.06) 40%, transparent 70%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, x)));
    mouseY.set(Math.max(0, Math.min(1, y)));
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const displayBalance = fromUsd(balanceUsd, displayCurrency, exchangeRate);
  const displayIncome = fromUsd(incomeUsd, displayCurrency, exchangeRate);
  const displayExpense = fromUsd(expenseUsd, displayCurrency, exchangeRate);

  const secondaryCurrency: Currency = displayCurrency === "USD" ? "KHR" : "USD";
  const secondaryBalance = fromUsd(balanceUsd, secondaryCurrency, exchangeRate);
  const savingsRate = incomeUsd > 0 ? Math.max(0, ((incomeUsd - expenseUsd) / incomeUsd) * 100) : 0;

  return (
    <div style={{ perspective: 1200 }}>
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="glass-surface-elevated relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-colors"
      >
        {/* Dynamic pointer-tracking glass sheen */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: sheenBackground }}
        />

        <div className="relative z-10 flex flex-col gap-7">
          {/* Top metadata line: clean unboxed text with typographic separators */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm text-slate-300">
              <Wallet className="h-4 w-4 text-emerald-400" />
              <span className="font-medium text-slate-200">{t.totalBalance}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">
                1 USD = {exchangeRate.toLocaleString()} ៛
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-nums">
              <span>{transactionCount} {t.entriesCount}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-emerald-400">
                {t.savingsRate} {savingsRate.toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Primary Balance Readout */}
            <div>
              <div className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                <AnimatedCounter value={displayBalance} currency={displayCurrency} />
              </div>
              <div className="mt-2 flex items-center gap-2 text-sm text-slate-400 font-mono-nums">
                <span>{t.equivalent}:</span>
                <span className="text-slate-200">
                  {formatMoney(secondaryBalance, secondaryCurrency)}
                </span>
              </div>
            </div>

            {/* Income & Expense Split with Hairline Divider (no nested cards) */}
            <div className="grid grid-cols-1 gap-5 border-t border-white/10 pt-5 sm:grid-cols-2 sm:gap-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="flex items-center justify-between sm:justify-start sm:gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-400">
                  <ArrowDownLeft className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">{t.totalIncome}</div>
                  <div className="mt-0.5 text-xl font-semibold text-emerald-300">
                    <AnimatedCounter value={displayIncome} currency={displayCurrency} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8 sm:justify-start sm:gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-400">
                  <ArrowUpRight className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">{t.totalExpense}</div>
                  <div className="mt-0.5 text-xl font-semibold text-rose-300">
                    <AnimatedCounter value={displayExpense} currency={displayCurrency} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
