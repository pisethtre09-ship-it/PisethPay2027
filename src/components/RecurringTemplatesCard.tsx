import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Plus, Repeat, Trash2, Zap } from "lucide-react";
import type {
  Currency,
  Language,
  RecurringTemplate,
  Transaction,
  TransactionType,
} from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";
import { formatMoney } from "../utils/currency";

interface RecurringTemplatesCardProps {
  templates: RecurringTemplate[];
  language: Language;
  defaultCurrency: Currency;
  onOneTapLog: (tx: Omit<Transaction, "id" | "createdAt">) => void;
  onAddTemplate: (tpl: Omit<RecurringTemplate, "id">) => void;
  onDeleteTemplate: (id: string) => void;
}

export function RecurringTemplatesCard({
  templates,
  language,
  defaultCurrency,
  onOneTapLog,
  onAddTemplate,
  onDeleteTemplate,
}: RecurringTemplatesCardProps) {
  const t = TRANSLATIONS[language];

  const [isAdding, setIsAdding] = useState(false);
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<Currency>(defaultCurrency);
  const [note, setNote] = useState("");
  const [loggedId, setLoggedId] = useState<string | null>(null);

  const handleLogClick = (tpl: RecurringTemplate) => {
    const today = new Date().toISOString().slice(0, 10);
    onOneTapLog({
      type: tpl.type,
      category: tpl.category,
      amount: tpl.amount,
      currency: tpl.currency,
      note: tpl.note || tpl.category,
      date: today,
    });
    setLoggedId(tpl.id);
    window.setTimeout(() => {
      setLoggedId((prev) => (prev === tpl.id ? null : prev));
    }, 1500);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = category.trim();
    const parsedAmount = parseFloat(amount);
    if (!trimmedName || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return;
    }

    onAddTemplate({
      type,
      category: trimmedName,
      amount: parsedAmount,
      currency,
      note: note.trim() || trimmedName,
    });

    setCategory("");
    setAmount("");
    setNote("");
    setIsAdding(false);
  };

  return (
    <section className="glass-surface rounded-3xl p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/12 text-cyan-300">
            <Repeat className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-white sm:text-lg">
              {t.recurringTitle}
            </h2>
            <p className="text-xs text-slate-400">{t.recurringSubtitle}</p>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 450, damping: 25 }}
          type="button"
          onClick={() => {
            setCurrency(defaultCurrency);
            setIsAdding((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/12 bg-slate-900/75 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/40 hover:bg-white/10 transition-colors cursor-pointer sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5 text-emerald-400" />
          <span>{isAdding ? t.cancel : t.recurringAddBtn}</span>
        </motion.button>
      </div>

      {/* Inline Add New Recurring Template Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSaveTemplate}
            className="overflow-hidden"
          >
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-slate-900/65 p-4 sm:grid-cols-12">
              {/* Type toggle */}
              <div className="flex gap-1.5 rounded-xl bg-slate-950/60 p-1 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setType("expense")}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    type === "expense"
                      ? "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.expenseLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setType("income")}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    type === "income"
                      ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.incomeLabel}
                </button>
              </div>

              {/* Name input */}
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={t.recurringNamePlaceholder}
                className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/50 sm:col-span-4"
              />

              {/* Amount + Currency */}
              <div className="flex gap-1.5 sm:col-span-3">
                <input
                  type="number"
                  required
                  min="0.01"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs font-mono-nums text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/50"
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="rounded-xl border border-white/10 bg-slate-950/60 px-2.5 py-2 text-xs font-mono-nums text-slate-200 outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="KHR">KHR</option>
                </select>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer sm:col-span-2"
              >
                {t.saveTemplate}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Recurring Template Cards */}
      {templates.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-400">
          {t.recurringEmpty}
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {templates.map((tpl) => {
            const isIncome = tpl.type === "income";
            const justLogged = loggedId === tpl.id;
            return (
              <div
                key={tpl.id}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/55 p-3.5 hover:border-white/20 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        isIncome ? "bg-emerald-400" : "bg-rose-400"
                      }`}
                    />
                    <span className="truncate text-sm font-semibold text-white">
                      {tpl.category}
                    </span>
                  </div>
                  <p
                    className={`mt-1 font-mono-nums text-xs font-semibold ${
                      isIncome ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatMoney(tpl.amount, tpl.currency)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 450, damping: 24 }}
                    type="button"
                    onClick={() => handleLogClick(tpl)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      justLogged
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                    }`}
                  >
                    {justLogged ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>{t.recurringLoggedFeedback}</span>
                      </>
                    ) : (
                      <>
                        <Zap className="h-3 w-3 text-emerald-300" />
                        <span>{t.recurringOneTapLog}</span>
                      </>
                    )}
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => onDeleteTemplate(tpl.id)}
                    aria-label={t.delete}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
