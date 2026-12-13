import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { OceanBreezeColors } from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transactions, settings, updateTransaction, deleteTransaction } =
    useSpendWise();

  const existing = transactions.find((t) => t.id === id);

  if (!existing) {
    return (
      <ScreenWrapper style={styles.missing}>
        <Text style={styles.missingTitle}>Transaction not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backLink}>Go Back</Text>
        </Pressable>
      </ScreenWrapper>
    );
  }

  return (
    <TransactionForm
      mode="edit"
      currency={settings.currency}
      initialTransaction={existing}
      onCancel={() => router.back()}
      onSave={async (payload) => {
        await updateTransaction(existing.id, payload);
        router.back();
      }}
      onDelete={async () => {
        await deleteTransaction(existing.id);
        router.back();
      }}
    />
  );
}

const styles = StyleSheet.create({
  missing: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  missingTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  backLink: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
});
