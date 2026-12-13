import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

import { OceanBreezeColors } from '@/constants/theme';
import { CurrencyCode } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';

interface TrendPoint {
  label: string;
  expense: number;
}

interface SpendingTrendChartProps {
  data: TrendPoint[];
  currency: CurrencyCode;
  height?: number;
  accentColor?: string;
}

export function SpendingTrendChart({
  data,
  currency,
  height = 155,
  accentColor = OceanBreezeColors.primaryBlue,
}: SpendingTrendChartProps) {
  const [width, setWidth] = useState(300);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setWidth(w);
  };

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No spending data in this period</Text>
      </View>
    );
  }

  const paddingLeft = 10;
  const paddingRight = 10;
  const paddingTop = 16;
  const paddingBottom = 28;
  const chartW = Math.max(120, width - paddingLeft - paddingRight);
  const chartH = height - paddingTop - paddingBottom;

  const maxVal = Math.max(...data.map((d) => d.expense), 100);
  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? paddingLeft + chartW / 2
        : paddingLeft + (i / (data.length - 1)) * chartW;
    const y = paddingTop + chartH - (d.expense / maxVal) * chartH;
    return { x, y, ...d };
  });

  const buildSmoothPath = () => {
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath();
  const baseLineY = paddingTop + chartH;
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${baseLineY} L ${points[0].x} ${baseLineY} Z`
      : '';

  const labelStep = data.length > 10 ? Math.ceil(data.length / 6) : 1;
  const peakPoint = points.reduce(
    (best, cur) => (cur.expense > best.expense ? cur : best),
    points[0]
  );

  return (
    <View onLayout={onLayout} style={styles.wrapper}>
      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>
          Peak: {formatCurrency(peakPoint.expense, currency)}
        </Text>
        <Text style={styles.metaSub}>
          {data.length} {data.length === 1 ? 'day' : 'days'}
        </Text>
      </View>

      <Svg width={width} height={height}>
        <Defs>
          <SvgLinearGradient id="oceanArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={accentColor} stopOpacity="0.28" />
            <Stop offset="1" stopColor={OceanBreezeColors.lightCyan} stopOpacity="0.02" />
          </SvgLinearGradient>
        </Defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = paddingTop + chartH * ratio;
          return (
            <Line
              key={ratio}
              x1={paddingLeft}
              y1={y}
              x2={width - paddingRight}
              y2={y}
              stroke={OceanBreezeColors.border}
              strokeDasharray="4 4"
              strokeWidth={1}
            />
          );
        })}

        {areaPath ? <Path d={areaPath} fill="url(#oceanArea)" /> : null}
        <Path
          d={linePath}
          fill="none"
          stroke={accentColor}
          strokeWidth={2.8}
          strokeLinecap="round"
        />

        {points.length <= 16 &&
          points.map((pt, idx) => (
            <Circle
              key={`${pt.label}-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={pt === peakPoint && pt.expense > 0 ? 4.5 : 3}
              fill={OceanBreezeColors.white}
              stroke={accentColor}
              strokeWidth={2.2}
            />
          ))}
      </Svg>

      <View style={[styles.xLabels, { paddingHorizontal: paddingLeft }]}>
        {points.map((pt, idx) =>
          idx % labelStep === 0 || idx === points.length - 1 ? (
            <Text key={`${pt.label}-${idx}`} style={styles.xLabelText}>
              {pt.label}
            </Text>
          ) : null
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.primaryBlue,
  },
  metaSub: {
    fontSize: 11,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
  },
  xLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -20,
  },
  xLabelText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  empty: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: OceanBreezeColors.secondaryText,
  },
});
