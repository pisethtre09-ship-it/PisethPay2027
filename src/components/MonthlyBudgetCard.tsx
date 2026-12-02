import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertTriangle, Check, CheckCircle2, Gauge, Pencil, X } from "lucide-react";
import type { Currency, Language, MonthlyBudget } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";
import { convertCurrency, formatMoney, fromUsd, toUsd } from "../utils/currency";

interface MonthlyBudgetCardProps {
  budget: MonthlyBudget;
  currentMonthExpenseUsd: number;
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
  onUpdateBudget: (budget: MonthlyBudget) => void;
}

export function MonthlyBudgetCard({
  budget,
  currentMonthExpenseUsd,
  displayCurrency,
  exchangeRate,
  language,
  onUpdateBudget,
}: MonthlyBudgetCardProps) {
  const t = TRANSLATIONS[language];
  const prefersReduced = useReducedMotion();

  const [isEditing, setIsEditing] = useState(false);
  const [amountInput, setAmountInput] = useState(String(budget.amount));
  const [currencyInput, setCurrencyInput] = useState<Currency>(budget.currency);

  const budgetUsd = Math.max(1, toUsd(budget.amount, budget.currency, exchangeRate));
  const usedRatio = currentMonthExpenseUsd / budgetUsd;
  const usedPercent = usedRatio * 100;
  const barScale = Math.min(1, Math.max(0, usedRatio));

  const isOver = usedPercent >= 100;
  const isWarning = usedPercent >= 75 && usedPercent < 100;

  const spentDisplay = fromUsd(currentMonthExpenseUsd, displayCurrency, exchangeRate);
  const limitDisplay = fromUsd(budgetUsd, displayCurrency, exchangeRate);
  const deltaUsd = Math.abs(budgetUsd - currentMonthExpenseUsd);
  const deltaDisplay = fromUsd(deltaUsd, displayCurrency, exchangeRate);

  const previewOtherCurrency: Currency = currencyInput === "USD" ? "KHR" : "USD";
  const parsedInput = parseFloat(amountInput);
  const convertedInputPreview =
    Number.isFinite(parsedInput) && parsedInput > 0
      ? convertCurrency(parsedInput, currencyInput, previewOtherCurrency, exchangeRate)
      : 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedInput) || parsedInput <= 0) return;
    onUpdateBudget({
      amount: parsedInput,
      currency: currencyInput,
    });
    setIsEditing(false);
  };

  const barGradientClass = isOver
    ? "from-rose-500 via-red-500 to-rose-400"
    : isWarning
      ? "from-amber-400 via-orange-400 to-amber-500"
      : "from-emerald-400 via-teal-400 to-emerald-500";

  const statusTextClass = isOver
    ? "text-rose-300"
    : isWarning
      ? "text-amber-300"
      : "text-emerald-300";

  return (
    <motion.div
      animate={
        isOver && !prefersReduced
          ? {
              x: [0, -4, 4, -3, 3, -1, 1, 0],
            }
          : { x: 0 }
      }
      transition={
        isOver && !prefersReduced
          ? {
              duration: 0.55,
              repeat: Infinity,
              repeatDelay: 4,
              ease: "easeInOut",
            }
          : undefined
      }
      className={`glass-surface flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7 ${
        isOver ? "border-rose-500/40" : isWarning ? "border-amber-400/35" : ""
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Gauge
              className={`h-4 w-4 shrink-0 ${
                isOver ? "text-rose-400" : isWarning ? "text-amber-400" : "text-emerald-400"
              }`}
            />
            <h2 className="text-sm font-semibold text-slate-200">
              {t.monthlyBudgetTitle}
            </h2>
          </div>

          {!isEditing ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="button"
              onClick={() => {
                setAmountInput(String(budget.amount));
                setCurrencyInput(budget.currency);
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{t.editBudget}</span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
              aria-label={t.cancel}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">
                  {t.budgetAmountLabel}
                </label>
                <input
                  type="number"
                  step="any"
                  min="1"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-slate-950/60 px-3 py-2 text-sm font-mono-nums text-white outline-none focus:border-emerald-400"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {t.currencyLabel}
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950/70 p-1 ring-1 ring-white/10">
                  <button
                    type="button"
                    onClick={() => setCurrencyInput("USD")}
                    className={`rounded-lg py-1.5 text-xs font-mono-nums font-semibold transition-colors cursor-pointer ${
                      currencyInput === "USD"
                        ? "bg-white/15 text-white"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    $
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrencyInput("KHR")}
                    className={`rounded-lg py-1.5 text-xs font-mono-nums font-semibold transition-colors cursor-pointer ${
                      currencyInput === "KHR"
                        ? "bg-white/15 text-white"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    ៛
                  </button>
                </div>
              </div>
            </div>

            {convertedInputPreview > 0 && (
              <div className="text-xs text-slate-400 font-mono-nums">
                {t.equivalent}:{" "}
                <span className="text-slate-200">
                  {formatMoney(convertedInputPreview, previewOtherCurrency)}
                </span>
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>{t.saveBudget}</span>
            </motion.button>
          </form>
        ) : (
          <div className="mt-4">
            <div className="text-xs text-slate-400">{t.spentThisMonth}</div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-white font-mono-nums">
                {formatMoney(spentDisplay, displayCurrency)}
              </span>
              <span className="text-xs text-slate-400 font-mono-nums">
                / {formatMoney(limitDisplay, displayCurrency)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Animated Progress Bar & Smart Threshold Alert */}
      <div className="mt-5 space-y-3">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className={`font-mono-nums font-semibold ${statusTextClass}`}>
              {usedPercent.toFixed(1)}%
            </span>
            <span className="text-slate-400 font-mono-nums">
              {isOver
                ? `${t.budgetExceededBy}: ${formatMoney(deltaDisplay, displayCurrency)}`
                : `${t.budgetRemaining}: ${formatMoney(deltaDisplay, displayCurrency)}`}
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950/70 p-0.5 ring-1 ring-white/10">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: barScale }}
              transition={{ type: "spring", stiffness: 95, damping: 18 }}
              style={{ transformOrigin: "left center" }}
              className={`h-full w-full rounded-full bg-gradient-to-r ${barGradientClass}`}
            />
          </div>
        </div>

        {/* Smart Threshold Alert Line (non-hue-only: explicit icon + message) */}
        <div className={`flex items-center gap-2 text-xs font-medium ${statusTextClass}`}>
          {isOver || isWarning ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>
            {isOver
              ? t.budgetOverAlert
              : isWarning
                ? t.budgetWarningAlert
                : t.budgetSafeStatus}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
