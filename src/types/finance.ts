export type Currency = "USD" | "KHR";
export type Language = "km" | "en";
export type TransactionType = "income" | "expense";

export type CategoryId = string;

export interface Transaction {
  id: string;
  type: TransactionType;
  category: CategoryId;
  amount: number;
  currency: Currency;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
}

export interface SavingsGoal {
  title: string;
  targetAmountUsd: number;
}

export interface MonthlyBudget {
  amount: number;
  currency: Currency;
}

export interface AdvisorReport {
  healthStatus: "healthy" | "caution" | "critical";
  headline: string;
  summary: string;
  topInsight: string;
  projectedMonthlySavings: string;
  actionSteps: string[];
  modelUsed?: string;
}

export interface CategoryMeta {
  id: CategoryId;
  type: TransactionType;
  color: string;
  labelKm: string;
  labelEn: string;
}

export interface RecurringTemplate {
  id: string;
  type: TransactionType;
  category: CategoryId;
  amount: number;
  currency: Currency;
  note: string;
}

