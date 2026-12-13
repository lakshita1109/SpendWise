import type {
  CurrencyCode,
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
} from '@/types/finance';

export interface CategoryMeta {
  name: string;
  icon: string;
  color: string;
  softBg: string;
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food & Dining',
  'Shopping',
  'Transportation',
  'Entertainment',
  'Education',
  'Health',
  'Bills',
  'Travel',
  'Groceries',
  'Subscriptions',
  'Others',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary',
  'Freelance',
  'Pocket Money',
  'Business',
  'Investments',
  'Gifts',
  'Others',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
];

export const CURRENCIES: {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
}[] = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
];

export const CATEGORY_META: Record<string, CategoryMeta> = {
  'Food & Dining': {
    name: 'Food & Dining',
    icon: 'Utensils',
    color: '#3987E8',
    softBg: '#E6F1FF',
  },
  Shopping: {
    name: 'Shopping',
    icon: 'ShoppingBag',
    color: '#5C9CE6',
    softBg: '#E9F3FF',
  },
  Transportation: {
    name: 'Transportation',
    icon: 'Car',
    color: '#2463A6',
    softBg: '#E2EEFD',
  },
  Entertainment: {
    name: 'Entertainment',
    icon: 'Film',
    color: '#75BDF2',
    softBg: '#EAF6FF',
  },
  Education: {
    name: 'Education',
    icon: 'GraduationCap',
    color: '#3D7DC9',
    softBg: '#E6F0FC',
  },
  Health: {
    name: 'Health',
    icon: 'HeartPulse',
    color: '#EF8585',
    softBg: '#FDEDED',
  },
  Bills: {
    name: 'Bills',
    icon: 'Receipt',
    color: '#E59A3C',
    softBg: '#FEF4E6',
  },
  Travel: {
    name: 'Travel',
    icon: 'Plane',
    color: '#4B9FE1',
    softBg: '#E5F4FF',
  },
  Groceries: {
    name: 'Groceries',
    icon: 'ShoppingCart',
    color: '#55B98A',
    softBg: '#E7F7F0',
  },
  Subscriptions: {
    name: 'Subscriptions',
    icon: 'Repeat',
    color: '#6B8FD4',
    softBg: '#EBF0FC',
  },
  Salary: {
    name: 'Salary',
    icon: 'Briefcase',
    color: '#55B98A',
    softBg: '#E7F7F0',
  },
  Freelance: {
    name: 'Freelance',
    icon: 'Laptop',
    color: '#3987E8',
    softBg: '#E6F1FF',
  },
  'Pocket Money': {
    name: 'Pocket Money',
    icon: 'Wallet',
    color: '#5AB8A4',
    softBg: '#E6F6F2',
  },
  Business: {
    name: 'Business',
    icon: 'TrendingUp',
    color: '#2463A6',
    softBg: '#E2EEFD',
  },
  Investments: {
    name: 'Investments',
    icon: 'Landmark',
    color: '#4BA37B',
    softBg: '#E5F6EE',
  },
  Gifts: {
    name: 'Gifts',
    icon: 'Gift',
    color: '#75BDF2',
    softBg: '#EAF6FF',
  },
  Others: {
    name: 'Others',
    icon: 'CircleDot',
    color: '#7589A3',
    softBg: '#EDF2F7',
  },
};

export function getCategoryMeta(category: string): CategoryMeta {
  return CATEGORY_META[category] ?? CATEGORY_META.Others;
}
