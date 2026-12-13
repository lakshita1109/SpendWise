import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  clearAllTransactions,
  loadInitialData,
  resetToDemoData,
  saveBudget,
  saveReminders,
  saveSavingsGoals,
  saveSettings,
  saveTransactions,
} from '@/database/storage';
import {
  DEFAULT_BUDGET_CONFIG,
  DEFAULT_USER_SETTINGS,
} from '@/database/seedData';
import {
  BudgetConfig,
  ExpenseCategory,
  RecurringReminder,
  SavingsGoal,
  Transaction,
  UserSettings,
} from '@/types/finance';
import { toISODate } from '@/utils/date';

interface SpendWiseContextValue {
  isLoading: boolean;
  transactions: Transaction[];
  budget: BudgetConfig;
  savingsGoals: SavingsGoal[];
  reminders: RecurringReminder[];
  settings: UserSettings;
  addTransaction: (
    input: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<Transaction>;
  updateTransaction: (
    id: string,
    updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  updateMonthlyBudget: (limit: number) => Promise<void>;
  upsertCategoryBudget: (category: ExpenseCategory, limit: number) => Promise<void>;
  removeCategoryBudget: (category: ExpenseCategory) => Promise<void>;
  addSavingsGoal: (
    input: Omit<SavingsGoal, 'id' | 'contributions' | 'createdAt'>
  ) => Promise<SavingsGoal>;
  updateSavingsGoal: (
    id: string,
    updates: Partial<Omit<SavingsGoal, 'id' | 'createdAt'>>
  ) => Promise<void>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  recordGoalContribution: (
    goalId: string,
    amount: number,
    note?: string,
    date?: string
  ) => Promise<void>;
  addReminder: (
    input: Omit<RecurringReminder, 'id'>
  ) => Promise<void>;
  toggleReminder: (id: string) => Promise<void>;
  markReminderPaid: (id: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  restoreDemoData: () => Promise<void>;
  wipeTransactions: () => Promise<void>;
}

const SpendWiseContext = createContext<SpendWiseContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function SpendWiseProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<BudgetConfig>(DEFAULT_BUDGET_CONFIG);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [reminders, setReminders] = useState<RecurringReminder[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);

  useEffect(() => {
    let mounted = true;
    loadInitialData()
      .then((snapshot) => {
        if (!mounted) return;
        setTransactions(snapshot.transactions);
        setBudget(snapshot.budget);
        setSavingsGoals(snapshot.savingsGoals);
        setReminders(snapshot.reminders);
        setSettings(snapshot.settings);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const addTransaction = useCallback(
    async (input: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Transaction = {
        ...input,
        id: makeId('tx'),
        createdAt: now,
        updatedAt: now,
      };
      setTransactions((prev) => {
        const next = [created, ...prev].sort((a, b) => b.date.localeCompare(a.date));
        void saveTransactions(next);
        return next;
      });
      return created;
    },
    []
  );

  const updateTransaction = useCallback(
    async (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      setTransactions((prev) => {
        const next = prev
          .map((t) => (t.id === id ? { ...t, ...updates, updatedAt: now } : t))
          .sort((a, b) => b.date.localeCompare(a.date));
        void saveTransactions(next);
        return next;
      });
    },
    []
  );

  const deleteTransaction = useCallback(async (id: string) => {
    setTransactions((prev) => {
      const next = prev.filter((t) => t.id !== id);
      void saveTransactions(next);
      return next;
    });
  }, []);

  const updateMonthlyBudget = useCallback(async (limit: number) => {
    setBudget((prev) => {
      const next: BudgetConfig = { ...prev, monthlyLimit: Math.max(0, limit) };
      void saveBudget(next);
      return next;
    });
  }, []);

  const upsertCategoryBudget = useCallback(
    async (category: ExpenseCategory, limit: number) => {
      setBudget((prev) => {
        const exists = prev.categoryBudgets.some((c) => c.category === category);
        const categoryBudgets = exists
          ? prev.categoryBudgets.map((c) =>
              c.category === category ? { ...c, limit: Math.max(0, limit) } : c
            )
          : [...prev.categoryBudgets, { category, limit: Math.max(0, limit) }];
        const next = { ...prev, categoryBudgets };
        void saveBudget(next);
        return next;
      });
    },
    []
  );

  const removeCategoryBudget = useCallback(async (category: ExpenseCategory) => {
    setBudget((prev) => {
      const next = {
        ...prev,
        categoryBudgets: prev.categoryBudgets.filter((c) => c.category !== category),
      };
      void saveBudget(next);
      return next;
    });
  }, []);

  const addSavingsGoal = useCallback(
    async (input: Omit<SavingsGoal, 'id' | 'contributions' | 'createdAt'>) => {
      const now = new Date().toISOString();
      const created: SavingsGoal = {
        ...input,
        id: makeId('goal'),
        contributions:
          input.savedAmount > 0
            ? [
                {
                  id: makeId('contrib'),
                  amount: input.savedAmount,
                  date: toISODate(new Date()),
                  note: 'Starting balance',
                },
              ]
            : [],
        createdAt: now,
      };
      setSavingsGoals((prev) => {
        const next = [created, ...prev];
        void saveSavingsGoals(next);
        return next;
      });
      return created;
    },
    []
  );

  const updateSavingsGoal = useCallback(
    async (id: string, updates: Partial<Omit<SavingsGoal, 'id' | 'createdAt'>>) => {
      setSavingsGoals((prev) => {
        const next = prev.map((g) => (g.id === id ? { ...g, ...updates } : g));
        void saveSavingsGoals(next);
        return next;
      });
    },
    []
  );

  const deleteSavingsGoal = useCallback(async (id: string) => {
    setSavingsGoals((prev) => {
      const next = prev.filter((g) => g.id !== id);
      void saveSavingsGoals(next);
      return next;
    });
  }, []);

  const recordGoalContribution = useCallback(
    async (goalId: string, amount: number, note?: string, date?: string) => {
      if (amount <= 0) return;
      const contribDate = date || toISODate(new Date());
      setSavingsGoals((prev) => {
        const next = prev.map((g) => {
          if (g.id !== goalId) return g;
          const contribution = {
            id: makeId('contrib'),
            amount,
            date: contribDate,
            note: note?.trim() || 'Savings contribution',
          };
          return {
            ...g,
            savedAmount: g.savedAmount + amount,
            contributions: [contribution, ...g.contributions],
          };
        });
        void saveSavingsGoals(next);
        return next;
      });
    },
    []
  );

  const addReminder = useCallback(async (input: Omit<RecurringReminder, 'id'>) => {
    const created: RecurringReminder = { ...input, id: makeId('rem') };
    setReminders((prev) => {
      const next = [...prev, created];
      void saveReminders(next);
      return next;
    });
  }, []);

  const toggleReminder = useCallback(async (id: string) => {
    setReminders((prev) => {
      const next = prev.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      );
      void saveReminders(next);
      return next;
    });
  }, []);

  const markReminderPaid = useCallback(
    async (id: string) => {
      const todayIso = toISODate(new Date());
      const monthKey = todayIso.slice(0, 7);
      const target = reminders.find((r) => r.id === id);
      if (!target) return;

      await addTransaction({
        type: 'expense',
        amount: target.amount,
        category: target.category,
        paymentMethod: target.paymentMethod,
        date: todayIso,
        description: `${target.title} (Recurring)`,
      });

      setReminders((prev) => {
        const next = prev.map((r) =>
          r.id === id ? { ...r, lastPaidMonth: monthKey } : r
        );
        void saveReminders(next);
        return next;
      });
    },
    [reminders, addTransaction]
  );

  const deleteReminder = useCallback(async (id: string) => {
    setReminders((prev) => {
      const next = prev.filter((r) => r.id !== id);
      void saveReminders(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback(async (updates: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      void saveSettings(next);
      return next;
    });
  }, []);

  const restoreDemoData = useCallback(async () => {
    const seed = await resetToDemoData();
    setTransactions(seed.transactions);
    setBudget(seed.budget);
    setSavingsGoals(seed.savingsGoals);
    setReminders(seed.reminders);
    setSettings(seed.settings);
  }, []);

  const wipeTransactions = useCallback(async () => {
    await clearAllTransactions();
    setTransactions([]);
  }, []);

  const value = useMemo<SpendWiseContextValue>(
    () => ({
      isLoading,
      transactions,
      budget,
      savingsGoals,
      reminders,
      settings,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateMonthlyBudget,
      upsertCategoryBudget,
      removeCategoryBudget,
      addSavingsGoal,
      updateSavingsGoal,
      deleteSavingsGoal,
      recordGoalContribution,
      addReminder,
      toggleReminder,
      markReminderPaid,
      deleteReminder,
      updateSettings,
      restoreDemoData,
      wipeTransactions,
    }),
    [
      isLoading,
      transactions,
      budget,
      savingsGoals,
      reminders,
      settings,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateMonthlyBudget,
      upsertCategoryBudget,
      removeCategoryBudget,
      addSavingsGoal,
      updateSavingsGoal,
      deleteSavingsGoal,
      recordGoalContribution,
      addReminder,
      toggleReminder,
      markReminderPaid,
      deleteReminder,
      updateSettings,
      restoreDemoData,
      wipeTransactions,
    ]
  );

  return (
    <SpendWiseContext.Provider value={value}>
      {children}
    </SpendWiseContext.Provider>
  );
}

export function useSpendWise(): SpendWiseContextValue {
  const ctx = useContext(SpendWiseContext);
  if (!ctx) {
    throw new Error('useSpendWise must be used within SpendWiseProvider');
  }
  return ctx;
}
