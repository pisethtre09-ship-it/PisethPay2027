import { useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, Receipt, X } from "lucide-react";
import type { Currency, Language, Transaction } from "../types/finance";
import { TRANSLATIONS, getCategoryColor, getCategoryLabel } from "../i18n/translations";
import { formatMoney, fromUsd, toUsd } from "../utils/currency";

interface SummaryCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  balanceUsd: number;
  incomeUsd: number;
  expenseUsd: number;
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function SummaryCardModal({
  isOpen,
  onClose,
  transactions,
  balanceUsd,
  incomeUsd,
  expenseUsd,
  displayCurrency,
  exchangeRate,
  language,
}: SummaryCardModalProps) {
  const t = TRANSLATIONS[language];
  const todayStr = new Date().toISOString().slice(0, 10);
  const secondaryCurrency: Currency = displayCurrency === "USD" ? "KHR" : "USD";

  const balanceDisplay = formatMoney(
    fromUsd(balanceUsd, displayCurrency, exchangeRate),
    displayCurrency
  );
  const balanceSecondary = formatMoney(
    fromUsd(balanceUsd, secondaryCurrency, exchangeRate),
    secondaryCurrency
  );
  const incomeDisplay = formatMoney(
    fromUsd(incomeUsd, displayCurrency, exchangeRate),
    displayCurrency
  );
  const expenseDisplay = formatMoney(
    fromUsd(expenseUsd, displayCurrency, exchangeRate),
    displayCurrency
  );
  const savingsRate = incomeUsd > 0 ? Math.max(0, ((incomeUsd - expenseUsd) / incomeUsd) * 100) : 0;

  const topExpenses = useMemo(() => {
    const map = new Map<string, { rawCategory: string; usd: number }>();
    for (const tx of transactions) {
      if (tx.type !== "expense") continue;
      const label = getCategoryLabel(tx.category, language);
      const usd = toUsd(tx.amount, tx.currency, exchangeRate);
      const existing = map.get(label);
      if (existing) existing.usd += usd;
      else map.set(label, { rawCategory: tx.category, usd });
    }
    return Array.from(map.entries())
      .map(([label, val]) => ({
        label,
        usd: val.usd,
        formatted: formatMoney(fromUsd(val.usd, displayCurrency, exchangeRate), displayCurrency),
        percent: expenseUsd > 0 ? (val.usd / expenseUsd) * 100 : 0,
        color: getCategoryColor(val.rawCategory),
      }))
      .sort((a, b) => b.usd - a.usd)
      .slice(0, 3);
  }, [transactions, exchangeRate, displayCurrency, expenseUsd, language]);

  const handleDownloadPng = () => {
    const width = 1040;
    const height = 1180;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background obsidian gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#060913");
    bgGrad.addColorStop(0.5, "#0d162c");
    bgGrad.addColorStop(1, "#07101f");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle aurora glow
    const glow1 = ctx.createRadialGradient(220, 180, 20, 220, 180, 460);
    glow1.addColorStop(0, "rgba(16, 185, 129, 0.22)");
    glow1.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, width, height);

    const glow2 = ctx.createRadialGradient(840, 960, 20, 840, 960, 420);
    glow2.addColorStop(0, "rgba(56, 189, 248, 0.16)");
    glow2.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, width, height);

    // Inner Card Frame
    drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 42);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.stroke();

    // Brand & Date Header
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 44px "Plus Jakarta Sans", "Kantumruy Pro", sans-serif';
    ctx.fillText("PisethPay", 112, 146);

    ctx.fillStyle = "#94a3b8";
    ctx.font = '500 22px "DM Sans", "Kantumruy Pro", sans-serif';
    ctx.fillText(t.summaryCardTitle, 112, 184);

    ctx.textAlign = "right";
    ctx.fillStyle = "#94a3b8";
    ctx.font = '500 20px "DM Sans", "Kantumruy Pro", sans-serif';
    ctx.fillText(t.summaryStatementDate, width - 112, 142);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText(todayStr, width - 112, 180);
    ctx.textAlign = "left";

    // Divider
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(112, 224);
    ctx.lineTo(width - 112, 224);
    ctx.stroke();

    // Total Balance Section
    ctx.fillStyle = "#94a3b8";
    ctx.font = '600 24px "DM Sans", "Kantumruy Pro", sans-serif';
    ctx.fillText(t.totalBalance, 112, 290);

    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 68px "JetBrains Mono", "Kantumruy Pro", monospace';
    ctx.fillText(balanceDisplay, 112, 372);

    ctx.fillStyle = "#34d399";
    ctx.font = '500 24px "JetBrains Mono", "Kantumruy Pro", monospace';
    ctx.fillText(`${t.equivalent}: ${balanceSecondary}`, 112, 420);

    // Income & Expense Boxes
    const boxY = 474;
    const boxW = (width - 224 - 28) / 2;
    const boxH = 160;

    drawRoundedRect(ctx, 112, boxY, boxW, boxH, 24);
    ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = '500 22px "DM Sans", "Kantumruy Pro", sans-serif';
    ctx.fillText(t.totalIncome, 144, boxY + 52);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = 'bold 38px "JetBrains Mono", monospace';
    ctx.fillText(incomeDisplay, 144, boxY + 112);

    const box2X = 112 + boxW + 28;
    drawRoundedRect(ctx, box2X, boxY, boxW, boxH, 24);
    ctx.fillStyle = "rgba(244, 63, 94, 0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 63, 94, 0.25)";
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = '500 22px "DM Sans", "Kantumruy Pro", sans-serif';
    ctx.fillText(t.totalExpense, box2X + 32, boxY + 52);
    ctx.fillStyle = "#fda4af";
    ctx.font = 'bold 38px "JetBrains Mono", monospace';
    ctx.fillText(expenseDisplay, box2X + 32, boxY + 112);

    // Top Expenses
    ctx.fillStyle = "#cbd5e1";
    ctx.font = '600 24px "DM Sans", "Kantumruy Pro", sans-serif';
    ctx.fillText(t.topExpensesLabel, 112, 706);

    if (topExpenses.length === 0) {
      ctx.fillStyle = "#64748b";
      ctx.font = '400 22px "DM Sans", "Kantumruy Pro", sans-serif';
      ctx.fillText(t.noExpenseData, 112, 760);
    } else {
      topExpenses.forEach((item, idx) => {
        const y = 758 + idx * 82;
        ctx.fillStyle = item.color;
        drawRoundedRect(ctx, 112, y - 16, 14, 14, 4);
        ctx.fill();

        ctx.fillStyle = "#f1f5f9";
        ctx.font = '500 24px "DM Sans", "Kantumruy Pro", sans-serif';
        ctx.fillText(item.label, 144, y);

        ctx.textAlign = "right";
        ctx.fillStyle = "#e2e8f0";
        ctx.font = '600 24px "JetBrains Mono", monospace';
        ctx.fillText(`${item.formatted} (${item.percent.toFixed(0)}%)`, width - 112, y);
        ctx.textAlign = "left";

        // Progress track
        drawRoundedRect(ctx, 112, y + 18, width - 224, 10, 5);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fill();

        const barW = Math.max(16, ((width - 224) * item.percent) / 100);
        drawRoundedRect(ctx, 112, y + 18, barW, 10, 5);
        ctx.fillStyle = item.color;
        ctx.fill();
      });
    }

    // Footer Metadata
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.moveTo(112, height - 154);
    ctx.lineTo(width - 112, height - 154);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = '500 20px "JetBrains Mono", sans-serif';
    ctx.fillText(
      `1 USD = ${exchangeRate.toLocaleString()} KHR · ${t.savingsRate} ${savingsRate.toFixed(1)}%`,
      112,
      height - 106
    );

    ctx.textAlign = "right";
    ctx.fillStyle = "#cbd5e1";
    ctx.font = '600 20px "DM Sans", sans-serif';
    ctx.fillText("MadeBy: TryPiseth.LLC", width - 112, height - 106);

    const link = document.createElement("a");
    link.download = `PisethPay-Summary-${todayStr}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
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
            className="glass-surface-elevated relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-7"
          >
            {/* Modal Toolbar */}
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Receipt className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-semibold text-white">{t.summaryCardTitle}</h2>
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

            {/* Designed Receipt / Summary Card Preview */}
            <div
              id="pisethpay-summary-printable"
              className="mt-5 rounded-2xl border border-white/15 bg-gradient-to-br from-[#0f172a] via-[#0b1325] to-[#060913] p-6 text-slate-100 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <div className="font-display text-2xl font-bold tracking-tight text-white">
                    PisethPay
                  </div>
                  <div className="text-xs text-slate-400">{t.summaryCardTitle}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-slate-400">{t.summaryStatementDate}</div>
                  <div className="mt-0.5 text-sm font-mono-nums font-semibold text-slate-200">
                    {todayStr}
                  </div>
                </div>
              </div>

              {/* Balance */}
              <div className="py-5 border-b border-white/10">
                <div className="text-xs text-slate-400">{t.totalBalance}</div>
                <div className="mt-1 text-3xl font-bold text-white font-mono-nums">
                  {balanceDisplay}
                </div>
                <div className="mt-1 text-xs text-emerald-300 font-mono-nums">
                  {t.equivalent}: {balanceSecondary}
                </div>
              </div>

              {/* Income & Expense */}
              <div className="grid grid-cols-2 gap-4 py-4 border-b border-white/10">
                <div>
                  <div className="text-xs text-slate-400">{t.totalIncome}</div>
                  <div className="mt-1 text-lg font-semibold text-emerald-300 font-mono-nums">
                    {incomeDisplay}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">{t.totalExpense}</div>
                  <div className="mt-1 text-lg font-semibold text-rose-300 font-mono-nums">
                    {expenseDisplay}
                  </div>
                </div>
              </div>

              {/* Top Categories */}
              <div className="py-4">
                <div className="mb-3 text-xs font-medium text-slate-300">
                  {t.topExpensesLabel}
                </div>
                {topExpenses.length === 0 ? (
                  <p className="text-xs text-slate-500">{t.noExpenseData}</p>
                ) : (
                  <div className="space-y-2.5">
                    {topExpenses.map((item) => (
                      <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-200 truncate">{item.label}</span>
                          <span className="font-mono-nums text-slate-300">
                            {item.formatted} ({item.percent.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, item.percent)}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Receipt Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400 font-mono-nums">
                <span>
                  1$ = {exchangeRate.toLocaleString()}៛ · {t.savingsRate}{" "}
                  {savingsRate.toFixed(1)}%
                </span>
                <span className="font-sans text-slate-300">MadeBy: TryPiseth.LLC</span>
              </div>
            </div>

            {/* Download PNG Button */}
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{t.downloadPng}</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
