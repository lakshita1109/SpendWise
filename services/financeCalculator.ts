import { getCategoryMeta } from '@/constants/categories';
import type {
  BudgetConfig,
  CategoryBreakdownItem,
  ComparisonMetric,
  CurrencyCode,
  DateRange,
  PeriodOption,
  PeriodSummary,
  Transaction,
} from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import {
  addDays,
  getDatesBetween,
  getDayCountInRange,
  getMonthKey,
  getPeriodRange,
  getPreviousComparableRange,
  isDateInRange,
  parseISODate,
  toISODate,
} from '@/utils/date';

export function filterTransactionsByRange(
  transactions: Transaction[],
  range: DateRange
): Transaction[] {
  return transactions.filter((t) => isDateInRange(t.date, range));
}

export function calculatePeriodSummary(
  transactions: Transaction[],
  range: DateRange
): PeriodSummary {
  const scoped = filterTransactionsByRange(transactions, range);
  let totalIncome = 0;
  let totalExpenses = 0;
  const categoryTotals: Record<string, number> = {};

  for (const txn of scoped) {
    if (txn.type === 'income') {
      totalIncome += txn.amount;
    } else {
      totalExpenses += txn.amount;
      categoryTotals[txn.category] = (categoryTotals[txn.category] ?? 0) + txn.amount;
    }
  }

  const totalSavings = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalSavings / totalIncome) * 100) * 10) / 10 : 0;

  const days = getDayCountInRange(range);
  const dailyAverageExpense = Math.round(totalExpenses / days);

  const entries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const highestCategory =
    entries.length > 0 && totalExpenses > 0
      ? {
          category: entries[0][0],
          amount: entries[0][1],
          percentage: Math.round((entries[0][1] / totalExpenses) * 100),
        }
      : null;

  const lowestCategory =
    entries.length > 0 && totalExpenses > 0
      ? {
          category: entries[entries.length - 1][0],
          amount: entries[entries.length - 1][1],
          percentage: Math.round(
            (entries[entries.length - 1][1] / totalExpenses) * 100
          ),
        }
      : null;

  return {
    totalIncome,
    totalExpenses,
    totalSavings,
    savingsRate,
    transactionCount: scoped.length,
    dailyAverageExpense,
    highestCategory,
    lowestCategory,
  };
}

export function calculateAllTimeSavingsBalance(transactions: Transaction[]): number {
  let income = 0;
  let expenses = 0;
  for (const txn of transactions) {
    if (txn.type === 'income') income += txn.amount;
    else expenses += txn.amount;
  }
  return income - expenses;
}

export function buildPercentageDelta(
  currentValue: number,
  previousValue: number
): { percentageChange: number; deltaAmount: number; direction: 'up' | 'down' | 'flat' } {
  const deltaAmount = currentValue - previousValue;
  if (previousValue === 0) {
    if (currentValue === 0) {
      return { percentageChange: 0, deltaAmount: 0, direction: 'flat' };
    }
    return {
      percentageChange: 100,
      deltaAmount,
      direction: currentValue > 0 ? 'up' : 'down',
    };
  }
  const rawPct = ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
  const percentageChange = Math.round(Math.abs(rawPct));
  const direction = deltaAmount > 0 ? 'up' : deltaAmount < 0 ? 'down' : 'flat';
  return { percentageChange, deltaAmount, direction };
}

