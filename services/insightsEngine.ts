import type {
  BudgetConfig,
  CurrencyCode,
  FinancialInsight,
  SavingsGoal,
  Transaction,
} from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import { getPeriodRange } from '@/utils/date';
import {
  calculateBudgetStatus,
  calculateCategoryBreakdown,
  calculatePeriodSummary,
  getDailySpendingSeries,
} from './financeCalculator';

export function generateFinancialInsights(params: {
  transactions: Transaction[];
  budget: BudgetConfig;
  savingsGoals: SavingsGoal[];
  currency: CurrencyCode;
  refDate?: Date;
}): FinancialInsight[] {
  const { transactions, budget, savingsGoals, currency, refDate = new Date() } = params;
  const insights: FinancialInsight[] = [];

  const thisWeek = getPeriodRange('this_week', undefined, refDate);
  const lastWeek = getPeriodRange('last_week', undefined, refDate);
  const thisMonth = getPeriodRange('this_month', undefined, refDate);

  const weekSummary = calculatePeriodSummary(transactions, thisWeek);
  const monthSummary = calculatePeriodSummary(transactions, thisMonth);
  const weekCatBreakdown = calculateCategoryBreakdown(transactions, thisWeek, lastWeek);

  // 1. Category weekly shift insight
  const biggestIncrease = weekCatBreakdown.find(
    (c) => c.previousAmount > 0 && c.amount > c.previousAmount
  );
  const biggestDecrease = weekCatBreakdown.find(
    (c) => c.previousAmount > 0 && c.amount < c.previousAmount
  );

  if (biggestIncrease) {
    insights.push({
      id: 'cat-increase',
      title: `${biggestIncrease.category} uptick`,
      message: `You spent ${Math.abs(biggestIncrease.changePercent)}% more on ${biggestIncrease.category.toLowerCase()} this week.`,
      tone: 'warning',
      metric: `+${biggestIncrease.changePercent}%`,
    });
  }

  if (biggestDecrease) {
    const savedDiff = biggestDecrease.previousAmount - biggestDecrease.amount;
    insights.push({
      id: 'cat-decrease',
      title: `${biggestDecrease.category} savings`,
      message: `Your ${biggestDecrease.category.toLowerCase()} expenses decreased by ${formatCurrency(savedDiff, currency)} this week.`,
      tone: 'positive',
      metric: `-${formatCurrency(savedDiff, currency)}`,
    });
  }

  // 2. Daily average spending insight
  if (monthSummary.dailyAverageExpense > 0) {
    insights.push({
      id: 'daily-avg',
      title: 'Daily spending pace',
      message: `You are spending an average of ${formatCurrency(monthSummary.dailyAverageExpense, currency)} per day this month.`,
      tone: 'info',
      metric: `${formatCurrency(monthSummary.dailyAverageExpense, currency)}/day`,
    });
  }

  // 3. Budget usage insight
  const budgetStatus = calculateBudgetStatus(transactions, budget, refDate);
  if (budget.monthlyLimit > 0) {
    insights.push({
      id: 'budget-pace',
      title: 'Monthly budget tracker',
      message:
        budgetStatus.usedPercent >= 100
          ? `You have exceeded your monthly budget by ${formatCurrency(budgetStatus.totalSpent - budget.monthlyLimit, currency)}.`
          : `You have used ${budgetStatus.usedPercent}% of your monthly budget with ${formatCurrency(budgetStatus.remaining, currency)} remaining.`,
      tone:
        budgetStatus.usedPercent >= 85
          ? 'warning'
          : budgetStatus.usedPercent <= 65
            ? 'positive'
            : 'info',
      metric: `${budgetStatus.usedPercent}%`,
    });
  }

  // 4. Nearest savings goal insight
  const activeGoals = savingsGoals
    .filter((g) => g.targetAmount > g.savedAmount)
    .sort(
      (a, b) =>
        a.targetAmount - a.savedAmount - (b.targetAmount - b.savedAmount)
    );
  if (activeGoals.length > 0) {
    const nearest = activeGoals[0];
    const remaining = nearest.targetAmount - nearest.savedAmount;
    insights.push({
      id: 'nearest-goal',
      title: `Goal milestone: ${nearest.title}`,
      message: `You are ${formatCurrency(remaining, currency)} away from your ${nearest.title} goal.`,
      tone: 'positive',
      metric: `${Math.round((nearest.savedAmount / nearest.targetAmount) * 100)}%`,
    });
  }

  // 5. Peak day of the week insight
  const dailyWeek = getDailySpendingSeries(transactions, thisWeek);
  const peakDay = [...dailyWeek].sort((a, b) => b.expense - a.expense)[0];
  if (peakDay && peakDay.expense > 0 && weekSummary.totalExpenses > 0) {
    insights.push({
      id: 'peak-day',
      title: 'Highest spending day',
      message: `${peakDay.label} was your highest spending day this week at ${formatCurrency(peakDay.expense, currency)}.`,
      tone: 'info',
      metric: peakDay.label,
    });
  }

  return insights;
}
