import type {
  AdvisorReport,
  Currency,
  Language,
  SavingsGoal,
  Transaction,
} from "../types/finance";
import { getCategoryLabel } from "../i18n/translations";
import { formatMoney, fromUsd, toUsd } from "./currency";

export interface FinancialAnalysisInput {
  transactions: Transaction[];
  incomeUsd: number;
  expenseUsd: number;
  balanceUsd: number;
  savingsGoal: SavingsGoal;
  displayCurrency: Currency;
  exchangeRate: number;
  language: Language;
}

function formatDual(amountUsd: number, primary: Currency, rate: number): string {
  const primaryVal = formatMoney(fromUsd(amountUsd, primary, rate), primary);
  const secondary: Currency = primary === "USD" ? "KHR" : "USD";
  const secondaryVal = formatMoney(fromUsd(amountUsd, secondary, rate), secondary);
  return `${primaryVal} (${secondaryVal})`;
}

export function generateLocalFinancialReport(input: FinancialAnalysisInput): AdvisorReport {
  const {
    transactions,
    incomeUsd,
    expenseUsd,
    balanceUsd,
    savingsGoal,
    displayCurrency,
    exchangeRate,
    language,
  } = input;

  const isKm = language === "km";

  // Group expenses and incomes by category
  const expenseMap = new Map<string, number>();
  const incomeMap = new Map<string, number>();
  let largestExpense: { note: string; amountUsd: number; category: string } | null = null;

  for (const tx of transactions) {
    const usd = toUsd(tx.amount, tx.currency, exchangeRate);
    const label = getCategoryLabel(tx.category, language);
    if (tx.type === "expense") {
      expenseMap.set(label, (expenseMap.get(label) ?? 0) + usd);
      if (!largestExpense || usd > largestExpense.amountUsd) {
        largestExpense = { note: tx.note, amountUsd: usd, category: label };
      }
    } else {
      incomeMap.set(label, (incomeMap.get(label) ?? 0) + usd);
    }
  }

  const sortedExpenses = Array.from(expenseMap.entries())
    .map(([label, amountUsd]) => ({
      label,
      amountUsd,
      percent: expenseUsd > 0 ? (amountUsd / expenseUsd) * 100 : 0,
    }))
    .sort((a, b) => b.amountUsd - a.amountUsd);

  const topExpense = sortedExpenses[0] ?? null;
  const secondExpense = sortedExpenses[1] ?? null;

  const sortedIncomes = Array.from(incomeMap.entries())
    .map(([label, amountUsd]) => ({ label, amountUsd }))
    .sort((a, b) => b.amountUsd - a.amountUsd);
  const topIncome = sortedIncomes[0] ?? null;

  const savingsRate = incomeUsd > 0 ? ((incomeUsd - expenseUsd) / incomeUsd) * 100 : 0;
  const goalTargetUsd = Math.max(1, savingsGoal.targetAmountUsd);
  const savedUsd = Math.max(0, balanceUsd);
  const goalProgress = Math.min(100, (savedUsd / goalTargetUsd) * 100);
  const remainingGoalUsd = Math.max(0, goalTargetUsd - savedUsd);

  // Empty data case
  if (transactions.length === 0) {
    return {
      healthStatus: "caution",
      headline: isKm
        ? "មិនទាន់មានទិន្នន័យគ្រប់គ្រាន់សម្រាប់វិភាគនៅឡើយទេ"
        : "No transaction data recorded yet",
      summary: isKm
        ? "សូមកត់ត្រាចំណូល ឬចំណាយយ៉ាងហោចណាស់ ១ ប្រតិបត្តិការ ដើម្បីឱ្យប្រព័ន្ធគណនាសមតុល្យ អត្រាសន្សំ និងបង្ហាញផែនការសន្សំជាក់លាក់ជូនអ្នក។"
        : "Log at least one income or expense entry so the analysis engine can calculate your cashflow ratio, top spending category, and personalized savings plan.",
      topInsight: isKm
        ? `គោលដៅសន្សំបច្ចុប្បន្ន "${savingsGoal.title}" ត្រូវការ ${formatDual(goalTargetUsd, displayCurrency, exchangeRate)}។`
        : `Your active goal "${savingsGoal.title}" targets ${formatDual(goalTargetUsd, displayCurrency, exchangeRate)}.`,
      projectedMonthlySavings: formatDual(goalTargetUsd * 0.15, displayCurrency, exchangeRate),
      actionSteps: isKm
        ? [
            "ចុចប៊ូតុង '+ កត់ត្រាថ្មី' ដើម្បីបញ្ចូលប្រាក់ខែ ឬចំណូលដំបូងរបស់អ្នក។",
            "កត់ត្រាចំណាយប្រចាំថ្ងៃតូចៗដូចជា កាហ្វេ អាហារ និងការធ្វើដំណើរ ដើម្បីរកឃើញការចំណាយលាក់មុខ។",
            "កំណត់គោលដៅសន្សំប្រចាំខែយ៉ាងតិច ២០% នៃចំណូលសរុប។",
          ]
        : [
            "Tap 'Add Entry' to record your monthly salary or starting income.",
            "Log daily recurring expenses like coffee, meals, and commute to reveal hidden leaks.",
            "Aim to set aside at least 20% of your monthly income toward your savings goal.",
          ],
    };
  }

  // Health classification
  let healthStatus: AdvisorReport["healthStatus"] = "healthy";
  if (balanceUsd < 0 || expenseUsd > incomeUsd) {
    healthStatus = "critical";
  } else if (savingsRate < 20) {
    healthStatus = "caution";
  }

  // Recommended monthly savings potential:
  // Either 20% of income or current positive net + 15% trim on top expense
  const trimPotentialUsd = topExpense ? topExpense.amountUsd * 0.15 : 0;
  const recommendedSavingsUsd =
    incomeUsd > 0
      ? Math.max(incomeUsd * 0.2, Math.max(0, balanceUsd) + trimPotentialUsd)
      : trimPotentialUsd;

  const monthsToGoal =
    remainingGoalUsd > 0 && recommendedSavingsUsd > 0
      ? Math.ceil(remainingGoalUsd / recommendedSavingsUsd)
      : 0;

  // Headline
  const headline = isKm
    ? healthStatus === "healthy"
      ? `សុខភាពហិរញ្ញវត្ថុល្អប្រសើរ — អ្នកសន្សំបាន ${savingsRate.toFixed(1)}% នៃចំណូល`
      : healthStatus === "caution"
        ? `គួរប្រុងប្រយ័ត្ន — អត្រាសន្សំបច្ចុប្បន្នមាន ${Math.max(0, savingsRate).toFixed(1)}%`
        : "ប្រកាសអាសន្ន — ចំណាយសរុបកំពុងលើសចំណូល"
    : healthStatus === "healthy"
      ? `Healthy cashflow — you are retaining ${savingsRate.toFixed(1)}% of income`
      : healthStatus === "caution"
        ? `Watch your margin — current savings rate is ${Math.max(0, savingsRate).toFixed(1)}%`
        : "Overspending alert — expenses currently exceed total income";

  // Summary
  const summary = isKm
    ? `ក្នុងកំណត់ត្រាចំនួន ${transactions.length} ប្រតិបត្តិការ អ្នកមានចំណូលសរុប ${formatDual(incomeUsd, displayCurrency, exchangeRate)} និងចំណាយសរុប ${formatDual(expenseUsd, displayCurrency, exchangeRate)} ដោយនៅសល់សមតុល្យ ${formatDual(balanceUsd, displayCurrency, exchangeRate)}។ គោលដៅសន្សំ "${savingsGoal.title}" សម្រេចបាន ${goalProgress.toFixed(1)}% ហើយ${remainingGoalUsd > 0 ? ` (នៅខ្វះ ${formatDual(remainingGoalUsd, displayCurrency, exchangeRate)})` : " (សម្រេចគោលដៅហើយ!)"}។`
    : `Across ${transactions.length} recorded entries, your total income is ${formatDual(incomeUsd, displayCurrency, exchangeRate)} and total expenses are ${formatDual(expenseUsd, displayCurrency, exchangeRate)}, leaving a net balance of ${formatDual(balanceUsd, displayCurrency, exchangeRate)}. Your "${savingsGoal.title}" goal is ${goalProgress.toFixed(1)}% complete${remainingGoalUsd > 0 ? ` (${formatDual(remainingGoalUsd, displayCurrency, exchangeRate)} remaining)` : " (Goal reached!)"}.`;

  // Top Insight
  let topInsight = "";
  if (topExpense) {
    topInsight = isKm
      ? `ប្រភេទ "${topExpense.label}" គឺជាចំណាយធំជាងគេបំផុត ស្មើនឹង ${topExpense.percent.toFixed(1)}% នៃចំណាយសរុប (${formatDual(topExpense.amountUsd, displayCurrency, exchangeRate)})${
          secondExpense
            ? ` បន្ទាប់មកគឺ "${secondExpense.label}" (${secondExpense.percent.toFixed(1)}%)`
            : ""
        }។${
          largestExpense
            ? ` ចំណាយតែមួយលើកធំបំផុតគឺ "${largestExpense.note}" (${formatDual(largestExpense.amountUsd, displayCurrency, exchangeRate)})។`
            : ""
        }`
      : `"${topExpense.label}" is your largest expense category at ${topExpense.percent.toFixed(1)}% of total spending (${formatDual(topExpense.amountUsd, displayCurrency, exchangeRate)})${
          secondExpense
            ? `, followed by "${secondExpense.label}" (${secondExpense.percent.toFixed(1)}%)`
            : ""
        }.${
          largestExpense
            ? ` Your single largest outlay was "${largestExpense.note}" (${formatDual(largestExpense.amountUsd, displayCurrency, exchangeRate)}).`
            : ""
        }`;
  } else {
    topInsight = isKm
      ? `ប្រភពចំណូលចម្បងរបស់អ្នកគឺ "${topIncome?.label ?? "ចំណូល"}" ដោយមិនទាន់មានកំណត់ត្រាចំណាយណាមួយនៅឡើយទេ។`
      : `Your primary income source is "${topIncome?.label ?? "Income"}", with zero expense outlays recorded so far.`;
  }

  // 3 Concrete Action Steps
  const actionSteps: string[] = isKm
    ? [
        topExpense
          ? `កាត់បន្ថយចំណាយលើ "${topExpense.label}" ចំនួន ១៥% ដើម្បីសន្សំបន្ថែមប្រហែល ${formatDual(trimPotentialUsd, displayCurrency, exchangeRate)} ភ្លាមៗ។`
          : "កំណត់ថវិកាប្រចាំសប្តាហ៍សម្រាប់អាហារ និងការធ្វើដំណើរ មុនពេលចាប់ផ្តើមចាយវាយ។",
        incomeUsd > 0
          ? `អនុវត្តច្បាប់បែងចែកប្រាក់ ៥០/៣០/២០៖ ដកប្រាក់សន្សំទុកមុនចំនួន ${formatDual(incomeUsd * 0.2, displayCurrency, exchangeRate)} ពេលទទួលចំណូលភ្លាម។`
          : "បន្ថែមប្រភពចំណូលបន្ថែម ឬកត់ត្រាប្រាក់ខែប្រចាំខែ ដើម្បីតាមដានអត្រាសន្សំឱ្យបានច្បាស់។",
        remainingGoalUsd > 0 && monthsToGoal > 0
          ? `ប្រសិនបើអ្នកសន្សំបាន ${formatDual(recommendedSavingsUsd, displayCurrency, exchangeRate)}/ខែ អ្នកនឹងសម្រេចគោលដៅ "${savingsGoal.title}" ក្នុងរយៈពេលប្រហែល ${monthsToGoal} ខែ។`
          : `អបអរសាទរ! អ្នកបានសម្រេចគោលដៅ "${savingsGoal.title}" ហើយ — អាចដំឡើងគោលដៅសន្សំថ្មីសម្រាប់ការវិនិយោគបន្ត។`,
      ]
    : [
        topExpense
          ? `Trim "${topExpense.label}" spending by 15% to immediately free up ${formatDual(trimPotentialUsd, displayCurrency, exchangeRate)}.`
          : "Set a weekly cap for dining and daily transport before spending begins.",
        incomeUsd > 0
          ? `Apply the 50/30/20 rule: transfer ${formatDual(incomeUsd * 0.2, displayCurrency, exchangeRate)} (20%) to savings as soon as income arrives.`
          : "Record your monthly salary or income sources so your savings margin can be tracked accurately.",
        remainingGoalUsd > 0 && monthsToGoal > 0
          ? `At a pace of ${formatDual(recommendedSavingsUsd, displayCurrency, exchangeRate)}/month, you will reach "${savingsGoal.title}" in about ${monthsToGoal} month${monthsToGoal > 1 ? "s" : ""}.`
          : `Congratulations! "${savingsGoal.title}" is funded — consider raising your target or allocating surplus to long-term investments.`,
      ];

  return {
    healthStatus,
    headline,
    summary,
    topInsight,
    projectedMonthlySavings: formatDual(recommendedSavingsUsd, displayCurrency, exchangeRate),
    actionSteps,
  };
}

