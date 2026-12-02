import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const MODEL_CHAIN = ["gemini-3.8-flash", "gemini-4-hydrogen", "gemini-2.5-flash"];

interface AdvisorRequestBody {
  language?: "km" | "en";
  displayCurrency?: "USD" | "KHR";
  exchangeRate?: number;
  question?: string;
  summary?: {
    totalIncomeUsd: number;
    totalExpenseUsd: number;
    balanceUsd: number;
    savingsGoalName: string;
    savingsGoalTargetUsd: number;
    savingsProgressPercent: number;
    transactionCount: number;
    topExpenseCategories: Array<{
      category: string;
      amountUsd: number;
      percent: number;
    }>;
    recentTransactions: Array<{
      type: string;
      category: string;
      note: string;
      amountUsd: number;
      date: string;
    }>;
  };
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/advisor", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.",
      });
      return;
    }

    const body = (req.body ?? {}) as AdvisorRequestBody;
    const summary = body.summary;
    if (!summary) {
      res.status(400).json({ error: "Missing financial summary payload." });
      return;
    }

    const language = body.language === "en" ? "en" : "km";
    const exchangeRate = Number(body.exchangeRate) || 4000;
    const displayCurrency = body.displayCurrency === "KHR" ? "KHR" : "USD";
    const userQuestion = body.question?.trim() || "";

    const systemInstruction =
      language === "km"
        ? `អ្នកគឺជាទីប្រឹក្សាហិរញ្ញវត្ថុផ្ទាល់ខ្លួនដ៏ឆ្លាតវៃ និងរួសរាយរាក់ទាក់សម្រាប់ PisethPay។ 
ចូរវិភាគទិន្នន័យចំណូល-ចំណាយជាក់ស្តែងរបស់អ្នកប្រើប្រាស់ ហើយផ្តល់ដំបូន្មានសន្សំប្រាក់ជាភាសាខ្មែរច្បាស់លាស់ ងាយយល់ និងអាចអនុវត្តបានភ្លាមៗ។
ប្រើប្រាស់តួលេខជាក់ស្តែងពីទិន្នន័យ (ជា USD និង/ឬ KHR ដោយ 1 USD = ${exchangeRate.toLocaleString()} ៛)។
កុំប្រើពាក្យបច្ចេកទេសស្មុគស្មាញពេក ហើយរក្សាខ្លឹមសារឱ្យខ្លី មានប្រយោជន៍ និងផ្តោតលើការអនុវត្ត។`
        : `You are a smart, practical personal financial advisor for PisethPay.
Analyze the user's real income, expenses, categories, and savings goal, and provide clear, actionable savings advice in English (referencing both USD and KHR where helpful at 1 USD = ${exchangeRate.toLocaleString()} KHR).
Keep guidance concrete, grounded in their exact numbers, and concise.`;

    const promptText = `Financial Snapshot (Display preference: ${displayCurrency}, Exchange Rate: 1 USD = ${exchangeRate} KHR):
- Total Income: $${summary.totalIncomeUsd.toFixed(2)} (${Math.round(summary.totalIncomeUsd * exchangeRate).toLocaleString()} KHR)
- Total Expense: $${summary.totalExpenseUsd.toFixed(2)} (${Math.round(summary.totalExpenseUsd * exchangeRate).toLocaleString()} KHR)
- Net Balance: $${summary.balanceUsd.toFixed(2)} (${Math.round(summary.balanceUsd * exchangeRate).toLocaleString()} KHR)
- Savings Goal "${summary.savingsGoalName}": Target $${summary.savingsGoalTargetUsd.toFixed(2)} (${summary.savingsProgressPercent.toFixed(1)}% reached)
- Total Recorded Entries: ${summary.transactionCount}
- Top Expense Categories: ${
      summary.topExpenseCategories.length > 0
        ? summary.topExpenseCategories
            .map((c) => `${c.category}: $${c.amountUsd.toFixed(2)} (${c.percent.toFixed(1)}%)`)
            .join(", ")
        : "No expenses recorded yet"
    }
- Recent Transactions: ${
      summary.recentTransactions.length > 0
        ? summary.recentTransactions
            .slice(0, 8)
            .map((t) => `[${t.date}] ${t.type} | ${t.category} | ${t.note} | $${t.amountUsd.toFixed(2)}`)
            .join("; ")
        : "None"
    }
${userQuestion ? `\nUser's specific question: "${userQuestion}"` : "\nProvide a proactive monthly financial review and smart savings plan."}`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        healthStatus: {
          type: Type.STRING,
          description: "Must be one of: healthy, caution, critical",
        },
        headline: {
          type: Type.STRING,
          description: "Short 1-line headline summarizing financial status in the requested language.",
        },
        summary: {
          type: Type.STRING,
          description: "2-3 sentence cashflow assessment grounded in the user's actual numbers.",
        },
        topInsight: {
          type: Type.STRING,
          description: "Key observation about top spending category or answer to the user's specific question.",
        },
        projectedMonthlySavings: {
          type: Type.STRING,
          description: "Realistic target monthly savings figure in both USD and KHR.",
        },
        actionSteps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Exactly 3 concrete, actionable savings tips tailored to the user's categories.",
        },
      },
      required: [
        "healthStatus",
        "headline",
        "summary",
        "topInsight",
        "projectedMonthlySavings",
        "actionSteps",
      ],
    };

    let lastErrorMessage = "Failed to generate financial advice.";

    for (const modelName of MODEL_CHAIN) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptText,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema,
          },
        });

        const rawText = (response.text ?? "").trim();
        if (!rawText) {
          lastErrorMessage = `Empty response from ${modelName}`;
          continue;
        }

        const parsed = JSON.parse(rawText);
        res.json({
          ...parsed,
          modelUsed: modelName,
        });
        return;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        lastErrorMessage = msg;
        console.warn(`[Advisor] Model ${modelName} failed, trying fallback:`, msg);
      }
    }

    res.status(502).json({
      error: lastErrorMessage,
    });
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PisethPay server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