export function buildPeriodComparisons(
  transactions: Transaction[],
  period: PeriodOption,
  customRange: DateRange | undefined,
  currency: CurrencyCode,
  refDate: Date = new Date()
): {
  expenseComparison: ComparisonMetric;
  savingsComparison: ComparisonMetric;
  incomeComparison: ComparisonMetric;
  topCategoryComparison: ComparisonMetric | null;
} {
  const currentRange = getPeriodRange(period, customRange, refDate);
  const prevRange = getPreviousComparableRange(period, currentRange, refDate);
  const current = calculatePeriodSummary(transactions, currentRange);
  const previous = calculatePeriodSummary(transactions, prevRange);

  const periodNoun =
    period === 'this_week'
      ? 'this week'
      : period === 'last_week'
        ? 'last week'
        : period === 'this_month'
          ? 'this month'
          : period === 'last_month'
            ? 'last month'
            : 'this period';
  const prevNoun =
    period === 'this_week'
      ? 'last week'
      : period === 'this_month'
        ? 'last month'
        : 'the previous period';

  const expDelta = buildPercentageDelta(current.totalExpenses, previous.totalExpenses);
  const expenseMessage =
    expDelta.direction === 'flat'
      ? `Your expenses matched ${prevNoun}.`
      : expDelta.direction === 'up'
        ? `You spent ${expDelta.percentageChange}% more ${periodNoun} compared to ${prevNoun}.`
        : `Your expenses decreased by ${expDelta.percentageChange}% compared to ${prevNoun}.`;

  const savDelta = buildPercentageDelta(current.totalSavings, previous.totalSavings);
  const savingsMessage =
    savDelta.direction === 'flat'
      ? `Your savings stayed steady vs ${prevNoun}.`
      : savDelta.direction === 'up'
        ? `You saved ${formatCurrency(savDelta.deltaAmount, currency)} more than ${prevNoun}.`
        : `You saved ${formatCurrency(Math.abs(savDelta.deltaAmount), currency)} less than ${prevNoun}.`;

  const incDelta = buildPercentageDelta(current.totalIncome, previous.totalIncome);
  const incomeMessage =
    incDelta.direction === 'flat'
      ? `Income is unchanged from ${prevNoun}.`
      : incDelta.direction === 'up'
        ? `Income rose ${incDelta.percentageChange}% compared to ${prevNoun}.`
        : `Income decreased ${incDelta.percentageChange}% compared to ${prevNoun}.`;

  const breakdown = calculateCategoryBreakdown(transactions, currentRange, prevRange);
  let topCategoryComparison: ComparisonMetric | null = null;
  if (breakdown.length > 0) {
    const top = breakdown[0];
    const catDelta = buildPercentageDelta(top.amount, top.previousAmount);
    const shortName = top.category.toLowerCase();
    const catMessage =
      catDelta.direction === 'flat'
        ? `Your ${shortName} spending matched ${prevNoun}.`
        : catDelta.direction === 'up'
          ? `Your ${shortName} expenses increased by ${catDelta.percentageChange}%.`
          : `Your ${shortName} expenses decreased by ${catDelta.percentageChange}%.`;
    topCategoryComparison = {
      label: top.category,
      currentValue: top.amount,
      previousValue: top.previousAmount,
      deltaAmount: catDelta.deltaAmount,
      percentageChange: catDelta.percentageChange,
      direction: catDelta.direction,
      sentiment:
        catDelta.direction === 'down'
          ? 'positive'
          : catDelta.direction === 'up'
            ? 'negative'
            : 'neutral',
      message: catMessage,
    };
  }

  return {
    expenseComparison: {
      label: 'Expenses',
      currentValue: current.totalExpenses,
      previousValue: previous.totalExpenses,
      ...expDelta,
      sentiment:
        expDelta.direction === 'down'
          ? 'positive'
          : expDelta.direction === 'up'
            ? 'negative'
            : 'neutral',
      message: expenseMessage,
    },
    savingsComparison: {
      label: 'Savings',
      currentValue: current.totalSavings,
      previousValue: previous.totalSavings,
      ...savDelta,
      sentiment:
        savDelta.direction === 'up'
          ? 'positive'
          : savDelta.direction === 'down'
            ? 'negative'
            : 'neutral',
      message: savingsMessage,
    },
    incomeComparison: {
      label: 'Income',
      currentValue: current.totalIncome,
      previousValue: previous.totalIncome,
      ...incDelta,
      sentiment:
        incDelta.direction === 'up'
          ? 'positive'
          : incDelta.direction === 'down'
            ? 'negative'
            : 'neutral',
      message: incomeMessage,
    },
    topCategoryComparison,
  };
}