export function answerFinancialQuestion(
  question: string,
  input: FinancialAnalysisInput
): string {
  const q = question.trim().toLowerCase();
  const {
    transactions,
    incomeUsd,
    expenseUsd,
    balanceUsd,
    savingsGoal,
    displayCurrency,
    exchangeRate,
    language,
  } = input;

  const isKm = language === "km";

  // Precompute stats
  const expenseMap = new Map<string, number>();
  const incomeMap = new Map<string, number>();
  for (const tx of transactions) {
    const usd = toUsd(tx.amount, tx.currency, exchangeRate);
    const label = getCategoryLabel(tx.category, language);
    if (tx.type === "expense") {
      expenseMap.set(label, (expenseMap.get(label) ?? 0) + usd);
    } else {
      incomeMap.set(label, (incomeMap.get(label) ?? 0) + usd);
    }
  }

  const sortedExpenses = Array.from(expenseMap.entries())
    .map(([label, amountUsd]) => ({
      label,
      amountUsd,
      percent: expenseUsd > 0 ? (amountUsd / expenseUsd) * 100 : 0,
    }))
    .sort((a, b) => b.amountUsd - a.amountUsd);

  const topExpense = sortedExpenses[0] ?? null;
  const savingsRate = incomeUsd > 0 ? ((incomeUsd - expenseUsd) / incomeUsd) * 100 : 0;
  const goalTargetUsd = Math.max(1, savingsGoal.targetAmountUsd);
  const remainingGoalUsd = Math.max(0, goalTargetUsd - Math.max(0, balanceUsd));
  const goalProgress = Math.min(100, (Math.max(0, balanceUsd) / goalTargetUsd) * 100);

  // 1. Check if the user asked about a specific item/category in their transactions
  const genericWords = new Set([
    "សួស្តី",
    "ជំរាបសួរ",
    "ចំណាយ",
    "ចំណូល",
    "សន្សំ",
    "សមតុល្យ",
    "វិភាគ",
    "ប៉ុន្មាន",
    "គួរ",
    "hello",
    "hi",
    "spend",
    "expense",
    "income",
    "save",
    "savings",
    "goal",
    "balance",
    "analyze",
    "how",
    "much",
    "what",
    "should",
  ]);

  const queryTokens = q
    .split(/[\s,?.!។៖]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !genericWords.has(w));

  if (queryTokens.length > 0) {
    const matched = transactions.filter((tx) => {
      const catLabel = getCategoryLabel(tx.category, language).toLowerCase();
      const note = tx.note.toLowerCase();
      return queryTokens.some((tok) => catLabel.includes(tok) || note.includes(tok));
    });

    if (matched.length > 0) {
      let matchedExpenseUsd = 0;
      let matchedIncomeUsd = 0;
      for (const m of matched) {
        const usd = toUsd(m.amount, m.currency, exchangeRate);
        if (m.type === "expense") matchedExpenseUsd += usd;
        else matchedIncomeUsd += usd;
      }

      if (isKm) {
        return `រកឃើញប្រតិបត្តិការដែលពាក់ព័ន្ធចំនួន ${matched.length} ដង៖ ${
          matchedExpenseUsd > 0
            ? `ចំណាយសរុប ${formatDual(matchedExpenseUsd, displayCurrency, exchangeRate)} (${expenseUsd > 0 ? ((matchedExpenseUsd / expenseUsd) * 100).toFixed(1) : "0"}% នៃចំណាយសរុប)`
            : ""
        }${matchedExpenseUsd > 0 && matchedIncomeUsd > 0 ? " និង " : ""}${
          matchedIncomeUsd > 0
            ? `ចំណូលសរុប ${formatDual(matchedIncomeUsd, displayCurrency, exchangeRate)}`
            : ""
        }។ ប្រសិនបើអ្នកកាត់បន្ថយផ្នែកនេះបាន ១៥% អ្នកនឹងសន្សំបាន ${formatDual(matchedExpenseUsd * 0.15, displayCurrency, exchangeRate)} បន្ថែមទៀត។`;
      }

      return `Found ${matched.length} matching transaction(s): ${
        matchedExpenseUsd > 0
          ? `total expense of ${formatDual(matchedExpenseUsd, displayCurrency, exchangeRate)} (${expenseUsd > 0 ? ((matchedExpenseUsd / expenseUsd) * 100).toFixed(1) : "0"}% of all expenses)`
          : ""
      }${matchedExpenseUsd > 0 && matchedIncomeUsd > 0 ? " and " : ""}${
        matchedIncomeUsd > 0
          ? `total income of ${formatDual(matchedIncomeUsd, displayCurrency, exchangeRate)}`
          : ""
      }. Trimming this by 15% would save ${formatDual(matchedExpenseUsd * 0.15, displayCurrency, exchangeRate)}.`;
    }
  }

  // 2. Greeting intent
  if (/^(សួស្តី|ជំរាបសួរ|សុខសប្បាយ|hello|hi|hey|good morning|good evening)/i.test(q)) {
    return isKm
      ? `សួស្តី! ខ្ញុំជាជំនួយការហិរញ្ញវត្ថុរបស់ PisethPay។ បច្ចុប្បន្នសមតុល្យសរុបរបស់អ្នកគឺ ${formatDual(balanceUsd, displayCurrency, exchangeRate)} (ចំណូល ${formatDual(incomeUsd, displayCurrency, exchangeRate)} · ចំណាយ ${formatDual(expenseUsd, displayCurrency, exchangeRate)})។ អ្នកអាចសួរខ្ញុំដូចជា៖ "តើខ្ញុំចំណាយអស់ប៉ុន្មាន?" ឬ "គួរសន្សំប៉ុន្មាន?"។`
      : `Hello! I'm your PisethPay local financial advisor. Your current balance is ${formatDual(balanceUsd, displayCurrency, exchangeRate)} (Income ${formatDual(incomeUsd, displayCurrency, exchangeRate)} · Expense ${formatDual(expenseUsd, displayCurrency, exchangeRate)}). Feel free to ask "How much did I spend?" or "How much should I save?".`;
  }

  // 3. Expense / Spending intent
  if (/(ចំណាយ|អស់ប៉ុន្មាន|ចាយ|spend|spent|expense|cost|biggest|top)/i.test(q)) {
    if (expenseUsd === 0) {
      return isKm
        ? "អ្នកមិនទាន់មានកំណត់ត្រាចំណាយណាមួយនៅឡើយទេ។ សូមចុច '+ កត់ត្រាថ្មី' ដើម្បីចាប់ផ្តើមតាមដានចំណាយ!"
        : "You have no expenses recorded yet. Click 'Add Entry' to start tracking your spending.";
    }

    const top3Text = sortedExpenses
      .slice(0, 3)
      .map(
        (c, i) =>
          `${i + 1}. ${c.label}: ${formatDual(c.amountUsd, displayCurrency, exchangeRate)} (${c.percent.toFixed(1)}%)`
      )
      .join(" | ");

    return isKm
      ? `ចំណាយសរុបរបស់អ្នកគឺ ${formatDual(expenseUsd, displayCurrency, exchangeRate)} (${incomeUsd > 0 ? `${((expenseUsd / incomeUsd) * 100).toFixed(1)}% នៃចំណូល` : "មិនទាន់មានចំណូល"})។ ប្រភេទដែលចំណាយច្រើនជាងគេគឺ៖ ${top3Text}។`
      : `Your total expenses stand at ${formatDual(expenseUsd, displayCurrency, exchangeRate)} (${incomeUsd > 0 ? `${((expenseUsd / incomeUsd) * 100).toFixed(1)}% of income` : "no income logged"}). Top categories: ${top3Text}.`;
  }

  // 4. Savings / Goal intent
  if (/(សន្សំ|គោលដៅ|សល់|save|saving|goal|target|how much should)/i.test(q)) {
    const recommendedUsd = Math.max(
      incomeUsd * 0.2,
      Math.max(0, balanceUsd) + (topExpense ? topExpense.amountUsd * 0.15 : 0)
    );
    const dailyUsd = recommendedUsd / 30;
    const months =
      remainingGoalUsd > 0 && recommendedUsd > 0
        ? Math.ceil(remainingGoalUsd / recommendedUsd)
        : 0;

    return isKm
      ? `តាមទិន្នន័យបច្ចុប្បន្ន អត្រាសន្សំរបស់អ្នកគឺ ${Math.max(0, savingsRate).toFixed(1)}% ហើយគោលដៅ "${savingsGoal.title}" សម្រេចបាន ${goalProgress.toFixed(1)}% (នៅខ្វះ ${formatDual(remainingGoalUsd, displayCurrency, exchangeRate)})។ អ្នកគួរសន្សំយ៉ាងតិច ${formatDual(recommendedUsd, displayCurrency, exchangeRate)}/ខែ (ប្រហែល ${formatDual(dailyUsd, displayCurrency, exchangeRate)}/ថ្ងៃ)${months > 0 ? ` ដើម្បីសម្រេចគោលដៅក្នុង ~${months} ខែ` : ""}។`
      : `Your current savings rate is ${Math.max(0, savingsRate).toFixed(1)}%, and "${savingsGoal.title}" is ${goalProgress.toFixed(1)}% funded (${formatDual(remainingGoalUsd, displayCurrency, exchangeRate)} left). Aim to save ${formatDual(recommendedUsd, displayCurrency, exchangeRate)}/month (about ${formatDual(dailyUsd, displayCurrency, exchangeRate)}/day)${months > 0 ? ` to hit your goal in ~${months} month${months > 1 ? "s" : ""}` : ""}.`;
  }

  // 5. Income intent
  if (/(ចំណូល|ប្រាក់ខែ|រកបាន|income|earn|salary|revenue)/i.test(q)) {
    const topSrc = Array.from(incomeMap.entries()).sort((a, b) => b[1] - a[1])[0];
    return isKm
      ? `ចំណូលសរុបរបស់អ្នកគឺ ${formatDual(incomeUsd, displayCurrency, exchangeRate)}${
          topSrc
            ? ` ដោយប្រភពចម្បងគឺ "${topSrc[0]}" (${formatDual(topSrc[1], displayCurrency, exchangeRate)})`
            : ""
        }។ បន្ទាប់ពីដកចំណាយ អ្នកនៅសល់ ${formatDual(balanceUsd, displayCurrency, exchangeRate)}។`
      : `Your total income is ${formatDual(incomeUsd, displayCurrency, exchangeRate)}${
          topSrc
            ? `, led by "${topSrc[0]}" (${formatDual(topSrc[1], displayCurrency, exchangeRate)})`
            : ""
        }. After expenses, your net balance is ${formatDual(balanceUsd, displayCurrency, exchangeRate)}.`;
  }

  // 6. General analysis / fallback
  const report = generateLocalFinancialReport(input);
  return `${report.headline}. ${report.summary} ${report.topInsight}`;
}
