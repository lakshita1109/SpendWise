/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createSeedSavingsGoals,
  createSeedTransactions,
  DEFAULT_BUDGET_CONFIG,
} from '../database/seedData';
import {
  buildPeriodComparisons,
  calculateAllTimeSavingsBalance,
  calculateBudgetStatus,
  calculateCategoryBreakdown,
  calculatePeriodSummary,
  calculateSpendingStreaks,
} from '../services/financeCalculator';
import { generateFinancialInsights } from '../services/insightsEngine';
import type { Transaction } from '../types/finance';
import { formatCurrency } from '../utils/currency';
import { getPeriodRange } from '../utils/date';

const REF_DATE = new Date(2026, 11, 13); // 2026-12-13

test('calculatePeriodSummary computes Income - Expenses accurately', () => {
  const txns: Transaction[] = [
    {
      id: '1',
      type: 'income',
      amount: 50000,
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: '2026-12-01',
      description: 'Salary',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: '2',
      type: 'expense',
      amount: 3200,
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: '2026-12-10',
      description: 'Meals',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: '3',
      type: 'expense',
      amount: 1800,
      category: 'Transportation',
      paymentMethod: 'UPI',
      date: '2026-12-11',
      description: 'Metro',
      createdAt: '',
      updatedAt: '',
    },
  ];

  const range = getPeriodRange('this_month', undefined, REF_DATE);
  const summary = calculatePeriodSummary(txns, range);

  assert.equal(summary.totalIncome, 50000);
  assert.equal(summary.totalExpenses, 5000);
  assert.equal(summary.totalSavings, 45000);
  assert.equal(summary.savingsRate, 90);
  assert.equal(summary.transactionCount, 3);
  assert.equal(summary.highestCategory?.category, 'Food & Dining');
  assert.equal(summary.lowestCategory?.category, 'Transportation');
});

test('buildPeriodComparisons computes weekly expense percentage increase', () => {
  const txns: Transaction[] = [
    // Last week (Dec 30..Dec 6)
    {
      id: 'lw',
      type: 'expense',
      amount: 1000,
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: '2026-12-03',
      description: 'Last week food',
      createdAt: '',
      updatedAt: '',
    },
    // This week (Dec 7..Dec 13)
    {
      id: 'tw',
      type: 'expense',
      amount: 1180,
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: '2026-12-10',
      description: 'This week food',
      createdAt: '',
      updatedAt: '',
    },
  ];

  const cmp = buildPeriodComparisons(txns, 'this_week', undefined, 'INR', REF_DATE);
  assert.equal(cmp.expenseComparison.direction, 'up');
  assert.equal(cmp.expenseComparison.percentageChange, 18);
  assert.equal(cmp.expenseComparison.sentiment, 'negative');
  assert.match(cmp.expenseComparison.message, /18% more this week/);
});

test('calculateBudgetStatus flags warning and exceeded states', () => {
  const txns: Transaction[] = [
    {
      id: '1',
      type: 'expense',
      amount: 4200,
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: '2026-12-09',
      description: 'Dining',
      createdAt: '',
      updatedAt: '',
    },
  ];

  const status = calculateBudgetStatus(txns, DEFAULT_BUDGET_CONFIG, REF_DATE);
  const foodBudget = status.categoryProgress.find(
    (c) => c.category === 'Food & Dining'
  );
  if (!foodBudget) {
    throw new Error('Expected Food & Dining budget to exist');
  }
  assert.equal(foodBudget.spent, 4200);
  assert.equal(foodBudget.remaining, 800);
  assert.equal(foodBudget.percent, 84);
  assert.equal(foodBudget.status, 'warning');
});

test('seed data produces non-empty insights, category breakdown, and positive savings', () => {
  const txns = createSeedTransactions(REF_DATE);
  const goals = createSeedSavingsGoals(REF_DATE);
  const monthRange = getPeriodRange('this_month', undefined, REF_DATE);
  const lastMonthRange = getPeriodRange('last_month', undefined, REF_DATE);

  const breakdown = calculateCategoryBreakdown(txns, monthRange, lastMonthRange);
  assert.ok(breakdown.length > 0);
  assert.ok(calculateAllTimeSavingsBalance(txns) > 0);

  const insights = generateFinancialInsights({
    transactions: txns,
    budget: DEFAULT_BUDGET_CONFIG,
    savingsGoals: goals,
    currency: 'INR',
    refDate: REF_DATE,
  });
  assert.ok(insights.length >= 3);

  const streaks = calculateSpendingStreaks(
    txns,
    DEFAULT_BUDGET_CONFIG.monthlyLimit,
    REF_DATE
  );
  assert.ok(streaks.noSpendDaysThisMonth >= 0);
});

test('formatCurrency formats INR values cleanly', () => {
  assert.equal(formatCurrency(70000, 'INR'), '₹70,000');
  assert.equal(formatCurrency(3200, 'INR'), '₹3,200');
});
