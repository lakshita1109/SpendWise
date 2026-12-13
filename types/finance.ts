export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Food & Dining'
  | 'Shopping'
  | 'Transportation'
  | 'Entertainment'
  | 'Education'
  | 'Health'
  | 'Bills'
  | 'Travel'
  | 'Groceries'
  | 'Subscriptions'
  | 'Others';

export type IncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Pocket Money'
  | 'Business'
  | 'Investments'
  | 'Gifts'
  | 'Others';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export type PaymentMethod =
  | 'UPI'
  | 'Cash'
  | 'Debit Card'
  | 'Credit Card'
  | 'Bank Transfer';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type PeriodOption =
  | 'this_week'
  | 'last_week'
  | 'this_month'
  | 'last_month'
  | 'custom';

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavingsContribution {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string; // YYYY-MM-DD
  icon: string;
  color: string;
  contributions: SavingsContribution[];
  createdAt: string;
}

export interface CategoryBudget {
  category: ExpenseCategory;
  limit: number;
}

export interface BudgetConfig {
  monthlyLimit: number;
  categoryBudgets: CategoryBudget[];
}

export interface RecurringReminder {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  dayOfMonth: number;
  enabled: boolean;
  lastPaidMonth?: string; // YYYY-MM
}

export interface UserSettings {
  userName: string;
  tagline: string;
  currency: CurrencyCode;
  monthlySavingsGoal: number;
  notificationsEnabled: boolean;
}

export interface PeriodSummary {
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number; // Income - Expenses
  savingsRate: number;  // Percentage
  transactionCount: number;
  dailyAverageExpense: number;
  highestCategory: {
    category: string;
    amount: number;
    percentage: number;
  } | null;
  lowestCategory: {
    category: string;
    amount: number;
    percentage: number;
  } | null;
}

export interface ComparisonMetric {
  label: string;
  currentValue: number;
  previousValue: number;
  deltaAmount: number;
  percentageChange: number; // positive means increase
  direction: 'up' | 'down' | 'flat';
  sentiment: 'positive' | 'negative' | 'neutral';
  message: string;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  count: number;
  color: string;
  previousAmount: number;
  changePercent: number;
}

export interface FinancialInsight {
  id: string;
  title: string;
  message: string;
  tone: 'positive' | 'warning' | 'info';
  metric?: string;
}
