import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  BudgetConfig,
  RecurringReminder,
  SavingsGoal,
  Transaction,
  UserSettings,
} from '@/types/finance';
import {
  createSeedSavingsGoals,
  createSeedTransactions,
  DEFAULT_BUDGET_CONFIG,
  DEFAULT_REMINDERS,
  DEFAULT_USER_SETTINGS,
} from './seedData';

const STORAGE_KEYS = {
  INITIALIZED: '@spendwise/initialized_v1',
  TRANSACTIONS: '@spendwise/transactions_v1',
  BUDGET: '@spendwise/budget_v1',
  SAVINGS_GOALS: '@spendwise/savings_goals_v1',
  REMINDERS: '@spendwise/reminders_v1',
  SETTINGS: '@spendwise/settings_v1',
} as const;

export interface SpendWiseSnapshot {
  transactions: Transaction[];
  budget: BudgetConfig;
  savingsGoals: SavingsGoal[];
  reminders: RecurringReminder[];
  settings: UserSettings;
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function loadInitialData(): Promise<SpendWiseSnapshot> {
  const initialized = await AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED);

  if (!initialized) {
    const seed: SpendWiseSnapshot = {
      transactions: createSeedTransactions(),
      budget: DEFAULT_BUDGET_CONFIG,
      savingsGoals: createSeedSavingsGoals(),
      reminders: DEFAULT_REMINDERS,
      settings: DEFAULT_USER_SETTINGS,
    };
    await saveAllData(seed);
    await AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return seed;
  }

  const [transactions, budget, savingsGoals, reminders, settings] =
    await Promise.all([
      readJson<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []),
      readJson<BudgetConfig>(STORAGE_KEYS.BUDGET, DEFAULT_BUDGET_CONFIG),
      readJson<SavingsGoal[]>(STORAGE_KEYS.SAVINGS_GOALS, []),
      readJson<RecurringReminder[]>(STORAGE_KEYS.REMINDERS, DEFAULT_REMINDERS),
      readJson<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_USER_SETTINGS),
    ]);

  return { transactions, budget, savingsGoals, reminders, settings };
}

export async function saveAllData(snapshot: SpendWiseSnapshot): Promise<void> {
  await Promise.all([
    writeJson(STORAGE_KEYS.TRANSACTIONS, snapshot.transactions),
    writeJson(STORAGE_KEYS.BUDGET, snapshot.budget),
    writeJson(STORAGE_KEYS.SAVINGS_GOALS, snapshot.savingsGoals),
    writeJson(STORAGE_KEYS.REMINDERS, snapshot.reminders),
    writeJson(STORAGE_KEYS.SETTINGS, snapshot.settings),
  ]);
}

export async function saveTransactions(transactions: Transaction[]): Promise<void> {
  await writeJson(STORAGE_KEYS.TRANSACTIONS, transactions);
}

export async function saveBudget(budget: BudgetConfig): Promise<void> {
  await writeJson(STORAGE_KEYS.BUDGET, budget);
}

export async function saveSavingsGoals(goals: SavingsGoal[]): Promise<void> {
  await writeJson(STORAGE_KEYS.SAVINGS_GOALS, goals);
}

export async function saveReminders(reminders: RecurringReminder[]): Promise<void> {
  await writeJson(STORAGE_KEYS.REMINDERS, reminders);
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await writeJson(STORAGE_KEYS.SETTINGS, settings);
}

export async function resetToDemoData(): Promise<SpendWiseSnapshot> {
  const seed: SpendWiseSnapshot = {
    transactions: createSeedTransactions(),
    budget: DEFAULT_BUDGET_CONFIG,
    savingsGoals: createSeedSavingsGoals(),
    reminders: DEFAULT_REMINDERS,
    settings: DEFAULT_USER_SETTINGS,
  };
  await saveAllData(seed);
  await AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  return seed;
}

export async function clearAllTransactions(): Promise<void> {
  await saveTransactions([]);
}
