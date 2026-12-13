import { LinearGradient } from 'expo-linear-gradient';
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  OceanBreezeColors,
  OceanBreezeGradients,
  OceanBreezeRadii,
  OceanBreezeShadows,
} from '@/constants/theme';
import { CurrencyCode } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';

interface HeroBalanceCardProps {
  currency: CurrencyCode;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  remainingBudget: number;
  currentSavingsBalance: number;
}

export function HeroBalanceCard({
  currency,
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  remainingBudget,
  currentSavingsBalance,
}: HeroBalanceCardProps) {
  return (
    <LinearGradient
      colors={OceanBreezeGradients.heroCard}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.eyebrow}>Current Savings Balance</Text>
          <Text style={styles.heroAmount}>
            {formatCurrency(currentSavingsBalance, currency)}
          </Text>
        </View>
        <View style={styles.badge}>
          <PiggyBank size={15} color={OceanBreezeColors.white} />
          <Text style={styles.badgeText}>
            {monthlySavings >= 0 ? '+' : ''}
            {formatCurrency(monthlySavings, currency, { compact: true })} mo
          </Text>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricPill}>
          <View style={styles.metricHeader}>
            <ArrowDownLeft size={14} color="#BCECD4" />
            <Text style={styles.metricLabel}>Income</Text>
          </View>
          <Text style={styles.metricValue}>
            {formatCurrency(monthlyIncome, currency)}
          </Text>
        </View>

        <View style={styles.metricPill}>
          <View style={styles.metricHeader}>
            <ArrowUpRight size={14} color="#FFD2D2" />
            <Text style={styles.metricLabel}>Expenses</Text>
          </View>
          <Text style={styles.metricValue}>
            {formatCurrency(monthlyExpenses, currency)}
          </Text>
        </View>

        <View style={styles.metricPill}>
          <View style={styles.metricHeader}>
            <Wallet size={14} color="#D8EEFF" />
            <Text style={styles.metricLabel}>Budget Left</Text>
          </View>
          <Text style={styles.metricValue}>
            {formatCurrency(remainingBudget, currency)}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: OceanBreezeRadii.card,
    padding: 20,
    ...OceanBreezeShadows.button,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  eyebrow: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 4,
  },
  heroAmount: {
    color: OceanBreezeColors.white,
    fontSize: 31,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: OceanBreezeRadii.pill,
  },
  badgeText: {
    color: OceanBreezeColors.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  metricPill: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  metricLabel: {
    color: 'rgba(255, 255, 255, 0.86)',
    fontSize: 11,
    fontWeight: '600',
  },
  metricValue: {
    color: OceanBreezeColors.white,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
