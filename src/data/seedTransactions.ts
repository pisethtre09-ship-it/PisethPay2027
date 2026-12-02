import type {
  MonthlyBudget,
  RecurringTemplate,
  SavingsGoal,
  Transaction,
} from "../types/finance";

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function monthsAgoDay(monthsAgo: number, day: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.min(day, 28));
  return d.toISOString().slice(0, 10);
}

export const DEFAULT_EXCHANGE_RATE = 4000;

export const DEFAULT_SAVINGS_GOAL: SavingsGoal = {
  title: "កញ្ចប់សន្សំបន្ទាន់ / Emergency Fund",
  targetAmountUsd: 1500,
};

export const DEFAULT_MONTHLY_BUDGET: MonthlyBudget = {
  amount: 500,
  currency: "USD",
};

export const DEFAULT_RECURRING_TEMPLATES: RecurringTemplate[] = [
  {
    id: "rec-salary",
    type: "income",
    category: "ប្រាក់ខែ",
    amount: 850,
    currency: "USD",
    note: "ប្រាក់ខែប្រចាំខែ / Monthly Salary",
  },
  {
    id: "rec-internet",
    type: "expense",
    category: "ថ្លៃអ៊ីនធឺណិត",
    amount: 15,
    currency: "USD",
    note: "Wi-Fi ប្រចាំខែ / Home Internet",
  },
  {
    id: "rec-electricity",
    type: "expense",
    category: "ថ្លៃភ្លើង",
    amount: 120000,
    currency: "KHR",
    note: "វិក្កយបត្រភ្លើងប្រចាំខែ / Electricity Bill",
  },
];

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: "seed-1",
    type: "income",
    category: "salary",
    amount: 850,
    currency: "USD",
    note: "ប្រាក់ខែប្រចាំខែ / Monthly Salary",
    date: daysAgo(2),
    createdAt: Date.now() - 2 * 86400000,
  },
  {
    id: "seed-2",
    type: "income",
    category: "freelance",
    amount: 480000,
    currency: "KHR",
    note: "ការងាររចនា UI បន្ថែម / Freelance Design",
    date: daysAgo(4),
    createdAt: Date.now() - 4 * 86400000,
  },
  {
    id: "seed-3",
    type: "expense",
    category: "food",
    amount: 14000,
    currency: "KHR",
    note: "កាហ្វេ និងអាហារពេលព្រឹក / Coffee & Breakfast",
    date: daysAgo(1),
    createdAt: Date.now() - 1 * 86400000,
  },
  {
    id: "seed-4",
    type: "expense",
    category: "transport",
    amount: 8500,
    currency: "KHR",
    note: "PassApp ទៅធ្វើការ / Commute",
    date: daysAgo(1),
    createdAt: Date.now() - 1 * 86400000 - 1000,
  },
  {
    id: "seed-5",
    type: "expense",
    category: "education",
    amount: 35,
    currency: "USD",
    note: "សៀវភៅ និងវគ្គសិក្សា Online / Course & Books",
    date: daysAgo(5),
    createdAt: Date.now() - 5 * 86400000,
  },
  {
    id: "seed-6",
    type: "expense",
    category: "shopping",
    amount: 42,
    currency: "USD",
    note: "សម្ភារៈប្រើប្រាស់ប្រចាំថ្ងៃ / Daily Essentials",
    date: daysAgo(7),
    createdAt: Date.now() - 7 * 86400000,
  },
  {
    id: "seed-7",
    type: "expense",
    category: "bills",
    amount: 180000,
    currency: "KHR",
    note: "ថ្លៃភ្លើង និងអ៊ីនធឺណិត / Electricity & Wi-Fi",
    date: daysAgo(9),
    createdAt: Date.now() - 9 * 86400000,
  },
  {
    id: "seed-8",
    type: "expense",
    category: "food",
    amount: 24,
    currency: "USD",
    note: "អាហារពេលល្ងាចជាមួយមិត្តភក្តិ / Dinner",
    date: daysAgo(11),
    createdAt: Date.now() - 11 * 86400000,
  },
  // Previous months for rich Monthly Bar Chart
  {
    id: "seed-9",
    type: "income",
    category: "salary",
    amount: 820,
    currency: "USD",
    note: "ប្រាក់ខែ / Salary",
    date: monthsAgoDay(1, 5),
    createdAt: Date.now() - 32 * 86400000,
  },
  {
    id: "seed-10",
    type: "expense",
    category: "food",
    amount: 540000,
    currency: "KHR",
    note: "ចំណាយអាហារប្រចាំខែ / Monthly Food",
    date: monthsAgoDay(1, 18),
    createdAt: Date.now() - 28 * 86400000,
  },
  {
    id: "seed-11",
    type: "expense",
    category: "bills",
    amount: 110,
    currency: "USD",
    note: "បន្ទប់ជួល និងទឹកភ្លើង / Rent & Utilities",
    date: monthsAgoDay(1, 20),
    createdAt: Date.now() - 27 * 86400000,
  },
  {
    id: "seed-12",
    type: "income",
    category: "salary",
    amount: 780,
    currency: "USD",
    note: "ប្រាក់ខែ / Salary",
    date: monthsAgoDay(2, 5),
    createdAt: Date.now() - 62 * 86400000,
  },
  {
    id: "seed-13",
    type: "expense",
    category: "shopping",
    amount: 215,
    currency: "USD",
    note: "ទិញឧបករណ៍ការងារ / Work Accessories",
    date: monthsAgoDay(2, 14),
    createdAt: Date.now() - 56 * 86400000,
  },
  {
    id: "seed-14",
    type: "income",
    category: "salary",
    amount: 780,
    currency: "USD",
    note: "ប្រាក់ខែ / Salary",
    date: monthsAgoDay(3, 5),
    createdAt: Date.now() - 92 * 86400000,
  },
  {
    id: "seed-15",
    type: "expense",
    category: "education",
    amount: 165,
    currency: "USD",
    note: "ថ្លៃសិក្សា / Tuition",
    date: monthsAgoDay(3, 12),
    createdAt: Date.now() - 88 * 86400000,
  },
];
