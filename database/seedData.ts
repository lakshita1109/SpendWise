import type {
  BudgetConfig,
  RecurringReminder,
  SavingsGoal,
  Transaction,
  UserSettings,
} from '@/types/finance';
import { addDays, getStartOfWeek, toISODate } from '@/utils/date';

export function createSeedTransactions(refDate: Date = new Date()): Transaction[] {
  const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const todayIso = toISODate(today);
  const weekStart = toISODate(getStartOfWeek(today));
  const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const twoMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 2, 1);
  const threeMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 3, 1);

  const curMonthPrefix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const prevMonthPrefix = `${prevMonthStart.getFullYear()}-${String(prevMonthStart.getMonth() + 1).padStart(2, '0')}`;
  const twoMonthPrefix = `${twoMonthsAgo.getFullYear()}-${String(twoMonthsAgo.getMonth() + 1).padStart(2, '0')}`;
  const threeMonthPrefix = `${threeMonthsAgo.getFullYear()}-${String(threeMonthsAgo.getMonth() + 1).padStart(2, '0')}`;

  const clampToday = (iso: string) => (iso > todayIso ? todayIso : iso);

  const items: Omit<Transaction, 'createdAt' | 'updatedAt'>[] = [
    // Current month income
    {
      id: 'tx-cur-inc-1',
      type: 'income',
      amount: 65000,
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: `${curMonthPrefix}-01`,
      description: 'Monthly tech salary credit',
    },
    {
      id: 'tx-cur-inc-2',
      type: 'income',
      amount: 12500,
      category: 'Freelance',
      paymentMethod: 'UPI',
      date: clampToday(`${curMonthPrefix}-06`),
      description: 'Mobile UI design sprint',
    },
    // This week expenses
    {
      id: 'tx-wk-1',
      type: 'expense',
      amount: 680,
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: todayIso,
      description: 'Lunch bowl & cold brew',
    },
    {
      id: 'tx-wk-2',
      type: 'expense',
      amount: 1450,
      category: 'Groceries',
      paymentMethod: 'UPI',
      date: addDays(todayIso, -1),
      description: 'Fresh produce & dairy basket',
    },
    {
      id: 'tx-wk-3',
      type: 'expense',
      amount: 420,
      category: 'Transportation',
      paymentMethod: 'UPI',
      date: addDays(todayIso, -1),
      description: 'Metro smartcard & cab',
    },
    {
      id: 'tx-wk-4',
      type: 'expense',
      amount: 2150,
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      date: clampToday(addDays(weekStart, 2)),
      description: 'Running socks & workspace organizer',
    },
    {
      id: 'tx-wk-5',
      type: 'expense',
      amount: 890,
      category: 'Food & Dining',
      paymentMethod: 'Debit Card',
      date: clampToday(addDays(weekStart, 1)),
      description: 'Dinner with colleagues',
    },
    {
      id: 'tx-wk-6',
      type: 'expense',
      amount: 649,
      category: 'Subscriptions',
      paymentMethod: 'Credit Card',
      date: clampToday(weekStart),
      description: 'Cloud storage & music bundle',
    },
    // Last week expenses (for weekly comparison)
    {
      id: 'tx-lw-1',
      type: 'expense',
      amount: 540,
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: addDays(weekStart, -2),
      description: 'Cafe snacks & espresso',
    },
    {
      id: 'tx-lw-2',
      type: 'expense',
      amount: 1200,
      category: 'Groceries',
      paymentMethod: 'Debit Card',
      date: addDays(weekStart, -3),
      description: 'Weekly pantry restock',
    },
    {
      id: 'tx-lw-3',
      type: 'expense',
      amount: 780,
      category: 'Transportation',
      paymentMethod: 'UPI',
      date: addDays(weekStart, -4),
      description: 'Airport cab & fuel',
    },
    {
      id: 'tx-lw-4',
      type: 'expense',
      amount: 1850,
      category: 'Bills',
      paymentMethod: 'UPI',
      date: addDays(weekStart, -5),
      description: 'Broadband & electricity bill',
    },
    {
      id: 'tx-lw-5',
      type: 'expense',
      amount: 920,
      category: 'Entertainment',
      paymentMethod: 'Credit Card',
      date: addDays(weekStart, -6),
      description: 'IMAX tickets & popcorn',
    },
    // Earlier this month expenses
    {
      id: 'tx-cm-1',
      type: 'expense',
      amount: 2400,
      category: 'Health',
      paymentMethod: 'Debit Card',
      date: clampToday(`${curMonthPrefix}-03`),
      description: 'Dental checkup & vitamins',
    },
    {
      id: 'tx-cm-2',
      type: 'expense',
      amount: 1650,
      category: 'Education',
      paymentMethod: 'UPI',
      date: clampToday(`${curMonthPrefix}-04`),
      description: 'TypeScript architecture handbook',
    },
    // Previous month transactions
    {
      id: 'tx-pm-inc-1',
      type: 'income',
      amount: 65000,
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: `${prevMonthPrefix}-01`,
      description: 'Monthly salary credit',
    },
    {
      id: 'tx-pm-inc-2',
      type: 'income',
      amount: 5000,
      category: 'Investments',
      paymentMethod: 'Bank Transfer',
      date: `${prevMonthPrefix}-14`,
      description: 'Quarterly dividend payout',
    },
    {
      id: 'tx-pm-exp-1',
      type: 'expense',
      amount: 4600,
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: `${prevMonthPrefix}-05`,
      description: 'Restaurants & cafes',
    },
    {
      id: 'tx-pm-exp-2',
      type: 'expense',
      amount: 3900,
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      date: `${prevMonthPrefix}-09`,
      description: 'Casual apparel & accessories',
    },
    {
      id: 'tx-pm-exp-3',
      type: 'expense',
      amount: 3200,
      category: 'Groceries',
      paymentMethod: 'UPI',
      date: `${prevMonthPrefix}-12`,
      description: 'Monthly supermarket run',
    },
    {
      id: 'tx-pm-exp-4',
      type: 'expense',
      amount: 2700,
      category: 'Bills',
      paymentMethod: 'UPI',
      date: `${prevMonthPrefix}-18`,
      description: 'Utilities & mobile postpaid',
    },
    {
      id: 'tx-pm-exp-5',
      type: 'expense',
      amount: 4200,
      category: 'Travel',
      paymentMethod: 'Credit Card',
      date: `${prevMonthPrefix}-22`,
      description: 'Weekend getaway train & stay',
    },
    // 2 & 3 months ago for 6-month trend chart
    {
      id: 'tx-2m-inc',
      type: 'income',
      amount: 62000,
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: `${twoMonthPrefix}-01`,
      description: 'Monthly salary credit',
    },
    {
      id: 'tx-2m-exp',
      type: 'expense',
      amount: 21400,
      category: 'Bills',
      paymentMethod: 'Bank Transfer',
      date: `${twoMonthPrefix}-15`,
      description: 'Living expenses & rent share',
    },
    {
      id: 'tx-3m-inc',
      type: 'income',
      amount: 60000,
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      date: `${threeMonthPrefix}-01`,
      description: 'Monthly salary credit',
    },
    {
      id: 'tx-3m-exp',
      type: 'expense',
      amount: 19800,
      category: 'Groceries',
      paymentMethod: 'UPI',
      date: `${threeMonthPrefix}-16`,
      description: 'Monthly household expenses',
    },
  ];

  // Deduplicate IDs and ensure dates stay valid
  const nowIso = refDate.toISOString();
  return items.map((item) => ({
    ...item,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));
}

