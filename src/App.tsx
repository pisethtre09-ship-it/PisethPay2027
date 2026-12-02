import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeftRight,
  Download,
  ExternalLink,
  Globe,
  Lock,
  Phone,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type {
  Currency,
  Language,
  MonthlyBudget,
  RecurringTemplate,
  SavingsGoal,
  Transaction,
} from "./types/finance";
import { TRANSLATIONS } from "./i18n/translations";
import {
  DEFAULT_EXCHANGE_RATE,
  DEFAULT_MONTHLY_BUDGET,
  DEFAULT_RECURRING_TEMPLATES,
  DEFAULT_SAVINGS_GOAL,
  SEED_TRANSACTIONS,
} from "./data/seedTransactions";
import {
  type CsvExportPayload,
  exportTransactionsToCsv,
  toUsd,
} from "./utils/currency";
import { AuroraBackground } from "./components/AuroraBackground";
import { BalanceCard3D } from "./components/BalanceCard3D";
import { MonthlyBudgetCard } from "./components/MonthlyBudgetCard";
import { SavingsGoalCard } from "./components/SavingsGoalCard";
import { AnalyticsCharts } from "./components/AnalyticsCharts";
import { TransactionList } from "./components/TransactionList";
import { TransactionModal } from "./components/TransactionModal";
import { EditTransactionModal } from "./components/EditTransactionModal";
import { AiAdvisorPanel } from "./components/AiAdvisorPanel";
import {
  AboutSupportSection,
  FACEBOOK_URL,
  SUPPORT_PHONES,
} from "./components/AboutSupportSection";
import { PinLockOverlay, PinSetupModal } from "./components/PinLockSystem";
import { SummaryCardModal } from "./components/SummaryCardModal";
import { CsvExportModal } from "./components/CsvExportModal";
import { IntroSplashScreen } from "./components/IntroSplashScreen";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { RecurringTemplatesCard } from "./components/RecurringTemplatesCard";
import { ShowcaseBentoSection } from "./components/ShowcaseBentoSection";

