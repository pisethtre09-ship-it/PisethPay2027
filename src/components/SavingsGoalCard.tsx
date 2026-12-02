import { useState } from "react";
import { motion } from "motion/react";
import { Check, Pencil, Target, X } from "lucide-react";
import type { Currency, Language, SavingsGoal } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";
import { formatMoney, fromUsd } from "../utils/currency";

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  currentBalanceUsd: number;
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
  onUpdateGoal: (goal: SavingsGoal) => void;
}

export function SavingsGoalCard({
  goal,
  currentBalanceUsd,
  displayCurrency,
  exchangeRate,
  language,
  onUpdateGoal,
}: SavingsGoalCardProps) {
  const t = TRANSLATIONS[language];
  const [isEditing, setIsEditing] = useState(false);
  const [titleInput, setTitleInput] = useState(goal.title);
  const [targetInput, setTargetInput] = useState(String(goal.targetAmountUsd));

  const savedUsd = Math.max(0, currentBalanceUsd);
  const targetUsd = Math.max(1, goal.targetAmountUsd);
  const progressRatio = Math.min(1, savedUsd / targetUsd);
  const progressPercent = Math.min(100, (savedUsd / targetUsd) * 100);
  const remainingUsd = Math.max(0, targetUsd - savedUsd);

  const savedDisplay = fromUsd(savedUsd, displayCurrency, exchangeRate);
  const targetDisplay = fromUsd(targetUsd, displayCurrency, exchangeRate);
  const remainingDisplay = fromUsd(remainingUsd, displayCurrency, exchangeRate);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = parseFloat(targetInput);
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) return;
    onUpdateGoal({
      title: titleInput.trim() || t.savingsGoalTitle,
      targetAmountUsd: numericTarget,
    });
    setIsEditing(false);
  };

  return (
    <div className="glass-surface flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Target className="h-4 w-4 text-sky-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-200">{t.savingsGoalTitle}</h2>
          </div>

          {!isEditing ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="button"
              onClick={() => {
                setTitleInput(goal.title);
                setTargetInput(String(goal.targetAmountUsd));
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{t.editGoal}</span>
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
            <div>
              <label className="block text-xs text-slate-400 mb-1">{t.goalName}</label>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">{t.goalTarget}</label>
              <input
                type="number"
                step="any"
                min="1"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-slate-950/60 px-3 py-2 text-sm font-mono-nums text-white outline-none focus:border-emerald-400"
                required
              />
            </div>
            <motion.button
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>{t.saveGoal}</span>
            </motion.button>
          </form>
        ) : (
          <div className="mt-4">
            <h3 className="text-lg font-semibold text-white truncate" title={goal.title}>
              {goal.title}
            </h3>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-white font-mono-nums">
                {formatMoney(savedDisplay, displayCurrency)}
              </span>
              <span className="text-xs text-slate-400 font-mono-nums">
                / {formatMoney(targetDisplay, displayCurrency)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Animated Progress Bar */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-mono-nums text-emerald-300 font-medium">
            {progressPercent.toFixed(1)}%
          </span>
          <span className="text-slate-400 font-mono-nums">
            {remainingUsd <= 0
              ? t.goalReached
              : `${t.remaining}: ${formatMoney(remainingDisplay, displayCurrency)}`}
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950/70 p-0.5 ring-1 ring-white/10">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progressRatio }}
            transition={{ type: "spring", stiffness: 90, damping: 18 }}
            style={{ transformOrigin: "left center" }}
            className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400"
          />
        </div>
      </div>
    </div>
  );
}
