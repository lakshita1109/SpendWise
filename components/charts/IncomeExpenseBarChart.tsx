import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { OceanBreezeColors } from '@/constants/theme';
import { CurrencyCode } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';

interface BarItem {
  label: string;
  income: number;
  expense: number;
}

interface IncomeExpenseBarChartProps {
  data: BarItem[];
  currency: CurrencyCode;
  height?: number;
}

export function IncomeExpenseBarChart({
  data,
  currency,
  height = 165,
}: IncomeExpenseBarChartProps) {
  const [width, setWidth] = useState(300);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setWidth(w);
  };

  const maxVal = Math.max(
    ...data.flatMap((d) => [d.income, d.expense]),
    1000
  );

  const paddingTop = 14;
  const paddingBottom = 26;
  const paddingX = 8;
  const chartH = height - paddingTop - paddingBottom;
  const groupWidth = (width - paddingX * 2) / Math.max(1, data.length);
  const barWidth = Math.min(14, Math.max(6, groupWidth * 0.28));

  return (
    <View onLayout={onLayout} style={styles.wrapper}>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.dot,
              { backgroundColor: OceanBreezeColors.incomeGreen },
            ]}
          />
          <Text style={styles.legendText}>Income</Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.dot,
              { backgroundColor: OceanBreezeColors.expenseCoral },
            ]}
          />
          <Text style={styles.legendText}>Expenses</Text>
        </View>
        <Text style={styles.maxLabel}>
          Max {formatCurrency(maxVal, currency, { compact: true })}
        </Text>
      </View>

      <Svg width={width} height={height}>
        {[0, 0.5, 1].map((r) => (
          <Line
            key={r}
            x1={paddingX}
            y1={paddingTop + chartH * r}
            x2={width - paddingX}
            y2={paddingTop + chartH * r}
            stroke={OceanBreezeColors.border}
            strokeDasharray="4 4"
            strokeWidth={1}
          />
        ))}

        {data.map((item, idx) => {
          const cx = paddingX + groupWidth * idx + groupWidth / 2;
          const incH = Math.max(item.income > 0 ? 4 : 0, (item.income / maxVal) * chartH);
          const expH = Math.max(item.expense > 0 ? 4 : 0, (item.expense / maxVal) * chartH);

          return (
            <React.Fragment key={`${item.label}-${idx}`}>
              <Rect
                x={cx - barWidth - 2}
                y={paddingTop + chartH - incH}
                width={barWidth}
                height={incH}
                rx={5}
                fill={OceanBreezeColors.incomeGreen}
              />
              <Rect
                x={cx + 2}
                y={paddingTop + chartH - expH}
                width={barWidth}
                height={expH}
                rx={5}
                fill={OceanBreezeColors.expenseCoral}
              />
            </React.Fragment>
          );
        })}
      </Svg>

      <View style={[styles.labelsRow, { paddingHorizontal: paddingX }]}>
        {data.map((d, idx) => (
          <Text key={`${d.label}-${idx}`} style={styles.barLabel}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  maxLabel: {
    marginLeft: 'auto',
    fontSize: 11,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: -20,
  },
  barLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
});
