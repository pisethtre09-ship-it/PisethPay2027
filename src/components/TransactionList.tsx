import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import type { CategoryId, Currency, Language, Transaction } from "../types/finance";
import {
  TRANSLATIONS,
  getCategoryColor,
  getCategoryLabel,
} from "../i18n/translations";
import { convertCurrency, formatMoney } from "../utils/currency";

interface TransactionListProps {
  transactions: Transaction[];
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onOpenAddModal: () => void;
  onRestoreSample: () => void;
}

export function TransactionList({
  transactions,
  displayCurrency,
  exchangeRate,
  language,
  onEdit,
  onDelete,
  onOpenAddModal,
  onRestoreSample,
}: TransactionListProps) {
  const t = TRANSLATIONS[language];
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | CategoryId>("all");

  const availableCategories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const tx of transactions) {
      const label = getCategoryLabel(tx.category, language);
      if (!seen.has(label)) {
        seen.set(label, label);
      }
    }
    return Array.from(seen.values());
  }, [transactions, language]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      })
      .filter((tx) => {
        if (typeFilter !== "all" && tx.type !== typeFilter) return false;
        const catLabel = getCategoryLabel(tx.category, language);
        if (categoryFilter !== "all" && catLabel !== categoryFilter) return false;
        if (!q) return true;
        return tx.note.toLowerCase().includes(q) || catLabel.toLowerCase().includes(q);
      });
  }, [transactions, search, typeFilter, categoryFilter, language]);

  return (
    <section id="transactions" className="glass-surface rounded-3xl p-6 sm:p-7">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">{t.transactionsTitle}</h2>
          <p className="mt-0.5 text-xs text-slate-400 font-mono-nums">
            {filtered.length} {t.entriesCount}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px] sm:flex-initial sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-white/12 bg-slate-950/60 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
            />
          </div>

          {/* Type Filter Segmented Control */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-950/70 p-1 ring-1 ring-white/10">
            {(["all", "income", "expense"] as const).map((mode) => (
              <motion.button
                key={mode}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setTypeFilter(mode)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  typeFilter === mode
                    ? "bg-white/15 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {mode === "all"
                  ? t.filterAll
                  : mode === "income"
                    ? t.filterIncome
                    : t.filterExpense}
              </motion.button>
            ))}
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "all" | CategoryId)}
            aria-label={t.categoryLabel}
            className="rounded-xl border border-white/12 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-200 outline-none focus:border-emerald-400 cursor-pointer"
          >
            <option value="all" className="bg-slate-900">
              {t.allCategories}
            </option>
            {availableCategories.map((label) => (
              <option key={label} value={label} className="bg-slate-900">
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State or Populated Ledger */}
      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <h3 className="text-base font-semibold text-white">{t.emptyTitle}</h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-400">{t.emptyDesc}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <motion.button
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t.logFirstEntry}</span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onRestoreSample}
              className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.restoreSample}</span>
            </motion.button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-400">
          {language === "km"
            ? "រកមិនឃើញប្រតិបត្តិការដែលត្រូវនឹងលក្ខខណ្ឌស្វែងរកទេ។"
            : "No transactions match your current filter."}
        </div>
      ) : (
        <div className="mt-2 divide-y divide-white/8">
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.map((tx) => {
              const convertedAmount = convertCurrency(
                tx.amount,
                tx.currency,
                displayCurrency,
                exchangeRate
              );
              const isIncome = tx.type === "income";
              const categoryColor = getCategoryColor(tx.category);

              return (
                <motion.div
                  key={tx.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40, scale: 0.96 }}
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 30,
                  }}
                  className="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-white/[0.025] px-2 rounded-xl"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isIncome
                          ? "bg-emerald-500/12 text-emerald-400"
                          : "bg-rose-500/12 text-rose-400"
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {tx.note}
                      </p>
                      {/* Zero-Pill Metadata: clean unboxed text with typographic separators */}
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span style={{ color: categoryColor }}>
                          {getCategoryLabel(tx.category, language)}
                        </span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="font-mono-nums">{tx.date}</span>
                        {tx.currency !== displayCurrency && (
                          <>
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                            <span className="font-mono-nums text-slate-500">
                              {formatMoney(tx.amount, tx.currency)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right mr-1">
                      <div
                        className={`text-sm font-semibold font-mono-nums ${
                          isIncome ? "text-emerald-300" : "text-rose-300"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatMoney(convertedAmount, displayCurrency)}
                      </div>
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.88 }}
                      transition={{ type: "spring", stiffness: 500, damping: 24 }}
                      type="button"
                      onClick={() => onEdit(tx)}
                      aria-label={`${t.edit} ${tx.note}`}
                      title={t.edit}
                      className="rounded-lg p-2 text-slate-400 hover:bg-sky-500/15 hover:text-sky-300 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.88 }}
                      transition={{ type: "spring", stiffness: 500, damping: 24 }}
                      type="button"
                      onClick={() => onDelete(tx.id)}
                      aria-label={`${t.delete} ${tx.note}`}
                      title={t.delete}
                      className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
