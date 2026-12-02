import type { Currency, Language, Transaction } from "../types/finance";
import { getCategoryLabel } from "../i18n/translations";

export function toUsd(amount: number, currency: Currency, exchangeRate: number): number {
  if (currency === "USD") return amount;
  return exchangeRate > 0 ? amount / exchangeRate : amount / 4000;
}

export function fromUsd(amountUsd: number, targetCurrency: Currency, exchangeRate: number): number {
  if (targetCurrency === "USD") return amountUsd;
  return amountUsd * (exchangeRate > 0 ? exchangeRate : 4000);
}

export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency,
  exchangeRate: number
): number {
  if (from === to) return amount;
  const usd = toUsd(amount, from, exchangeRate);
  return fromUsd(usd, to, exchangeRate);
}

export function formatMoney(amount: number, currency: Currency): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === "USD") {
    const abs = Math.abs(safe);
    const formatted = abs.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return safe < 0 ? `-$${formatted}` : `$${formatted}`;
  }

  const rounded = Math.round(safe);
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString("en-US");
  return rounded < 0 ? `-${formatted} ៛` : `${formatted} ៛`;
}

export interface CsvExportPayload {
  csvContent: string;
  filename: string;
  blobUrl: string;
}

export function buildTransactionsCsv(
  transactions: Transaction[],
  exchangeRate: number,
  lang: Language
): { csvContent: string; filename: string } {
  const headers = [
    "Date",
    "Type",
    "Category",
    "Note",
    "Original Amount",
    "Original Currency",
    "USD Equivalent",
    "KHR Equivalent",
  ];

  const rows = transactions.map((tx) => {
    const usd = toUsd(tx.amount, tx.currency, exchangeRate);
    const khr = Math.round(fromUsd(usd, "KHR", exchangeRate));
    const escapeCell = (val: string | number) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    return [
      escapeCell(tx.date),
      escapeCell(tx.type === "income" ? "Income" : "Expense"),
      escapeCell(getCategoryLabel(tx.category, lang)),
      escapeCell(tx.note),
      escapeCell(tx.amount),
      escapeCell(tx.currency),
      escapeCell(usd.toFixed(2)),
      escapeCell(khr),
    ].join(",");
  });

  // UTF-8 BOM ensures Microsoft Excel opens Khmer Unicode cleanly
  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
  const today = new Date().toISOString().slice(0, 10);
  const filename = `PisethPay-Report-${today}.csv`;

  return { csvContent, filename };
}

export function exportTransactionsToCsv(
  transactions: Transaction[],
  exchangeRate: number,
  lang: Language
): CsvExportPayload {
  const { csvContent, filename } = buildTransactionsCsv(transactions, exchangeRate, lang);
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const blobUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    // Fallback handled by modal direct download link and Copy CSV
  }

  return { csvContent, filename, blobUrl };
}
