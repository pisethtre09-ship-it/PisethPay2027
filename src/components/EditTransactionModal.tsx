import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, X } from "lucide-react";
import type { Currency, Language, Transaction, TransactionType } from "../types/finance";
import { QUICK_SUGGESTIONS, TRANSLATIONS, getCategoryLabel } from "../i18n/translations";
import { convertCurrency, formatMoney } from "../utils/currency";

interface EditTransactionModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onSave: (updated: Transaction) => void;
  exchangeRate: number;
  language: Language;
}

export function EditTransactionModal({
  transaction,
  onClose,
  onSave,
  exchangeRate,
  language,
}: EditTransactionModalProps) {
  const t = TRANSLATIONS[language];
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setCategory(getCategoryLabel(transaction.category, language));
      setAmount(String(transaction.amount));
      setCurrency(transaction.currency);
      setNote(transaction.note);
      setDate(transaction.date);
    }
  }, [transaction, language]);

  const numericAmount = parseFloat(amount);
  const otherCurrency: Currency = currency === "USD" ? "KHR" : "USD";
  const convertedPreview =
    Number.isFinite(numericAmount) && numericAmount > 0
      ? convertCurrency(numericAmount, currency, otherCurrency, exchangeRate)
      : 0;

  const suggestions = QUICK_SUGGESTIONS[type];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transaction || !Number.isFinite(numericAmount) || numericAmount <= 0) return;

    const cleanCategory =
      category.trim() ||
      (type === "income"
        ? language === "km"
          ? "ចំណូលផ្សេងៗ"
          : "Income"
        : language === "km"
          ? "ចំណាយផ្សេងៗ"
          : "Expense");

    onSave({
      ...transaction,
      type,
      category: cleanCategory,
      amount: numericAmount,
      currency,
      note: note.trim() || cleanCategory,
      date: date || transaction.date,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {transaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-tx-modal-title"
            className="glass-surface-elevated relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 id="edit-tx-modal-title" className="text-lg font-semibold text-white">
                {t.editModalTitle}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                aria-label={t.cancel}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Type Toggle */}
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">{t.typeLabel}</label>
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-950/70 p-1 ring-1 ring-white/10">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => setType("expense")}
                    className={`rounded-lg py-2 text-sm font-medium transition-colors cursor-pointer ${
                      type === "expense"
                        ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/40"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {t.filterExpense}
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => setType("income")}
                    className={`rounded-lg py-2 text-sm font-medium transition-colors cursor-pointer ${
                      type === "income"
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {t.filterIncome}
                  </motion.button>
                </div>
              </div>

              {/* Category / Item Name */}
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  {t.categoryLabel}
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder={t.itemCategoryPlaceholder}
                  className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
                  required
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {suggestions.map((s) => {
                    const label = language === "km" ? s.km : s.en;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setCategory(label)}
                        className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-400/45 hover:bg-emerald-500/15 hover:text-emerald-200 transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount & Currency */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1.5">
                    {t.amountLabel}
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2.5 text-base font-mono-nums text-white outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    {t.currencyLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950/70 p-1 ring-1 ring-white/10">
                    <button
                      type="button"
                      onClick={() => setCurrency("USD")}
                      className={`rounded-lg py-2 text-xs font-mono-nums font-semibold transition-colors cursor-pointer ${
                        currency === "USD"
                          ? "bg-white/15 text-white"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      USD $
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrency("KHR")}
                      className={`rounded-lg py-2 text-xs font-mono-nums font-semibold transition-colors cursor-pointer ${
                        currency === "KHR"
                          ? "bg-white/15 text-white"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      KHR ៛
                    </button>
                  </div>
                </div>
              </div>

              {convertedPreview > 0 && (
                <div className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2 text-xs text-slate-300 font-mono-nums">
                  <span>{t.convertedPreview}</span>
                  <span className="font-semibold text-emerald-300">
                    ≈ {formatMoney(convertedPreview, otherCurrency)}
                  </span>
                </div>
              )}

              {/* Note & Date */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    {t.noteLabel}
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.notePlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-slate-950/80 px-3.5 py-2.5 text-sm font-mono-nums text-white outline-none focus:border-emerald-400"
                    required
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 450, damping: 25 }}
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>{t.updateEntry}</span>
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
