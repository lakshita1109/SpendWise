import { router } from 'expo-router';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Flame,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { BudgetProgressCard } from '@/components/cards/BudgetProgressCard';
import { ComparisonBannerCard } from '@/components/cards/ComparisonBannerCard';
import { HeroBalanceCard } from '@/components/cards/HeroBalanceCard';
import { CategoryBreakdownChart } from '@/components/charts/CategoryBreakdownChart';
import { IncomeExpenseBarChart } from '@/components/charts/IncomeExpenseBarChart';
import { SpendingTrendChart } from '@/components/charts/SpendingTrendChart';
import { OceanCard } from '@/components/common/OceanCard';
import { PeriodSelector } from '@/components/common/PeriodSelector';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { TransactionRow } from '@/components/transactions/TransactionRow';
import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import {
  buildPeriodComparisons,
  calculateAllTimeSavingsBalance,
  calculateBudgetStatus,
  calculateCategoryBreakdown,
  calculatePeriodSummary,
  getDailySpendingSeries,
  getMonthlySeries,
} from '@/services/financeCalculator';
import { DateRange, PeriodOption } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import { getPeriodRange, getPreviousComparableRange, toISODate } from '@/utils/date';

export default function HomeDashboardScreen() {
  const { isLoading, transactions, budget, settings } = useSpendWise();
  const [period, setPeriod] = useState<PeriodOption>('this_week');
  const [customRange, setCustomRange] = useState<DateRange>(() =>
    getPeriodRange('this_month')
  );

  const currency = settings.currency;
  const now = useMemo(() => new Date(), []);

  const thisMonthRange = useMemo(() => getPeriodRange('this_month', undefined, now), [now]);
  const thisWeekRange = useMemo(() => getPeriodRange('this_week', undefined, now), [now]);
  const activeRange = useMemo(
    () => getPeriodRange(period, customRange, now),
    [period, customRange, now]
  );
  const prevRange = useMemo(
    () => getPreviousComparableRange(period, activeRange, now),
    [period, activeRange, now]
  );

  const monthSummary = useMemo(
    () => calculatePeriodSummary(transactions, thisMonthRange),
    [transactions, thisMonthRange]
  );
  const weekSummary = useMemo(
    () => calculatePeriodSummary(transactions, thisWeekRange),
    [transactions, thisWeekRange]
  );
  const activeSummary = useMemo(
    () => calculatePeriodSummary(transactions, activeRange),
    [transactions, activeRange]
  );
  const allTimeSavings = useMemo(
    () => calculateAllTimeSavingsBalance(transactions),
    [transactions]
  );
  const budgetStatus = useMemo(
    () => calculateBudgetStatus(transactions, budget, now),
    [transactions, budget, now]
  );
  const comparisons = useMemo(
    () => buildPeriodComparisons(transactions, period, customRange, currency, now),
    [transactions, period, customRange, currency, now]
  );
  const dailyTrend = useMemo(
    () => getDailySpendingSeries(transactions, activeRange),
    [transactions, activeRange]
  );
  const monthlySeries = useMemo(
    () => getMonthlySeries(transactions, 6, now),
    [transactions, now]
  );
  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions, activeRange, prevRange),
    [transactions, activeRange, prevRange]
  );
  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  if (isLoading) {
    return (
      <ScreenWrapper style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={OceanBreezeColors.primaryBlue} />
        <Text style={styles.loadingText}>Loading SpendWise...</Text>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {settings.userName}</Text>
            <Text style={styles.tagline}>{settings.tagline}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/budget')}
            style={styles.budgetPill}>
            <SlidersHorizontal size={15} color={OceanBreezeColors.primaryBlue} />
            <Text style={styles.budgetPillText}>Budgets</Text>
          </Pressable>
        </View>

        {/* Hero Financial Overview Card */}
        <HeroBalanceCard
          currency={currency}
          monthlyIncome={monthSummary.totalIncome}
          monthlyExpenses={monthSummary.totalExpenses}
          monthlySavings={monthSummary.totalSavings}
          remainingBudget={budgetStatus.remaining}
          currentSavingsBalance={allTimeSavings}
        />

        {/* Period Switcher */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Financial Period</Text>
          <PeriodSelector
            selected={period}
            customRange={customRange}
            onSelect={setPeriod}
            onUpdateCustomRange={setCustomRange}
          />
        </View>

        {/* Spending Overview Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending Overview</Text>
          <View style={styles.gridRow}>
            <OceanCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <CalendarDays size={16} color={OceanBreezeColors.primaryBlue} />
              </View>
              <Text style={styles.statLabel}>Weekly Expenses</Text>
              <Text style={styles.statValue}>
                {formatCurrency(weekSummary.totalExpenses, currency)}
              </Text>
            </OceanCard>

            <OceanCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <Activity size={16} color={OceanBreezeColors.deepBlue} />
              </View>
              <Text style={styles.statLabel}>Monthly Expenses</Text>
              <Text style={styles.statValue}>
                {formatCurrency(monthSummary.totalExpenses, currency)}
              </Text>
            </OceanCard>
          </View>

          <View style={styles.gridRow}>
            <OceanCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <TrendingUp size={16} color={OceanBreezeColors.primaryBlue} />
              </View>
              <Text style={styles.statLabel}>Daily Avg Spend</Text>
              <Text style={styles.statValue}>
                {formatCurrency(activeSummary.dailyAverageExpense, currency)}
              </Text>
            </OceanCard>

            <OceanCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <Flame size={16} color={OceanBreezeColors.expenseCoral} />
              </View>
              <Text style={styles.statLabel}>Top Category</Text>
              <Text numberOfLines={1} style={styles.statValue}>
                {activeSummary.highestCategory?.category ?? 'None'}
              </Text>
              <Text style={styles.statSub}>
                {activeSummary.transactionCount} txns in period
              </Text>
            </OceanCard>
          </View>
        </View>

        {/* Weekly & Monthly Comparisons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Period Comparisons</Text>
          <View style={styles.stackGap}>
            <ComparisonBannerCard metric={comparisons.expenseComparison} />
            <ComparisonBannerCard metric={comparisons.savingsComparison} />
            {comparisons.topCategoryComparison && (
              <ComparisonBannerCard metric={comparisons.topCategoryComparison} />
            )}
          </View>
        </View>

        {/* Spending Trend Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending Trend</Text>
          <OceanCard>
            <SpendingTrendChart data={dailyTrend} currency={currency} />
          </OceanCard>
        </View>

        {/* Income vs Expense Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Income vs Expenses (6 Months)</Text>
          <OceanCard>
            <IncomeExpenseBarChart data={monthlySeries} currency={currency} />
          </OceanCard>
        </View>

        {/* Category Breakdown */}
        <View style={styles.section}>
          <View style={styles.rowHeader}>
            <Text style={styles.sectionTitle}>Category Breakdown</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/analytics')}
              style={styles.linkBtn}>
              <Text style={styles.linkText}>Details</Text>
              <ArrowRight size={14} color={OceanBreezeColors.primaryBlue} />
            </Pressable>
          </View>
          <OceanCard>
            <CategoryBreakdownChart items={categoryBreakdown} currency={currency} />
          </OceanCard>
        </View>

        {/* Monthly Budget Progress */}
        <View style={styles.section}>
          <View style={styles.rowHeader}>
            <Text style={styles.sectionTitle}>Monthly Budget</Text>
            <Pressable
              onPress={() => router.push('/budget')}
              style={styles.linkBtn}>
              <Text style={styles.linkText}>Manage</Text>
              <ArrowRight size={14} color={OceanBreezeColors.primaryBlue} />
            </Pressable>
          </View>
          <BudgetProgressCard
            title={`Overall Budget (${toISODate(now).slice(0, 7)})`}
            limit={budgetStatus.monthlyLimit}
            spent={budgetStatus.totalSpent}
            remaining={budgetStatus.remaining}
            usedPercent={budgetStatus.usedPercent}
            status={budgetStatus.overallStatus}
            currency={currency}
            onPress={() => router.push('/budget')}
          />
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.rowHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/activity')}
              style={styles.linkBtn}>
              <Text style={styles.linkText}>See All</Text>
              <ArrowRight size={14} color={OceanBreezeColors.primaryBlue} />
            </Pressable>
          </View>
          <View style={styles.stackGap}>
            {recentTransactions.length === 0 ? (
              <OceanCard>
                <Text style={styles.emptyText}>
                  No transactions yet. Tap + below to add your first entry.
                </Text>
              </OceanCard>
            ) : (
              recentTransactions.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  currency={currency}
                  onPress={() => router.push(`/transaction/${tx.id}`)}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: OceanBreezeColors.secondaryText,
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingTop: 10,
    paddingBottom: OceanBreezeSpacing.bottomTabClearance,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: 23,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
    letterSpacing: -0.3,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
    marginTop: 2,
  },
  budgetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: OceanBreezeRadii.pill,
  },
  budgetPillText: {
    color: OceanBreezeColors.primaryBlue,
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: OceanBreezeColors.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    gap: 5,
    paddingVertical: 14,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: OceanBreezeColors.secondaryCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  statSub: {
    fontSize: 11,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
  },
  stackGap: {
    gap: 10,
  },
  emptyText: {
    fontSize: 13.5,
    color: OceanBreezeColors.secondaryText,
    textAlign: 'center',
    paddingVertical: 8,
  },
});
