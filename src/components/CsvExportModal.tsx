import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Download, FileSpreadsheet, X } from "lucide-react";
import type { Language, Transaction } from "../types/finance";
import { TRANSLATIONS, getCategoryLabel } from "../i18n/translations";
import { fromUsd, toUsd } from "../utils/currency";

interface CsvExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  csvContent: string;
  filename: string;
  blobUrl: string;
  transactions: Transaction[];
  exchangeRate: number;
  language: Language;
}

export function CsvExportModal({
  isOpen,
  onClose,
  csvContent,
  filename,
  blobUrl,
  transactions,
  exchangeRate,
  language,
}: CsvExportModalProps) {
  const t = TRANSLATIONS[language];
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(csvContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = csvContent;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            role="dialog"
            aria-modal="true"
            className="glass-surface-elevated relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl p-6 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">{t.csvModalTitle}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">{t.csvModalDesc}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.cancel}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Table Preview */}
            <div className="mt-4 overflow-auto rounded-2xl border border-white/10 bg-slate-950/65">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-white/[0.03] text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">Date</th>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">Type</th>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">Category</th>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">Note</th>
                    <th className="px-3.5 py-2.5 font-medium text-right whitespace-nowrap">
                      USD ($)
                    </th>
                    <th className="px-3.5 py-2.5 font-medium text-right whitespace-nowrap">
                      KHR (៛)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-slate-200">
                  {transactions.map((tx) => {
                    const usd = toUsd(tx.amount, tx.currency, exchangeRate);
                    const khr = Math.round(fromUsd(usd, "KHR", exchangeRate));
                    return (
                      <tr key={tx.id} className="hover:bg-white/[0.02]">
                        <td className="px-3.5 py-2.5 font-mono-nums text-slate-400 whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td
                          className={`px-3.5 py-2.5 font-medium whitespace-nowrap ${
                            tx.type === "income" ? "text-emerald-300" : "text-rose-300"
                          }`}
                        >
                          {tx.type === "income" ? t.incomeLabel : t.expenseLabel}
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                          {getCategoryLabel(tx.category, language)}
                        </td>
                        <td className="px-3.5 py-2.5 max-w-[200px] truncate text-slate-300">
                          {tx.note}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-nums whitespace-nowrap">
                          ${usd.toFixed(2)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-nums whitespace-nowrap">
                          {khr.toLocaleString()} ៛
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer Actions: Copy CSV + Direct Blob Download Link */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs font-mono-nums text-slate-400 truncate">
                {filename} · {transactions.length} {t.entriesCount}
              </span>

              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 450, damping: 25 }}
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/14 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{copied ? t.copiedCsv : t.copyCsv}</span>
                </motion.button>

                <motion.a
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 450, damping: 25 }}
                  href={blobUrl}
                  download={filename}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.downloadCsvDirect}</span>
                </motion.a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
