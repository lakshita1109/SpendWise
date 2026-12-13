import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { OceanBreezeColors } from '@/constants/theme';
import { CategoryBreakdownItem, CurrencyCode } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';

interface CategoryBreakdownChartProps {
  items: CategoryBreakdownItem[];
  currency: CurrencyCode;
  maxItems?: number;
}

export function CategoryBreakdownChart({
  items,
  currency,
  maxItems = 5,
}: CategoryBreakdownChartProps) {
  const total = items.reduce((sum, i) => sum + i.amount, 0);

  if (items.length === 0 || total === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No expenses recorded in this period.</Text>
      </View>
    );
  }

  const topItems = items.slice(0, maxItems);
  const size = 122;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <View style={styles.container}>
      <View style={styles.ringWrap}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={OceanBreezeColors.secondaryCard}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {items.map((item) => {
            const fraction = item.amount / total;
            const segmentLength = fraction * circumference;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += segmentLength;

            return (
              <Circle
                key={item.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={item.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={`${segmentLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
          })}
        </Svg>
        <View style={styles.ringCenter}>
          <Text style={styles.ringLabel}>Total</Text>
          <Text style={styles.ringAmount}>
            {formatCurrency(total, currency, { compact: true })}
          </Text>
        </View>
      </View>

      <View style={styles.legendList}>
        {topItems.map((item) => (
          <View key={item.category} style={styles.legendRow}>
            <View style={styles.legendLeft}>
              <View style={[styles.colorDot, { backgroundColor: item.color }]} />
              <Text numberOfLines={1} style={styles.catName}>
                {item.category}
              </Text>
            </View>
            <Text style={styles.catPct}>{item.percentage}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  ringWrap: {
    width: 122,
    height: 122,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  ringLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  ringAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
    marginTop: 1,
  },
  legendList: {
    flex: 1,
    gap: 9,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  catName: {
    fontSize: 13,
    fontWeight: '600',
    color: OceanBreezeColors.primaryText,
    flex: 1,
  },
  catPct: {
    fontSize: 13,
    fontWeight: '700',
    color: OceanBreezeColors.secondaryText,
  },
  empty: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: OceanBreezeColors.secondaryText,
  },
});