export function calculateCategoryBreakdown(
  transactions: Transaction[],
  range: DateRange,
  previousRange?: DateRange
): CategoryBreakdownItem[] {
  const currentExpenses = filterTransactionsByRange(transactions, range).filter(
    (t) => t.type === 'expense'
  );
  const prevExpenses = previousRange
    ? filterTransactionsByRange(transactions, previousRange).filter(
        (t) => t.type === 'expense'
      )
    : [];

  const total = currentExpenses.reduce((acc, t) => acc + t.amount, 0);
  const currentMap: Record<string, { amount: number; count: number }> = {};
  const prevMap: Record<string, number> = {};

  for (const t of currentExpenses) {
    if (!currentMap[t.category]) {
      currentMap[t.category] = { amount: 0, count: 0 };
    }
    currentMap[t.category].amount += t.amount;
    currentMap[t.category].count += 1;
  }

  for (const t of prevExpenses) {
    prevMap[t.category] = (prevMap[t.category] ?? 0) + t.amount;
  }

  return Object.entries(currentMap)
    .map(([category, info]) => {
      const prevAmt = prevMap[category] ?? 0;
      const changePercent =
        prevAmt === 0
          ? info.amount > 0
            ? 100
            : 0
          : Math.round(((info.amount - prevAmt) / prevAmt) * 100);
      return {
        category,
        amount: info.amount,
        percentage: total > 0 ? Math.round((info.amount / total) * 100) : 0,
        count: info.count,
        color: getCategoryMeta(category).color,
        previousAmount: prevAmt,
        changePercent,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function getDailySpendingSeries(
  transactions: Transaction[],
  range: DateRange
): { date: string; label: string; expense: number; income: number }[] {
  const dates = getDatesBetween(range);
  const scoped = filterTransactionsByRange(transactions, range);
  const byDate: Record<string, { expense: number; income: number }> = {};

  for (const d of dates) {
    byDate[d] = { expense: 0, income: 0 };
  }
  for (const t of scoped) {
    if (!byDate[t.date]) continue;
    if (t.type === 'expense') byDate[t.date].expense += t.amount;
    else byDate[t.date].income += t.amount;
  }

  return dates.map((iso) => {
    const parsed = parseISODate(iso);
    const label =
      dates.length <= 7
        ? parsed.toLocaleDateString('en-IN', { weekday: 'short' })
        : String(parsed.getDate());
    return {
      date: iso,
      label,
      expense: byDate[iso].expense,
      income: byDate[iso].income,
    };
  });
}

export function getMonthlySeries(
  transactions: Transaction[],
  monthsCount: number = 6,
  refDate: Date = new Date()
): { monthKey: string; label: string; income: number; expense: number; savings: number }[] {
  const results: {
    monthKey: string;
    label: string;
    income: number;
    expense: number;
    savings: number;
  }[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(refDate.getFullYear(), refDate.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short' });
    let income = 0;
    let expense = 0;

    for (const t of transactions) {
      if (getMonthKey(t.date) === key) {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
      }
    }
    results.push({
      monthKey: key,
      label,
      income,
      expense,
      savings: income - expense,
    });
  }
  return results;
}

export function calculateBudgetStatus(
  transactions: Transaction[],
  budget: BudgetConfig,
  refDate: Date = new Date()
) {
  const monthRange = getPeriodRange('this_month', undefined, refDate);
  const monthExpenses = filterTransactionsByRange(transactions, monthRange).filter(
    (t) => t.type === 'expense'
  );

  const totalSpent = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
  const monthlyLimit = budget.monthlyLimit;
  const remaining = Math.max(0, monthlyLimit - totalSpent);
  const usedPercent =
    monthlyLimit > 0 ? Math.round((totalSpent / monthlyLimit) * 100) : 0;

  const spentByCat: Record<string, number> = {};
  for (const t of monthExpenses) {
    spentByCat[t.category] = (spentByCat[t.category] ?? 0) + t.amount;
  }

  const categoryProgress = budget.categoryBudgets.map((cb) => {
    const spent = spentByCat[cb.category] ?? 0;
    const catRemaining = Math.max(0, cb.limit - spent);
    const percent = cb.limit > 0 ? Math.round((spent / cb.limit) * 100) : 0;
    const status: 'healthy' | 'warning' | 'exceeded' =
      percent >= 100 ? 'exceeded' : percent >= 80 ? 'warning' : 'healthy';

    return {
      category: cb.category,
      limit: cb.limit,
      spent,
      remaining: catRemaining,
      percent,
      status,
    };
  });

  const overallStatus: 'healthy' | 'warning' | 'exceeded' =
    usedPercent >= 100 ? 'exceeded' : usedPercent >= 80 ? 'warning' : 'healthy';

  return {
    monthlyLimit,
    totalSpent,
    remaining,
    usedPercent,
    overallStatus,
    categoryProgress,
  };
}

export function calculateSpendingStreaks(
  transactions: Transaction[],
  monthlyBudget: number,
  refDate: Date = new Date()
): {
  noSpendDaysThisMonth: number;
  loggingStreakDays: number;
  underDailyBudgetStreak: number;
} {
  const todayIso = toISODate(refDate);
  const monthStart = new Date(refDate.getFullYear(), refDate.getMonth(), 1);
  const monthDates = getDatesBetween({
    startDate: toISODate(monthStart),
    endDate: todayIso,
  });

  const expenseByDate: Record<string, number> = {};
  const anyTxnDates = new Set<string>();
  for (const t of transactions) {
    anyTxnDates.add(t.date);
    if (t.type === 'expense') {
      expenseByDate[t.date] = (expenseByDate[t.date] ?? 0) + t.amount;
    }
  }

  const noSpendDaysThisMonth = monthDates.filter(
    (d) => (expenseByDate[d] ?? 0) === 0
  ).length;

  let loggingStreakDays = 0;
  let cursor = todayIso;
  for (let i = 0; i < 60; i++) {
    if (anyTxnDates.has(cursor)) {
      loggingStreakDays += 1;
      cursor = addDays(cursor, -1);
    } else if (i === 0) {
      // Allow today if user hasn't logged yet today
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  const daysInMonth = new Date(
    refDate.getFullYear(),
    refDate.getMonth() + 1,
    0
  ).getDate();
  const dailyBudgetCap = monthlyBudget > 0 ? monthlyBudget / daysInMonth : 1000;

  let underDailyBudgetStreak = 0;
  let dCursor = todayIso;
  for (let i = 0; i < 60; i++) {
    if ((expenseByDate[dCursor] ?? 0) <= dailyBudgetCap) {
      underDailyBudgetStreak += 1;
      dCursor = addDays(dCursor, -1);
    } else {
      break;
    }
  }

  return {
    noSpendDaysThisMonth,
    loggingStreakDays,
    underDailyBudgetStreak,
  };
}
