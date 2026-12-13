import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/common/CategoryIcon';
import { OceanBreezeColors, OceanBreezeRadii } from '@/constants/theme';
import { CurrencyCode, Transaction } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate } from '@/utils/date';

interface TransactionRowProps {
  transaction: Transaction;
  currency: CurrencyCode;
  onPress?: () => void;
  showDate?: boolean;
}

export function TransactionRow({
  transaction,
  currency,
  onPress,
  showDate = true,
}: TransactionRowProps) {
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome
    ? OceanBreezeColors.incomeGreen
    : OceanBreezeColors.expenseCoral;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && onPress && styles.rowPressed,
      ]}>
      <CategoryIcon category={transaction.category} />

      <View style={styles.middle}>
        <Text numberOfLines={1} style={styles.title}>
          {transaction.description?.trim() || transaction.category}
        </Text>
        <View style={styles.subRow}>
          <Text style={styles.category}>{transaction.category}</Text>
          <View style={styles.dot} />
          <Text style={styles.method}>{transaction.paymentMethod}</Text>
          {showDate && (
            <>
              <View style={styles.dot} />
              <Text style={styles.method}>{formatDisplayDate(transaction.date)}</Text>
            </>
          )}
        </View>
      </View>

      <View style={styles.right}>
        <Text style={[styles.amount, { color: amountColor }]}>
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount, currency)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderRadius: OceanBreezeRadii.cardSmall,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  rowPressed: {
    backgroundColor: OceanBreezeColors.secondaryBg,
  },
  middle: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.primaryBlue,
  },
  method: {
    fontSize: 11.5,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: OceanBreezeColors.secondaryText,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
