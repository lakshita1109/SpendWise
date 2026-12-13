import { AlertTriangle, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OceanCard } from '@/components/common/OceanCard';
import { OceanBreezeColors, OceanBreezeRadii } from '@/constants/theme';
import { CurrencyCode } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';

interface BudgetProgressCardProps {
  title: string;
  limit: number;
  spent: number;
  remaining: number;
  usedPercent: number;
  status: 'healthy' | 'warning' | 'exceeded';
  currency: CurrencyCode;
  onPress?: () => void;
}

export function BudgetProgressCard({
  title,
  limit,
  spent,
  remaining,
  usedPercent,
  status,
  currency,
  onPress,
}: BudgetProgressCardProps) {
  const barColor =
    status === 'exceeded'
      ? OceanBreezeColors.expenseCoral
      : status === 'warning'
        ? OceanBreezeColors.warningAmber
        : OceanBreezeColors.primaryBlue;

  const badgeBg =
    status === 'exceeded'
      ? OceanBreezeColors.expenseCoralSoft
      : status === 'warning'
        ? OceanBreezeColors.warningAmberSoft
        : OceanBreezeColors.secondaryCard;

  const clampedWidth = Math.min(100, Math.max(0, usedPercent));

  const content = (
    <OceanCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {status !== 'healthy' && (
            <View style={[styles.warnPill, { backgroundColor: badgeBg }]}>
              <AlertTriangle size={12} color={barColor} />
              <Text style={[styles.warnText, { color: barColor }]}>
                {status === 'exceeded' ? 'Limit exceeded' : 'Near limit'}
              </Text>
            </View>
          )}
        </View>
        {onPress && (
          <ChevronRight size={18} color={OceanBreezeColors.secondaryText} />
        )}
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statText}>
          Spent:{' '}
          <Text style={styles.statBold}>{formatCurrency(spent, currency)}</Text>
        </Text>
        <Text style={styles.statText}>
          Limit:{' '}
          <Text style={styles.statBold}>{formatCurrency(limit, currency)}</Text>
        </Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${clampedWidth}%`, backgroundColor: barColor },
          ]}
        />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>
          Remaining:{' '}
          <Text style={[styles.footerBold, { color: barColor }]}>
            {formatCurrency(remaining, currency)}
          </Text>
        </Text>
        <Text style={[styles.pctText, { color: barColor }]}>{usedPercent}% used</Text>
      </View>
    </OceanCard>
  );

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.92 }}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  warnPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: OceanBreezeRadii.pill,
  },
  warnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 13,
    color: OceanBreezeColors.secondaryText,
  },
  statBold: {
    color: OceanBreezeColors.primaryText,
    fontWeight: '700',
  },
  track: {
    height: 10,
    backgroundColor: OceanBreezeColors.secondaryCard,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12.5,
    color: OceanBreezeColors.secondaryText,
  },
  footerBold: {
    fontWeight: '700',
  },
  pctText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
