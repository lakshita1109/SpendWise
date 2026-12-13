import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { CurrencyCode, Transaction } from '@/types/finance';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildTransactionsCsv(
  transactions: Transaction[],
  currency: CurrencyCode
): string {
  const headers = [
    'Date',
    'Type',
    'Category',
    'Amount',
    'Currency',
    'Payment Method',
    'Description',
  ];

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  const rows = sorted.map((t) =>
    [
      escapeCsvCell(t.date),
      escapeCsvCell(t.type),
      escapeCsvCell(t.category),
      escapeCsvCell(t.amount),
      escapeCsvCell(currency),
      escapeCsvCell(t.paymentMethod),
      escapeCsvCell(t.description || ''),
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export async function exportTransactionsToCsv(
  transactions: Transaction[],
  currency: CurrencyCode
): Promise<{ success: boolean; filePath?: string; message: string }> {
  const csv = buildTransactionsCsv(transactions, currency);

  if (Platform.OS === 'web') {
    return {
      success: true,
      message: `Prepared CSV (${transactions.length} transactions).`,
    };
  }

  const filename = `SpendWise_Transactions_${new Date().toISOString().slice(0, 10)}.csv`;
  const file = new File(Paths.cache, filename);
  await file.write(csv);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export SpendWise Transactions',
      UTI: 'public.comma-separated-values-text',
    });
    return {
      success: true,
      filePath: file.uri,
      message: 'Transactions exported as CSV successfully.',
    };
  }

  return {
    success: true,
    filePath: file.uri,
    message: `CSV saved to ${file.uri}`,
  };
}
