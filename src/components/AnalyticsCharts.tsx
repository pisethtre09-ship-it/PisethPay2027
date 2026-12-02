import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { BarChart3, PieChart } from "lucide-react";
import type { CategoryId, Currency, Language, Transaction } from "../types/finance";
import { TRANSLATIONS, getCategoryColor, getCategoryLabel } from "../i18n/translations";
import { formatMoney, fromUsd, toUsd } from "../utils/currency";

interface AnalyticsChartsProps {
  transactions: Transaction[];
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
}

export function AnalyticsCharts({
  transactions,
  displayCurrency,
  exchangeRate,
  language,
}: AnalyticsChartsProps) {
  const t = TRANSLATIONS[language];
  const [hoveredSlice, setHoveredSlice] = useState<CategoryId | null>(null);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  // 1. Donut Chart Data: Expense breakdown by category (supports custom categories)
  const expenseSlices = useMemo(() => {
    const totals = new Map<string, { rawCategory: string; amountUsd: number }>();
    let grandTotalUsd = 0;

    for (const tx of transactions) {
      if (tx.type !== "expense") continue;
      const usd = toUsd(tx.amount, tx.currency, exchangeRate);
      grandTotalUsd += usd;
      const labelKey = getCategoryLabel(tx.category, language);
      const existing = totals.get(labelKey);
      if (existing) {
        existing.amountUsd += usd;
      } else {
        totals.set(labelKey, { rawCategory: tx.category, amountUsd: usd });
      }
    }

    const items = Array.from(totals.entries())
      .map(([label, data]) => ({
        category: label,
        amountUsd: data.amountUsd,
        amountDisplay: fromUsd(data.amountUsd, displayCurrency, exchangeRate),
        percent: grandTotalUsd > 0 ? (data.amountUsd / grandTotalUsd) * 100 : 0,
        color: getCategoryColor(data.rawCategory),
        label,
      }))
      .sort((a, b) => b.amountUsd - a.amountUsd);

    return { items, grandTotalUsd };
  }, [transactions, exchangeRate, displayCurrency, language]);

  // 2. Monthly Bar Chart Data: Last 6 months Income vs Expense
  const monthlyData = useMemo(() => {
    const now = new Date();
    const months: Array<{
      key: string;
      label: string;
      incomeUsd: number;
      expenseUsd: number;
    }> = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString(language === "km" ? "km-KH" : "en-US", {
        month: "short",
      });
      months.push({ key, label, incomeUsd: 0, expenseUsd: 0 });
    }

    const map = new Map(months.map((m) => [m.key, m]));
    for (const tx of transactions) {
      const key = tx.date.slice(0, 7);
      const bucket = map.get(key);
      if (!bucket) continue;
      const usd = toUsd(tx.amount, tx.currency, exchangeRate);
      if (tx.type === "income") {
        bucket.incomeUsd += usd;
      } else {
        bucket.expenseUsd += usd;
      }
    }

    const maxValUsd = Math.max(
      10,
      ...months.map((m) => Math.max(m.incomeUsd, m.expenseUsd))
    );

    return { months, maxValUsd };
  }, [transactions, exchangeRate, language]);

  // Donut geometry
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  const activeSlice =
    expenseSlices.items.find((s) => s.category === hoveredSlice) ?? null;

  const activeMonth =
    monthlyData.months.find((m) => m.key === hoveredMonth) ?? null;

  return (
    <section id="analytics" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Animated Donut Chart */}
      <div className="glass-surface rounded-3xl p-6 sm:p-7 lg:col-span-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <PieChart className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-white">{t.expenseBreakdown}</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono-nums">
            {expenseSlices.items.length} {language === "km" ? "ប្រភេទ" : "categories"}
          </span>
        </div>

        {expenseSlices.items.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-center text-sm text-slate-400">
            {t.noExpenseData}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div className="relative flex h-48 w-48 shrink-0 items-center justify-center">
              <svg viewBox="0 0 192 192" className="h-48 w-48 -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="22"
                />
                {expenseSlices.items.map((slice) => {
                  const dashLength = (slice.percent / 100) * circumference;
                  const gapOffset = -(cumulativePercent / 100) * circumference;
                  cumulativePercent += slice.percent;
                  const isDimmed = hoveredSlice !== null && hoveredSlice !== slice.category;

                  return (
                    <motion.circle
                      key={slice.category}
                      cx="96"
                      cy="96"
                      r={radius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={hoveredSlice === slice.category ? 26 : 22}
                      strokeLinecap="butt"
                      strokeDasharray={`${Math.max(0, dashLength - 2)} ${circumference}`}
                      strokeDashoffset={gapOffset}
                      initial={{ opacity: 0, strokeDasharray: `0 ${circumference}` }}
                      animate={{
                        opacity: isDimmed ? 0.3 : 1,
                        strokeDasharray: `${Math.max(0, dashLength - 2)} ${circumference}`,
                      }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      onMouseEnter={() => setHoveredSlice(slice.category)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      className="cursor-pointer transition-[stroke-width] duration-150"
                    />
                  );
                })}
              </svg>

              {/* Center readout */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                <span className="text-[11px] text-slate-400 truncate max-w-[110px]">
                  {activeSlice ? activeSlice.label : t.totalExpense}
                </span>
                <span className="mt-0.5 text-sm font-bold text-white font-mono-nums">
                  {activeSlice
                    ? formatMoney(activeSlice.amountDisplay, displayCurrency)
                    : formatMoney(
                        fromUsd(expenseSlices.grandTotalUsd, displayCurrency, exchangeRate),
                        displayCurrency
                      )}
                </span>
                {activeSlice && (
                  <span className="text-[11px] font-mono-nums text-emerald-400">
                    {activeSlice.percent.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>

            {/* Clean unboxed legend */}
            <div className="w-full max-h-56 overflow-y-auto pr-1 space-y-2">
              {expenseSlices.items.map((slice) => (
                <button
                  key={slice.category}
                  type="button"
                  onMouseEnter={() => setHoveredSlice(slice.category)}
                  onMouseLeave={() => setHoveredSlice(null)}
                  onClick={() =>
                    setHoveredSlice((prev) => (prev === slice.category ? null : slice.category))
                  }
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                    hoveredSlice === slice.category ? "bg-white/8" : "hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate text-xs font-medium text-slate-200">
                      {slice.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs font-mono-nums">
                    <span className="text-slate-300">
                      {formatMoney(slice.amountDisplay, displayCurrency)}
                    </span>
                    <span className="text-slate-500 w-10 text-right">
                      {slice.percent.toFixed(0)}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Animated Monthly Bar Chart */}
      <div className="glass-surface flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-4 w-4 text-sky-400" />
            <h2 className="text-base font-semibold text-white">{t.monthlyCashflow}</h2>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
              <span>{t.incomeLabel}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
              <span>{t.expenseLabel}</span>
            </div>
          </div>
        </div>

        {/* Interactive Hover Readout Strip */}
        <div className="mt-4 flex min-h-[28px] items-center justify-between border-b border-white/8 pb-3 text-xs font-mono-nums">
          {activeMonth ? (
            <>
              <span className="font-sans font-medium text-slate-200">{activeMonth.label}</span>
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-emerald-300">
                  {t.incomeLabel}:{" "}
                  {formatMoney(
                    fromUsd(activeMonth.incomeUsd, displayCurrency, exchangeRate),
                    displayCurrency
                  )}
                </span>
                <span className="text-rose-300">
                  {t.expenseLabel}:{" "}
                  {formatMoney(
                    fromUsd(activeMonth.expenseUsd, displayCurrency, exchangeRate),
                    displayCurrency
                  )}
                </span>
                <span className="text-slate-300">
                  {t.netLabel}:{" "}
                  {formatMoney(
                    fromUsd(
                      activeMonth.incomeUsd - activeMonth.expenseUsd,
                      displayCurrency,
                      exchangeRate
                    ),
                    displayCurrency
                  )}
                </span>
              </div>
            </>
          ) : (
            <span className="font-sans text-slate-400">
              {language === "km"
                ? "ដាក់ Mouse លើសសរប្រចាំខែដើម្បីមើលតួលេខលម្អិត"
                : "Hover over any month bar to inspect detailed cashflow"}
            </span>
          )}
        </div>

        {/* Bar Chart Grid */}
        <div className="mt-6 grid grid-cols-6 items-end gap-3 sm:gap-5 h-52 pt-4">
          {monthlyData.months.map((m, idx) => {
            const incomeHeight = Math.max(4, (m.incomeUsd / monthlyData.maxValUsd) * 100);
            const expenseHeight = Math.max(4, (m.expenseUsd / monthlyData.maxValUsd) * 100);
            const isHovered = hoveredMonth === m.key;

            return (
              <div
                key={m.key}
                onMouseEnter={() => setHoveredMonth(m.key)}
                onMouseLeave={() => setHoveredMonth(null)}
                className={`group flex h-full flex-col items-center justify-end gap-2.5 rounded-xl px-1.5 py-2 transition-colors cursor-pointer ${
                  isHovered ? "bg-white/6" : "hover:bg-white/4"
                }`}
              >
                <div className="flex h-full w-full items-end justify-center gap-1.5 sm:gap-2">
                  {/* Income Bar */}
                  <div className="flex h-full w-3 sm:w-4 items-end">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: m.incomeUsd > 0 ? incomeHeight / 100 : 0.03 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.05,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ transformOrigin: "bottom" }}
                      className="h-full w-full rounded-t-md bg-gradient-to-t from-emerald-600/80 to-emerald-400"
                    />
                  </div>
                  {/* Expense Bar */}
                  <div className="flex h-full w-3 sm:w-4 items-end">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: m.expenseUsd > 0 ? expenseHeight / 100 : 0.03 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.05 + 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ transformOrigin: "bottom" }}
                      className="h-full w-full rounded-t-md bg-gradient-to-t from-rose-600/80 to-rose-400"
                    />
                  </div>
                </div>

                <span className="text-[11px] font-medium text-slate-400 group-hover:text-white whitespace-nowrap">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
