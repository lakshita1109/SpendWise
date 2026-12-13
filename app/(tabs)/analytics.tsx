import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Lightbulb,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ComparisonBannerCard } from '@/components/cards/ComparisonBannerCard';
import { CategoryBreakdownChart } from '@/components/charts/CategoryBreakdownChart';
import { IncomeExpenseBarChart } from '@/components/charts/IncomeExpenseBarChart';
import { SpendingTrendChart } from '@/components/charts/SpendingTrendChart';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { OceanCard } from '@/components/common/OceanCard';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import {
  buildPeriodComparisons,
  calculateCategoryBreakdown,
  calculatePeriodSummary,
  getDailySpendingSeries,
  getMonthlySeries,
} from '@/services/financeCalculator';
import { generateFinancialInsights } from '@/services/insightsEngine';
import { formatCurrency } from '@/utils/currency';
import { getPeriodRange } from '@/utils/date';

type AnalyticsTab = 'weekly' | 'monthly' | 'categories';

export default function AnalyticsScreen() {
  const { transactions, budget, savingsGoals, settings } = useSpendWise();
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('weekly');
  const currency = settings.currency;
  const now = useMemo(() => new Date(), []);

  const thisWeekRange = useMemo(() => getPeriodRange('this_week', undefined, now), [now]);
  const lastWeekRange = useMemo(() => getPeriodRange('last_week', undefined, now), [now]);
  const thisMonthRange = useMemo(() => getPeriodRange('this_month', undefined, now), [now]);
  const lastMonthRange = useMemo(() => getPeriodRange('last_month', undefined, now), [now]);

  const thisWeekSummary = useMemo(
    () => calculatePeriodSummary(transactions, thisWeekRange),
    [transactions, thisWeekRange]
  );
  const thisMonthSummary = useMemo(
    () => calculatePeriodSummary(transactions, thisMonthRange),
    [transactions, thisMonthRange]
  );

  const weeklyComparisons = useMemo(
    () => buildPeriodComparisons(transactions, 'this_week', undefined, currency, now),
    [transactions, currency, now]
  );
  const monthlyComparisons = useMemo(
    () => buildPeriodComparisons(transactions, 'this_month', undefined, currency, now),
    [transactions, currency, now]
  );

  const weeklyDailySeries = useMemo(
    () => getDailySpendingSeries(transactions, thisWeekRange),
    [transactions, thisWeekRange]
  );
  const monthlyDailySeries = useMemo(
    () => getDailySpendingSeries(transactions, thisMonthRange),
    [transactions, thisMonthRange]
  );
  const sixMonthSeries = useMemo(
    () => getMonthlySeries(transactions, 6, now),
    [transactions, now]
  );

  const highestWeekDay = useMemo(() => {
    const sorted = [...weeklyDailySeries].sort((a, b) => b.expense - a.expense);
    return sorted[0] ?? null;
  }, [weeklyDailySeries]);

  const categoryBreakdown = useMemo(
    () =>
      calculateCategoryBreakdown(
        transactions,
        activeTab === 'weekly' ? thisWeekRange : thisMonthRange,
        activeTab === 'weekly' ? lastWeekRange : lastMonthRange
      ),
    [transactions, activeTab, thisWeekRange, thisMonthRange, lastWeekRange, lastMonthRange]
  );

  const insights = useMemo(
    () =>
      generateFinancialInsights({
        transactions,
        budget,
        savingsGoals,
        currency,
        refDate: now,
      }),
    [transactions, budget, savingsGoals, currency, now]
  );

  return (
    <ScreenWrapper>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Analytics & Insights</Text>
          <Text style={styles.subtitle}>
            Understand spending patterns and month-over-month shifts
          </Text>
        </View>

        {/* Segment Switch */}
        <View style={styles.segmentWrap}>
          {(
            [
              { key: 'weekly', label: 'Weekly' },
              { key: 'monthly', label: 'Monthly' },
              { key: 'categories', label: 'Categories' },
            ] as { key: AnalyticsTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
                <Text
                  style={[
                    styles.segmentText,
                    active && styles.segmentTextActive,
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* WEEKLY ANALYSIS */}
        {activeTab === 'weekly' && (
          <View style={styles.sectionGap}>
            <View style={styles.kpiRow}>
              <OceanCard style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>This Week Spent</Text>
                <Text style={styles.kpiVal}>
                  {formatCurrency(thisWeekSummary.totalExpenses, currency)}
                </Text>
              </OceanCard>
              <OceanCard style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Daily Average</Text>
                <Text style={styles.kpiVal}>
                  {formatCurrency(thisWeekSummary.dailyAverageExpense, currency)}
                </Text>
              </OceanCard>
            </View>

            <OceanCard style={styles.highlightRow}>
              <View style={styles.highlightLeft}>
                <Text style={styles.kpiLabel}>Highest Spending Day</Text>
                <Text style={styles.highlightVal}>
                  {highestWeekDay && highestWeekDay.expense > 0
                    ? `${highestWeekDay.label} • ${formatCurrency(highestWeekDay.expense, currency)}`
                    : 'No expenses logged this week'}
                </Text>
              </View>
            </OceanCard>

            <ComparisonBannerCard metric={weeklyComparisons.expenseComparison} />
            {weeklyComparisons.topCategoryComparison && (
              <ComparisonBannerCard
                metric={weeklyComparisons.topCategoryComparison}
              />
            )}

            <OceanCard>
              <Text style={styles.cardHeading}>Daily Expenses (Mon – Sun)</Text>
              <SpendingTrendChart data={weeklyDailySeries} currency={currency} />
            </OceanCard>
          </View>
        )}

        {/* MONTHLY ANALYSIS */}
        {activeTab === 'monthly' && (
          <View style={styles.sectionGap}>
            <View style={styles.kpiRow}>
              <OceanCard style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Month Income</Text>
                <Text
                  style={[
                    styles.kpiVal,
                    { color: OceanBreezeColors.incomeGreen },
                  ]}>
                  {formatCurrency(thisMonthSummary.totalIncome, currency)}
                </Text>
              </OceanCard>
              <OceanCard style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Month Expenses</Text>
                <Text
                  style={[
                    styles.kpiVal,
                    { color: OceanBreezeColors.expenseCoral },
                  ]}>
                  {formatCurrency(thisMonthSummary.totalExpenses, currency)}
                </Text>
              </OceanCard>
            </View>

            <ComparisonBannerCard metric={monthlyComparisons.incomeComparison} />
            <ComparisonBannerCard metric={monthlyComparisons.expenseComparison} />
            <ComparisonBannerCard metric={monthlyComparisons.savingsComparison} />

            <OceanCard>
              <Text style={styles.cardHeading}>Monthly Income vs Expenses</Text>
              <IncomeExpenseBarChart data={sixMonthSeries} currency={currency} />
            </OceanCard>

            <OceanCard>
              <Text style={styles.cardHeading}>Daily Spending Curve (This Month)</Text>
              <SpendingTrendChart data={monthlyDailySeries} currency={currency} />
            </OceanCard>
          </View>
        )}

        {/* CATEGORY ANALYSIS */}
        {activeTab === 'categories' && (
          <View style={styles.sectionGap}>
            <View style={styles.kpiRow}>
              <OceanCard style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Highest Category</Text>
                <Text numberOfLines={1} style={styles.kpiVal}>
                  {thisMonthSummary.highestCategory?.category ?? 'None'}
                </Text>
                {thisMonthSummary.highestCategory && (
                  <Text style={styles.kpiSub}>
                    {formatCurrency(thisMonthSummary.highestCategory.amount, currency)} (
                    {thisMonthSummary.highestCategory.percentage}%)
                  </Text>
                )}
              </OceanCard>
              <OceanCard style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Lowest Category</Text>
                <Text numberOfLines={1} style={styles.kpiVal}>
                  {thisMonthSummary.lowestCategory?.category ?? 'None'}
                </Text>
                {thisMonthSummary.lowestCategory && (
                  <Text style={styles.kpiSub}>
                    {formatCurrency(thisMonthSummary.lowestCategory.amount, currency)} (
                    {thisMonthSummary.lowestCategory.percentage}%)
                  </Text>
                )}
              </OceanCard>
            </View>

            <OceanCard>
              <Text style={styles.cardHeading}>Category Share (This Month)</Text>
              <CategoryBreakdownChart
                items={categoryBreakdown}
                currency={currency}
                maxItems={6}
              />
            </OceanCard>

            <View style={styles.sectionGap}>
              {categoryBreakdown.map((item) => {
                const up = item.changePercent > 0;
                const down = item.changePercent < 0;
                const deltaColor = up
                  ? OceanBreezeColors.expenseCoral
                  : down
                    ? OceanBreezeColors.incomeGreen
                    : OceanBreezeColors.secondaryText;

                return (
                  <OceanCard key={item.category} style={styles.catCard}>
                    <View style={styles.catTop}>
                      <View style={styles.catLeft}>
                        <CategoryIcon category={item.category} />
                        <View>
                          <Text style={styles.catName}>{item.category}</Text>
                          <Text style={styles.catMeta}>
                            {item.count} {item.count === 1 ? 'txn' : 'txns'} •{' '}
                            {item.percentage}% of total
                          </Text>
                        </View>
                      </View>

                      <View style={styles.catRight}>
                        <Text style={styles.catAmount}>
                          {formatCurrency(item.amount, currency)}
                        </Text>
                        <View style={styles.deltaRow}>
                          {up ? (
                            <ArrowUpRight size={13} color={deltaColor} />
                          ) : down ? (
                            <ArrowDownRight size={13} color={deltaColor} />
                          ) : null}
                          <Text style={[styles.deltaText, { color: deltaColor }]}>
                            {item.previousAmount === 0
                              ? 'New'
                              : `${up ? '+' : ''}${item.changePercent}% vs last mo`}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.catTrack}>
                      <View
                        style={[
                          styles.catFill,
                          {
                            width: `${Math.min(100, item.percentage)}%`,
                            backgroundColor: item.color,
                          },
                        ]}
                      />
                    </View>
                  </OceanCard>
                );
              })}
            </View>
          </View>
        )}

        {/* DYNAMIC FINANCIAL INSIGHTS */}
        <View style={styles.insightsSection}>
          <View style={styles.insightsHeader}>
            <Sparkles size={18} color={OceanBreezeColors.primaryBlue} />
            <Text style={styles.insightsTitle}>Smart Financial Insights</Text>
          </View>

          {insights.length === 0 ? (
            <OceanCard>
              <Text style={styles.kpiSub}>
                Add transactions and goals to unlock personalized insights.
              </Text>
            </OceanCard>
          ) : (
            insights.map((ins) => {
              const toneColor =
                ins.tone === 'positive'
                  ? OceanBreezeColors.incomeGreen
                  : ins.tone === 'warning'
                    ? OceanBreezeColors.expenseCoral
                    : OceanBreezeColors.primaryBlue;
              const toneBg =
                ins.tone === 'positive'
                  ? OceanBreezeColors.incomeGreenSoft
                  : ins.tone === 'warning'
                    ? OceanBreezeColors.expenseCoralSoft
                    : OceanBreezeColors.secondaryCard;
              const ToneIcon =
                ins.tone === 'positive'
                  ? TrendingDown
                  : ins.tone === 'warning'
                    ? AlertCircle
                    : Lightbulb;

              return (
                <OceanCard key={ins.id} style={styles.insightCard}>
                  <View style={[styles.insightIcon, { backgroundColor: toneBg }]}>
                    <ToneIcon size={18} color={toneColor} />
                  </View>
                  <View style={styles.insightBody}>
                    <View style={styles.insightTop}>
                      <Text style={styles.insightName}>{ins.title}</Text>
                      {ins.metric && (
                        <View
                          style={[
                            styles.insightBadge,
                            { backgroundColor: toneBg },
                          ]}>
                          <Text style={[styles.insightMetric, { color: toneColor }]}>
                            {ins.metric}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.insightMsg}>{ins.message}</Text>
                  </View>
                </OceanCard>
              );
            })
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingTop: 10,
    paddingBottom: OceanBreezeSpacing.bottomTabClearance,
    gap: 16,
  },
  header: {
    gap: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: OceanBreezeColors.secondaryCard,
    padding: 4,
    borderRadius: OceanBreezeRadii.pill,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: OceanBreezeRadii.pill,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: OceanBreezeColors.primaryBlue,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: OceanBreezeColors.secondaryText,
  },
  segmentTextActive: {
    color: OceanBreezeColors.white,
  },
  sectionGap: {
    gap: 12,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    gap: 4,
    paddingVertical: 14,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  kpiVal: {
    fontSize: 18,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  kpiSub: {
    fontSize: 12,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
  },
  highlightRow: {
    paddingVertical: 14,
  },
  highlightLeft: {
    gap: 4,
  },
  highlightVal: {
    fontSize: 15.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
    marginBottom: 10,
  },
  catCard: {
    gap: 10,
    paddingVertical: 14,
  },
  catTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  catName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  catMeta: {
    fontSize: 12,
    color: OceanBreezeColors.secondaryText,
    marginTop: 1,
  },
  catRight: {
    alignItems: 'flex-end',
  },
  catAmount: {
    fontSize: 14.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  deltaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  deltaText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  catTrack: {
    height: 7,
    backgroundColor: OceanBreezeColors.secondaryCard,
    borderRadius: 999,
    overflow: 'hidden',
  },
  catFill: {
    height: '100%',
    borderRadius: 999,
  },
  insightsSection: {
    gap: 10,
    marginTop: 4,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  insightsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
  },
  insightIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightBody: {
    flex: 1,
    gap: 3,
  },
  insightTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  insightName: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  insightBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  insightMetric: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  insightMsg: {
    fontSize: 12.5,
    color: OceanBreezeColors.secondaryText,
    lineHeight: 17,
  },
});
