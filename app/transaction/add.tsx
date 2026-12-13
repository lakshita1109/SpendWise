import { router } from 'expo-router';
import React from 'react';

import { TransactionForm } from '@/components/transactions/TransactionForm';
import { useSpendWise } from '@/hooks/useSpendWise';

export default function AddTransactionScreen() {
  const { settings, addTransaction } = useSpendWise();

  return (
    <TransactionForm
      mode="add"
      currency={settings.currency}
      onCancel={() => router.back()}
      onSave={async (payload) => {
        await addTransaction(payload);
        router.back();
      }}
    />
  );
}
