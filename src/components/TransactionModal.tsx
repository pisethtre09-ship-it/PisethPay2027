import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Trash2, X } from "lucide-react";
import type { Currency, Language, Transaction, TransactionType } from "../types/finance";
import { QUICK_SUGGESTIONS, TRANSLATIONS } from "../i18n/translations";
import { convertCurrency, formatMoney } from "../utils/currency";

interface DraftItem {
  id: string;
  category: string;
  amount: string;
}

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (txs: Array<Omit<Transaction, "id" | "createdAt">>) => void;
  defaultCurrency: Currency;
  exchangeRate: number;
  language: Language;
}

function createEmptyItem(): DraftItem {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    category: "",
    amount: "",
  };
}

export function TransactionModal({
  isOpen,
  onClose,
  onAdd,
  defaultCurrency,
  exchangeRate,
  language,
}: TransactionModalProps) {
  const t = TRANSLATIONS[language];
  const [type, setType] = useState<TransactionType>("expense");
  const [currency, setCurrency] = useState<Currency>(defaultCurrency);
  const [items, setItems] = useState<DraftItem[]>(() => [createEmptyItem()]);
  const [activeItemId, setActiveItemId] = useState<string>(() => items[0].id);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (isOpen) {
      setCurrency(defaultCurrency);
    }
  }, [isOpen, defaultCurrency]);

  const suggestions = QUICK_SUGGESTIONS[type];

  const handleAddRow = () => {
    const newRow = createEmptyItem();
    setItems((prev) => [...prev, newRow]);
    setActiveItemId(newRow.id);
  };

  const handleRemoveRow = (id: string) => {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((item) => item.id !== id);
      if (activeItemId === id && next.length > 0) {
        setActiveItemId(next[next.length - 1].id);
      }
      return next;
    });
  };

  const handleItemChange = (id: string, field: "category" | "amount", value: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSuggestionClick = (label: string) => {
    setItems((prev) => {
      const targetIndex = prev.findIndex((i) => i.id === activeItemId);
      const idx = targetIndex >= 0 ? targetIndex : prev.length - 1;
      return prev.map((item, i) => (i === idx ? { ...item, category: label } : item));
    });
  };

  // Auto-sum all entered amounts
  const totalAmount = items.reduce((sum, item) => {
    const val = parseFloat(item.amount);
    return Number.isFinite(val) && val > 0 ? sum + val : sum;
  }, 0);

  const otherCurrency: Currency = currency === "USD" ? "KHR" : "USD";
  const convertedTotal =
    totalAmount > 0
      ? convertCurrency(totalAmount, currency, otherCurrency, exchangeRate)
      : 0;

  const validItems = items.filter((item) => {
    const val = parseFloat(item.amount);
    return Number.isFinite(val) && val > 0;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validItems.length === 0) return;

    const fallbackCategory =
      type === "income"
        ? language === "km"
          ? "ចំណូលផ្សេងៗ"
          : "Income"
        : language === "km"
          ? "ចំណាយផ្សេងៗ"
          : "Expense";

    const prepared = validItems.map((item) => {
      const cleanCategory = item.category.trim() || fallbackCategory;
      const cleanNote = note.trim()
        ? `${cleanCategory} — ${note.trim()}`
        : cleanCategory;

      return {
        type,
        category: cleanCategory,
        amount: parseFloat(item.amount),
        currency,
        note: cleanNote,
        date,
      };
    });

    onAdd(prepared);

    const fresh = createEmptyItem();
    setItems([fresh]);
    setActiveItemId(fresh.id);
    setNote("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
            aria-labelledby="tx-modal-title"
            className="glass-surface-elevated relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 id="tx-modal-title" className="text-lg font-semibold text-white">
                {t.modalTitle}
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

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              {/* Top Row: Type Toggle + Currency + Date */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="block text-xs text-slate-400 mb-1.5">{t.typeLabel}</label>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950/70 p-1 ring-1 ring-white/10">
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={() => setType("expense")}
                      className={`rounded-lg py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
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
                      className={`rounded-lg py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        type === "income"
                          ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {t.filterIncome}
                    </motion.button>
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-xs text-slate-400 mb-1.5">{t.currencyLabel}</label>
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

                <div className="sm:col-span-3">
                  <label className="block text-xs text-slate-400 mb-1.5">{t.dateLabel}</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-slate-950/80 px-3 py-2 text-xs sm:text-sm font-mono-nums text-white outline-none focus:border-emerald-400"
                    required
                  />
                </div>
              </div>

              {/* Multi-Item Entry Section */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium text-slate-300">
                    {t.categoryLabel} &amp; {t.amountLabel}
                  </label>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 450, damping: 24 }}
                    type="button"
                    onClick={handleAddRow}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/35 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.addItemButton.replace(/^\+\s*/, "")}</span>
                  </motion.button>
                </div>

                {/* Item Rows */}
                <div className="space-y-2.5">
                  <AnimatePresence initial={false}>
                    {items.map((item, idx) => {
                      const isActive = item.id === activeItemId;
                      return (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: -10, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, x: -24, scale: 0.95 }}
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 28,
                          }}
                          className="flex flex-col gap-2 sm:flex-row sm:items-center"
                        >
                          <div className="relative flex-1">
                            <input
                              type="text"
                              value={item.category}
                              onFocus={() => setActiveItemId(item.id)}
                              onChange={(e) =>
                                handleItemChange(item.id, "category", e.target.value)
                              }
                              placeholder={t.itemCategoryPlaceholder}
                              aria-label={`${t.categoryLabel} ${idx + 1}`}
                              className={`w-full rounded-xl border bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors ${
                                isActive
                                  ? "border-emerald-400/70"
                                  : "border-white/12 focus:border-emerald-400"
                              }`}
                              required
                              autoFocus={idx === 0}
                            />
                          </div>

                          <div className="flex items-center gap-2 sm:w-48 shrink-0">
                            <input
                              type="number"
                              step="any"
                              min="0.01"
                              placeholder={currency === "USD" ? "0.00 $" : "0 ៛"}
                              value={item.amount}
                              onFocus={() => setActiveItemId(item.id)}
                              onChange={(e) =>
                                handleItemChange(item.id, "amount", e.target.value)
                              }
                              aria-label={`${t.amountLabel} ${idx + 1}`}
                              className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3 py-2.5 text-sm font-mono-nums text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
                              required
                            />

                            {items.length > 1 && (
                              <motion.button
                                whileTap={{ scale: 0.88 }}
                                transition={{ type: "spring", stiffness: 500, damping: 24 }}
                                type="button"
                                onClick={() => handleRemoveRow(item.id)}
                                title={t.removeItem}
                                aria-label={t.removeItem}
                                className="rounded-xl border border-white/10 bg-slate-950/70 p-2.5 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300 transition-colors shrink-0 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </motion.button>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Quick Suggestion Chips */}
                <div className="pt-1">
                  <div className="mb-2 text-[11px] text-slate-400">
                    {t.quickSuggestionsLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((s) => {
                      const label = language === "km" ? s.km : s.en;
                      return (
                        <motion.button
                          key={label}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 450, damping: 25 }}
                          type="button"
                          onClick={() => handleSuggestionClick(label)}
                          className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-400/45 hover:bg-emerald-500/15 hover:text-emerald-200 transition-colors cursor-pointer"
                        >
                          {label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Add Another Item Button below rows */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  type="button"
                  onClick={handleAddRow}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/18 bg-white/[0.02] py-2.5 text-xs font-medium text-slate-300 hover:border-emerald-400/50 hover:bg-emerald-500/8 hover:text-emerald-200 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.addAnotherItemButton.replace(/^\+\s*/, "")}</span>
                </motion.button>
              </div>

              {/* Auto-Sum Total Amount Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/65 px-4 py-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span>{t.totalAmountLabel}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-nums text-slate-400">
                    {validItems.length} {t.itemsCountSuffix}
                  </span>
                </div>

                <div className="text-right font-mono-nums">
                  <div className="text-lg font-bold text-white">
                    {formatMoney(totalAmount, currency)}
                  </div>
                  {convertedTotal > 0 && (
                    <div className="text-xs text-emerald-300">
                      ≈ {formatMoney(convertedTotal, otherCurrency)}
                    </div>
                  )}
                </div>
              </div>

              {/* Optional Shared Note */}
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">{t.noteLabel}</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.notePlaceholder}
                  className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
                />
              </div>

              {/* Submit Row */}
              <div className="flex items-center justify-end gap-3 pt-1">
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
                  disabled={validItems.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    {t.saveEntry}
                    {validItems.length > 1 ? ` (${validItems.length})` : ""}
                  </span>
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