const STORAGE_KEYS = {
  transactions: "pisethpay_v1_transactions",
  recurringTemplates: "pisethpay_v1_recurring",
  savingsGoal: "pisethpay_v1_goal",
  monthlyBudget: "pisethpay_v1_monthly_budget",
  exchangeRate: "pisethpay_v1_rate",
  currency: "pisethpay_v1_currency",
  language: "pisethpay_v1_language",
  pinCode: "pisethpay_v1_pin",
} as const;

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    loadFromStorage<Language>(STORAGE_KEYS.language, "km")
  );
  const [displayCurrency, setDisplayCurrency] = useState<Currency>(() =>
    loadFromStorage<Currency>(STORAGE_KEYS.currency, "USD")
  );
  const [exchangeRate, setExchangeRate] = useState<number>(() =>
    loadFromStorage<number>(STORAGE_KEYS.exchangeRate, DEFAULT_EXCHANGE_RATE)
  );
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadFromStorage<Transaction[]>(STORAGE_KEYS.transactions, SEED_TRANSACTIONS)
  );
  const [recurringTemplates, setRecurringTemplates] = useState<RecurringTemplate[]>(() =>
    loadFromStorage<RecurringTemplate[]>(
      STORAGE_KEYS.recurringTemplates,
      DEFAULT_RECURRING_TEMPLATES
    )
  );
  const [savingsGoal, setSavingsGoal] = useState<SavingsGoal>(() =>
    loadFromStorage<SavingsGoal>(STORAGE_KEYS.savingsGoal, DEFAULT_SAVINGS_GOAL)
  );
  const [monthlyBudget, setMonthlyBudget] = useState<MonthlyBudget>(() =>
    loadFromStorage<MonthlyBudget>(STORAGE_KEYS.monthlyBudget, DEFAULT_MONTHLY_BUDGET)
  );
  const [storedPin, setStoredPin] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.pinCode, null)
  );
  const [isLocked, setIsLocked] = useState<boolean>(() =>
    Boolean(loadFromStorage<string | null>(STORAGE_KEYS.pinCode, null))
  );

  const [showIntro, setShowIntro] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [csvExportState, setCsvExportState] = useState<CsvExportPayload | null>(null);
  const [emptyExportNotice, setEmptyExportNotice] = useState(false);
  const [isEditingRate, setIsEditingRate] = useState(false);
  const [rateDraft, setRateDraft] = useState(String(exchangeRate));
  const [confirmReset, setConfirmReset] = useState(false);

  const t = TRANSLATIONS[language];

  // Auto-save state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savingsGoal, JSON.stringify(savingsGoal));
    } catch {
      // Ignore
    }
  }, [savingsGoal]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.monthlyBudget, JSON.stringify(monthlyBudget));
    } catch {
      // Ignore
    }
  }, [monthlyBudget]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.exchangeRate, JSON.stringify(exchangeRate));
    } catch {
      // Ignore
    }
  }, [exchangeRate]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(displayCurrency));
    } catch {
      // Ignore
    }
  }, [displayCurrency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
    } catch {
      // Ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      if (storedPin) {
        localStorage.setItem(STORAGE_KEYS.pinCode, JSON.stringify(storedPin));
      } else {
        localStorage.removeItem(STORAGE_KEYS.pinCode);
      }
    } catch {
      // Ignore
    }
  }, [storedPin]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.recurringTemplates,
        JSON.stringify(recurringTemplates)
      );
    } catch {
      // Ignore
    }
  }, [recurringTemplates]);

  const { incomeUsd, expenseUsd, balanceUsd, currentMonthExpenseUsd } = useMemo(() => {
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    let income = 0;
    let expense = 0;
    let monthExpense = 0;
    for (const tx of transactions) {
      const usd = toUsd(tx.amount, tx.currency, exchangeRate);
      if (tx.type === "income") {
        income += usd;
      } else {
        expense += usd;
        if (tx.date.startsWith(currentMonthPrefix)) {
          monthExpense += usd;
        }
      }
    }
    return {
      incomeUsd: income,
      expenseUsd: expense,
      balanceUsd: income - expense,
      currentMonthExpenseUsd: monthExpense,
    };
  }, [transactions, exchangeRate]);

  const handleAddTransactions = (newItems: Array<Omit<Transaction, "id" | "createdAt">>) => {
    const baseTime = Date.now();
    const entries: Transaction[] = newItems.map((newTx, index) => ({
      ...newTx,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `tx-${baseTime}-${index}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: baseTime + (newItems.length - index),
    }));
    setTransactions((prev) => [...entries, ...prev]);
  };

  const handleUpdateTransaction = (updated: Transaction) => {
    setTransactions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddTemplate = (tpl: Omit<RecurringTemplate, "id">) => {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setRecurringTemplates((prev) => [...prev, { ...tpl, id }]);
  };

  const handleDeleteTemplate = (id: string) => {
    setRecurringTemplates((prev) => prev.filter((item) => item.id !== id));
  };

  const handleExportCsvClick = () => {
    if (transactions.length === 0) {
      setEmptyExportNotice(true);
      window.setTimeout(() => setEmptyExportNotice(false), 4500);
      return;
    }
    setEmptyExportNotice(false);
    const payload = exportTransactionsToCsv(transactions, exchangeRate, language);
    setCsvExportState(payload);
  };

  const handleCloseCsvModal = () => {
    if (csvExportState?.blobUrl) {
      URL.revokeObjectURL(csvExportState.blobUrl);
    }
    setCsvExportState(null);
  };

  const handleSaveRate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(rateDraft);
    if (Number.isFinite(parsed) && parsed > 0) {
      setExchangeRate(Math.round(parsed));
    }
    setIsEditingRate(false);
  };

  const handleClearAll = () => {
    setTransactions([]);
    setConfirmReset(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <div className="relative min-h-screen text-slate-100">
      <AuroraBackground />

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#060913]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#overview"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navOverview}
            </a>
            <a
              href="#analytics"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAnalytics}
            </a>
            <a
              href="#transactions"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navTransactions}
            </a>
            <a
              href="#advisor"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAdvisor}
            </a>
            <a
              href="#about"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAbout}
            </a>
          </nav>

          {/* Zone 3: Install App & Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton language={language} />

            <motion.button
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t.addEntry}</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10"
      >
        {/* Hero Intro & Workspace Utility Toolbar */}
        <motion.section
          id="overview"
          variants={itemVariants}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Workspace Controls: Language, Currency, Exchange Rate, Export CSV, Clear */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Switcher */}
            <div className="flex items-center gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-white/10">
              <Globe className="ml-2 h-3.5 w-3.5 text-slate-400 shrink-0" />
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setLanguage("km")}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === "km"
                    ? "bg-white/15 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                ខ្មែរ
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setLanguage("en")}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === "en"
                    ? "bg-white/15 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                EN
              </motion.button>
            </div>

            {/* Currency Switcher */}
            <div className="flex items-center gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-white/10">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setDisplayCurrency("USD")}
                className={`rounded-lg px-3 py-1.5 text-xs font-mono-nums font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  displayCurrency === "USD"
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/35"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                USD $
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setDisplayCurrency("KHR")}
                className={`rounded-lg px-3 py-1.5 text-xs font-mono-nums font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  displayCurrency === "KHR"
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/35"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                KHR ៛
              </motion.button>
            </div>

            {/* Editable Exchange Rate */}
            {isEditingRate ? (
              <form
                onSubmit={handleSaveRate}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900/90 px-2.5 py-1 ring-1 ring-emerald-400/50"
              >
                <span className="text-xs font-mono-nums text-slate-400">1$ =</span>
                <input
                  type="number"
                  min="100"
                  step="50"
                  value={rateDraft}
                  onChange={(e) => setRateDraft(e.target.value)}
                  className="w-20 bg-transparent text-xs font-mono-nums text-white outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="rounded-md bg-emerald-500 px-2 py-1 text-xs font-semibold text-slate-950 cursor-pointer"
                >
                  OK
                </button>
              </form>
            ) : (
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  setRateDraft(String(exchangeRate));
                  setIsEditingRate(true);
                }}
                title={t.exchangeRateLabel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs font-mono-nums text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 text-sky-400" />
                <span>1$ = {exchangeRate.toLocaleString()}៛</span>
              </motion.button>
            )}

            {/* Export CSV / Excel (always clickable) */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="button"
              onClick={handleExportCsvClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.exportCsv}</span>
            </motion.button>

            {/* Save Summary Card (PNG / Print) */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="button"
              onClick={() => setIsSummaryModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Receipt className="h-3.5 w-3.5 text-sky-400" />
              <span>{t.saveSummary}</span>
            </motion.button>

            {/* 4-Digit PIN Security Lock Toggle */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              type="button"
              onClick={() => setIsPinModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                storedPin
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                  : "border-white/10 bg-slate-900/70 text-slate-200 hover:bg-white/10"
              }`}
            >
              {storedPin ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{storedPin ? t.pinLockedLabel : t.pinLockToggle}</span>
            </motion.button>

            {/* Clear All Data with inline confirm */}
            {transactions.length > 0 &&
              (confirmReset ? (
                <div className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs font-semibold text-rose-200 hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    {t.confirm}
                  </button>
                  <span className="text-rose-400/50">|</span>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-xs text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    {t.cancel}
                  </button>
                </div>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-400 hover:border-rose-500/30 hover:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.resetData}</span>
                </motion.button>
              ))}
          </div>
        </motion.section>

        {/* Empty CSV Export Warning Banner */}
        <AnimatePresence>
          {emptyExportNotice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/12 px-4 py-3 text-sm text-amber-200"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{t.noDataToExport}</span>
              </div>
              <button
                type="button"
                onClick={() => setEmptyExportNotice(false)}
                aria-label={t.cancel}
                className="rounded-lg p-1 text-amber-300/80 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Flagship 3D Balance Card */}
        <motion.section id="overview" variants={itemVariants}>
          <BalanceCard3D
            balanceUsd={balanceUsd}
            incomeUsd={incomeUsd}
            expenseUsd={expenseUsd}
            displayCurrency={displayCurrency}
            exchangeRate={exchangeRate}
            language={language}
            transactionCount={transactions.length}
          />
        </motion.section>

        {/* Monthly Budget Limit & Savings Goal Row */}
        <motion.section
          variants={itemVariants}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch"
        >
          <MonthlyBudgetCard
            budget={monthlyBudget}
            currentMonthExpenseUsd={currentMonthExpenseUsd}
            displayCurrency={displayCurrency}
            exchangeRate={exchangeRate}
            language={language}
            onUpdateBudget={setMonthlyBudget}
          />

          <SavingsGoalCard
            goal={savingsGoal}
            currentBalanceUsd={balanceUsd}
            displayCurrency={displayCurrency}
            exchangeRate={exchangeRate}
            language={language}
            onUpdateGoal={setSavingsGoal}
          />
        </motion.section>

        {/* Analytics Charts: Donut & Monthly Bar */}
        <motion.div variants={itemVariants}>
          <AnalyticsCharts
            transactions={transactions}
            displayCurrency={displayCurrency}
            exchangeRate={exchangeRate}
            language={language}
          />
        </motion.div>

        {/* Quick Monthly Recurring Templates */}
        <motion.div id="recurring" variants={itemVariants}>
          <RecurringTemplatesCard
            templates={recurringTemplates}
            language={language}
            defaultCurrency={displayCurrency}
            onOneTapLog={(tx) => handleAddTransactions([tx])}
            onAddTemplate={handleAddTemplate}
            onDeleteTemplate={handleDeleteTemplate}
          />
        </motion.div>

        {/* Transaction Ledger */}
        <motion.div variants={itemVariants}>
          <TransactionList
            transactions={transactions}
            displayCurrency={displayCurrency}
            exchangeRate={exchangeRate}
            language={language}
            onEdit={(tx) => setEditingTransaction(tx)}
            onDelete={handleDeleteTransaction}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onRestoreSample={() => setTransactions(SEED_TRANSACTIONS)}
          />
        </motion.div>

        {/* AI Financial Advisor */}
        <motion.div id="advisor" variants={itemVariants}>
          <AiAdvisorPanel
            transactions={transactions}
            incomeUsd={incomeUsd}
            expenseUsd={expenseUsd}
            balanceUsd={balanceUsd}
            savingsGoal={savingsGoal}
            displayCurrency={displayCurrency}
            exchangeRate={exchangeRate}
            language={language}
          />
        </motion.div>

        {/* Scroll-Driven 3D Smart Card & HONOR-Style Bento Grid Showcase */}
        <ShowcaseBentoSection
          balanceUsd={balanceUsd}
          displayCurrency={displayCurrency}
          exchangeRate={exchangeRate}
          language={language}
          hasPinLock={Boolean(storedPin)}
          onOpenPinSettings={() => setIsPinModalOpen(true)}
        />

        {/* About & Customer Support */}
        <motion.div variants={itemVariants}>
          <AboutSupportSection language={language} />
        </motion.div>
      </motion.main>

      {/* Footer with Support & Copyright */}
      <footer className="border-t border-white/10 bg-[#060913]/65 py-8 text-xs text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl leading-relaxed text-slate-300">
              {t.supportMessage}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              {SUPPORT_PHONES.map((phone) => (
                <a
                  key={phone.href}
                  href={phone.href}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-3 py-1.5 font-mono-nums text-emerald-300 hover:border-emerald-400/50 hover:text-emerald-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{phone.display}</span>
                </a>
              ))}

              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-3 py-1.5 font-semibold text-white hover:bg-[#166FE5] transition-colors whitespace-nowrap shrink-0"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" />
                </svg>
                <span>{t.facebookChannelLabel}</span>
                <ExternalLink className="h-3 w-3 opacity-85" />
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/8 pt-4 sm:flex-row sm:items-center sm:justify-between text-slate-500">
            <span>PisethPay · {t.footerNote}</span>
            <span className="font-medium text-slate-300">
              All right Reserved MadeBy: TryPiseth.LLC
            </span>
          </div>
        </div>
      </footer>

      {/* Record Transaction Modal */}
      <TransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddTransactions}
        defaultCurrency={displayCurrency}
        exchangeRate={exchangeRate}
        language={language}
      />

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleUpdateTransaction}
        exchangeRate={exchangeRate}
        language={language}
      />

      {/* Download / Print Summary Card Modal */}
      <SummaryCardModal
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        transactions={transactions}
        balanceUsd={balanceUsd}
        incomeUsd={incomeUsd}
        expenseUsd={expenseUsd}
        displayCurrency={displayCurrency}
        exchangeRate={exchangeRate}
        language={language}
      />

      {/* PIN Setup / Manage Modal */}
      <PinSetupModal
        isOpen={isPinModalOpen}
        hasPin={Boolean(storedPin)}
        storedPin={storedPin}
        language={language}
        onClose={() => setIsPinModalOpen(false)}
        onSavePin={(pin) => setStoredPin(pin)}
        onDisablePin={() => {
          setStoredPin(null);
          setIsLocked(false);
        }}
        onLockNow={() => setIsLocked(true)}
      />

      {/* CSV Preview, Copy & Direct Download Modal */}
      <CsvExportModal
        isOpen={Boolean(csvExportState)}
        onClose={handleCloseCsvModal}
        csvContent={csvExportState?.csvContent ?? ""}
        filename={csvExportState?.filename ?? "PisethPay-Report.csv"}
        blobUrl={csvExportState?.blobUrl ?? ""}
        transactions={transactions}
        exchangeRate={exchangeRate}
        language={language}
      />

      {/* Fullscreen 4-Digit PIN Lock Overlay (waits until intro finishes) */}
      <PinLockOverlay
        isLocked={!showIntro && Boolean(storedPin) && isLocked}
        storedPin={storedPin ?? ""}
        language={language}
        onUnlock={() => setIsLocked(false)}
        onResetPin={() => {
          setStoredPin(null);
          setIsLocked(false);
        }}
      />

      {/* PlayStation-inspired Cinematic Intro Splash Screen */}
      <IntroSplashScreen
        isOpen={showIntro}
        language={language}
        onComplete={() => setShowIntro(false)}
      />

      {/* PWA Offline Connectivity Indicator */}
      <OfflineIndicator language={language} />
    </div>
  );
}
