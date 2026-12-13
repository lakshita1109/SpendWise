import { CURRENCIES } from '@/constants/categories';
import type { CurrencyCode } from '@/types/finance';

export function getCurrencyMeta(code: CurrencyCode = 'INR') {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'INR',
  options?: { compact?: boolean; showSign?: boolean }
): string {
  const meta = getCurrencyMeta(currency);
  const absValue = Math.abs(amount);
  const sign = amount < 0 ? '-' : options?.showSign && amount > 0 ? '+' : '';

  if (options?.compact && absValue >= 1000) {
    if (currency === 'INR') {
      if (absValue >= 100000) {
        return `${sign}${meta.symbol}${(absValue / 100000).toFixed(1).replace(/\.0$/, '')}L`;
      }
      return `${sign}${meta.symbol}${(absValue / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }
    return `${sign}${meta.symbol}${(absValue / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }

  try {
    const formatted = new Intl.NumberFormat(meta.locale, {
      maximumFractionDigits: absValue % 1 === 0 ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(Math.round(absValue * 100) / 100);
    return `${sign}${meta.symbol}${formatted}`;
  } catch {
    return `${sign}${meta.symbol}${Math.round(absValue).toLocaleString()}`;
  }
}
