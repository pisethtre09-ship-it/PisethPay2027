import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  RefreshCw,
  Send,
  TrendingUp,
} from "lucide-react";
import type {
  AdvisorReport,
  Currency,
  Language,
  SavingsGoal,
  Transaction,
} from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";
import {
  answerFinancialQuestion,
  generateLocalFinancialReport,
} from "../utils/financialAdvisorEngine";

interface AiAdvisorPanelProps {
  transactions: Transaction[];
  incomeUsd: number;
  expenseUsd: number;
  balanceUsd: number;
  savingsGoal: SavingsGoal;
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const QUICK_PROMPTS: Record<Language, string[]> = {
  km: [
    "តើខ្ញុំចំណាយអស់ប៉ុន្មាន?",
    "គួរសន្សំប៉ុន្មាន?",
    "វិភាគការចំណាយ",
  ],
  en: [
    "How much did I spend?",
    "How much should I save?",
    "Analyze my spending",
  ],
};

function useTypedText(fullText: string, speedMs = 14) {
  const prefersReduced = useReducedMotion();
  const [typed, setTyped] = useState(fullText);

  useEffect(() => {
    if (prefersReduced || !fullText) {
      setTyped(fullText);
      return;
    }

    setTyped("");
    let index = 0;
    const step = Math.max(1, Math.ceil(fullText.length / 85));

    const timer = window.setInterval(() => {
      index = Math.min(fullText.length, index + step);
      setTyped(fullText.slice(0, index));
      if (index >= fullText.length) {
        window.clearInterval(timer);
      }
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [fullText, speedMs, prefersReduced]);

  return typed;
}

function TypedChatBubble({ text }: { text: string }) {
  const display = useTypedText(text, 16);
  return <span>{display}</span>;
}

export function AiAdvisorPanel({
  transactions,
  incomeUsd,
  expenseUsd,
  balanceUsd,
  savingsGoal,
  displayCurrency,
  exchangeRate,
  language,
}: AiAdvisorPanelProps) {
  const t = TRANSLATIONS[language];
  const [report, setReport] = useState<AdvisorReport | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [question, setQuestion] = useState("");
  const [adviceLang, setAdviceLang] = useState<Language>(language);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [reportSeed, setReportSeed] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setAdviceLang(language);
  }, [language]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const typedHeadline = useTypedText(
    report ? `${report.headline}` : "",
    14
  );
  const typedSummary = useTypedText(
    report ? `${report.summary}` : "",
    12
  );
  const typedInsight = useTypedText(
    report ? `${report.topInsight}` : "",
    12
  );

  const runAnalysis = (targetLang: Language = adviceLang) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setAnalyzing(true);
    setReport(null);

    timerRef.current = window.setTimeout(() => {
      const nextReport = generateLocalFinancialReport({
        transactions,
        incomeUsd,
        expenseUsd,
        balanceUsd,
        savingsGoal,
        displayCurrency,
        exchangeRate,
        language: targetLang,
      });
      setReport(nextReport);
      setReportSeed((s) => s + 1);
      setAnalyzing(false);
    }, 360);
  };

  const submitQuestion = (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const replyText = answerFinancialQuestion(trimmed, {
      transactions,
      incomeUsd,
      expenseUsd,
      balanceUsd,
      savingsGoal,
      displayCurrency,
      exchangeRate,
      language: adviceLang,
    });

    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: replyText,
    };

    setChatHistory((prev) => [...prev.slice(-6), userMsg, botMsg]);
    setQuestion("");
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuestion(question);
  };

  const renderHealthIndicator = (status: AdvisorReport["healthStatus"]) => {
    if (status === "healthy") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>{t.healthHealthy}</span>
        </span>
      );
    }
    if (status === "critical") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300">
          <AlertTriangle className="h-4 w-4" />
          <span>{t.healthCritical}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
        <AlertTriangle className="h-4 w-4" />
        <span>{t.healthCaution}</span>
      </span>
    );
  };

  return (
    <section id="advisor" className="glass-surface rounded-3xl p-6 sm:p-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">{t.advisorTitle}</h2>
            <p className="mt-0.5 text-xs text-slate-400">{t.advisorSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Advice Language Selector */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-950/70 p-1 ring-1 ring-white/10">
            <button
              type="button"
              onClick={() => {
                setAdviceLang("km");
                if (report) runAnalysis("km");
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                adviceLang === "km"
                  ? "bg-white/15 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              ភាសាខ្មែរ
            </button>
            <button
              type="button"
              onClick={() => {
                setAdviceLang("en");
                if (report) runAnalysis("en");
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                adviceLang === "en"
                  ? "bg-white/15 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              English
            </button>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
            type="button"
            disabled={analyzing}
            onClick={() => runAnalysis(adviceLang)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${analyzing ? "animate-spin" : ""}`} />
            <span>{analyzing ? t.analyzing : t.analyzeNow}</span>
          </motion.button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {analyzing && (
        <div className="mt-6 space-y-4">
          <div className="h-5 w-2/5 rounded-lg bg-white/8" />
          <div className="h-16 w-full rounded-xl bg-white/6" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="h-24 rounded-xl bg-white/6" />
            <div className="h-24 rounded-xl bg-white/6" />
            <div className="h-24 rounded-xl bg-white/6" />
          </div>
        </div>
      )}

      {/* Report Content with Typing Animation */}
      {!analyzing && report && (
        <motion.div
          key={reportSeed}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            {renderHealthIndicator(report.healthStatus)}
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-nums">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.projectedSavings}:</span>
              <span className="font-semibold text-emerald-300">
                {report.projectedMonthlySavings}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white">{typedHeadline}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{typedSummary}</p>
          </div>

          <div className="border-t border-white/10 pt-4">
            <div className="text-xs font-medium text-sky-300">{t.keyInsight}</div>
            <p className="mt-1 text-sm leading-relaxed text-slate-200">{typedInsight}</p>
          </div>

          <div className="border-t border-white/10 pt-5">
            <div className="mb-3 text-xs font-medium text-emerald-300">{t.actionPlan}</div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {report.actionSteps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 * (index + 1), duration: 0.3 }}
                  className="rounded-2xl border border-white/8 bg-slate-950/45 p-4"
                >
                  <div className="text-xs font-mono-nums text-emerald-400">
                    0{index + 1}.
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{step}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Initial Empty Prompt */}
      {!analyzing && !report && chatHistory.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-white/12 bg-slate-950/35 px-5 py-7 text-center text-sm text-slate-300">
          {t.advisorEmptyPrompt}
        </div>
      )}

      {/* Interactive Chat History */}
      {chatHistory.length > 0 && (
        <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
          <AnimatePresence initial={false}>
            {chatHistory.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-emerald-500/18 text-emerald-100 ring-1 ring-emerald-400/30"
                      : "bg-slate-950/65 text-slate-200 ring-1 ring-white/10"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <TypedChatBubble text={msg.text} />
                  ) : (
                    msg.text
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Quick Prompt Suggestions + Interactive Chat Input */}
      <div className="mt-6 space-y-3">
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS[adviceLang].map((prompt) => (
            <motion.button
              key={prompt}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => submitQuestion(prompt)}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 hover:border-emerald-400/45 hover:bg-emerald-500/12 hover:text-emerald-200 transition-colors cursor-pointer"
            >
              {prompt}
            </motion.button>
          ))}
        </div>

        <form onSubmit={handleAskSubmit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.askPlaceholder}
            className="flex-1 rounded-xl border border-white/12 bg-slate-950/70 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
          />
          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
            type="submit"
            disabled={!question.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/14 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>{t.askButton}</span>
          </motion.button>
        </form>
      </div>
    </section>
  );
}