export function createSeedSavingsGoals(refDate: Date = new Date()): SavingsGoal[] {
  const futureDate = (monthsAhead: number) => {
    const d = new Date(refDate.getFullYear(), refDate.getMonth() + monthsAhead, 15);
    return toISODate(d);
  };
  const nowIso = refDate.toISOString();

  return [
    {
      id: 'goal-laptop',
      title: 'New Laptop',
      targetAmount: 70000,
      savedAmount: 42500,
      targetDate: futureDate(4),
      icon: 'Laptop',
      color: '#3987E8',
      contributions: [
        {
          id: 'contrib-1',
          amount: 25000,
          date: addDays(toISODate(refDate), -35),
          note: 'Initial savings transfer',
        },
        {
          id: 'contrib-2',
          amount: 17500,
          date: addDays(toISODate(refDate), -10),
          note: 'Freelance bonus allocation',
        },
      ],
      createdAt: nowIso,
    },
    {
      id: 'goal-emergency',
      title: 'Emergency Fund',
      targetAmount: 50000,
      savedAmount: 36000,
      targetDate: futureDate(6),
      icon: 'ShieldCheck',
      color: '#55B98A',
      contributions: [
        {
          id: 'contrib-3',
          amount: 36000,
          date: addDays(toISODate(refDate), -20),
          note: 'Safety reserve deposit',
        },
      ],
      createdAt: nowIso,
    },
    {
      id: 'goal-vacation',
      title: 'Vacation',
      targetAmount: 25000,
      savedAmount: 14500,
      targetDate: futureDate(3),
      icon: 'Plane',
      color: '#75BDF2',
      contributions: [
        {
          id: 'contrib-4',
          amount: 14500,
          date: addDays(toISODate(refDate), -14),
          note: 'Trip fund starter',
        },
      ],
      createdAt: nowIso,
    },
  ];
}

export const DEFAULT_BUDGET_CONFIG: BudgetConfig = {
  monthlyLimit: 25000,
  categoryBudgets: [
    { category: 'Food & Dining', limit: 5000 },
    { category: 'Groceries', limit: 4500 },
    { category: 'Shopping', limit: 4000 },
    { category: 'Transportation', limit: 2500 },
    { category: 'Bills', limit: 3500 },
    { category: 'Entertainment', limit: 2000 },
  ],
};

export const DEFAULT_REMINDERS: RecurringReminder[] = [
  {
    id: 'rem-wifi',
    title: 'Fiber Broadband Bill',
    amount: 999,
    category: 'Bills',
    paymentMethod: 'UPI',
    dayOfMonth: 15,
    enabled: true,
  },
  {
    id: 'rem-cloud',
    title: 'Cloud & Music Bundle',
    amount: 649,
    category: 'Subscriptions',
    paymentMethod: 'Credit Card',
    dayOfMonth: 5,
    enabled: true,
  },
  {
    id: 'rem-gym',
    title: 'Fitness Membership',
    amount: 1500,
    category: 'Health',
    paymentMethod: 'Debit Card',
    dayOfMonth: 20,
    enabled: true,
  },
];

export const DEFAULT_USER_SETTINGS: UserSettings = {
  userName: 'Alex',
  tagline: 'Spend smarter. Live better.',
  currency: 'INR',
  monthlySavingsGoal: 30000,
  notificationsEnabled: true,
};
