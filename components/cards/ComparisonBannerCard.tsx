import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { OceanCard } from '@/components/common/OceanCard';
import { OceanBreezeColors } from '@/constants/theme';
import { ComparisonMetric } from '@/types/finance';

interface ComparisonBannerCardProps {
  metric: ComparisonMetric;
}

export function ComparisonBannerCard({ metric }: ComparisonBannerCardProps) {
  const isPositive = metric.sentiment === 'positive';
  const isNegative = metric.sentiment === 'negative';

  const tintColor = isPositive
    ? OceanBreezeColors.incomeGreen
    : isNegative
      ? OceanBreezeColors.expenseCoral
      : OceanBreezeColors.primaryBlue;

  const badgeBg = isPositive
    ? OceanBreezeColors.incomeGreenSoft
    : isNegative
      ? OceanBreezeColors.expenseCoralSoft
      : OceanBreezeColors.secondaryCard;

  const ArrowIcon =
    metric.direction === 'up'
      ? ArrowUpRight
      : metric.direction === 'down'
        ? ArrowDownRight
        : Minus;

  return (
    <OceanCard style={styles.card}>
      <View style={[styles.iconPill, { backgroundColor: badgeBg }]}>
        <ArrowIcon size={17} color={tintColor} />
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.title}>{metric.label}</Text>
          <View style={[styles.pctBadge, { backgroundColor: badgeBg }]}>
            <Text style={[styles.pctText, { color: tintColor }]}>
              {metric.direction === 'up' ? '+' : metric.direction === 'down' ? '-' : ''}
              {metric.percentageChange}%
            </Text>
          </View>
        </View>
        <Text style={styles.message}>{metric.message}</Text>
      </View>
    </OceanCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  pctBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  pctText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  message: {
    fontSize: 12.5,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
    lineHeight: 17,
  },
});
