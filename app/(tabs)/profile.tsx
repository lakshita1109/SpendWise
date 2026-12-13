import { router } from 'expo-router';
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Download,
  Flame,
  Plus,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { GradientButton } from '@/components/common/GradientButton';
import { OceanCard } from '@/components/common/OceanCard';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { CURRENCIES, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/constants/categories';
import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeShadows,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import { exportTransactionsToCsv } from '@/services/csvExport';
import {
  calculatePeriodSummary,
  calculateSpendingStreaks,
} from '@/services/financeCalculator';
import { ExpenseCategory, PaymentMethod } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import { getPeriodRange, toISODate } from '@/utils/date';

export default function ProfileScreen() {
  const {
    transactions,
    budget,
    reminders,
    settings,
    updateSettings,
    addReminder,
    toggleReminder,
    markReminderPaid,
    deleteReminder,
    restoreDemoData,
    wipeTransactions,
  } = useSpendWise();

  const [profileModal, setProfileModal] = useState(false);
  const [nameInput, setNameInput] = useState(settings.userName);
  const [taglineInput, setTaglineInput] = useState(settings.tagline);

  const [reminderModal, setReminderModal] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remAmount, setRemAmount] = useState('');
  const [remDay, setRemDay] = useState('15');
  const [remCategory, setRemCategory] = useState<ExpenseCategory>('Bills');
  const [remMethod, setRemMethod] = useState<PaymentMethod>('UPI');
  const [exporting, setExporting] = useState(false);

  const currency = settings.currency;
  const now = useMemo(() => new Date(), []);
  const currentMonthKey = toISODate(now).slice(0, 7);
  const monthRange = useMemo(
    () => getPeriodRange('this_month', undefined, now),
    [now]
  );
  const monthSummary = useMemo(
    () => calculatePeriodSummary(transactions, monthRange),
    [transactions, monthRange]
  );
  const streaks = useMemo(
    () => calculateSpendingStreaks(transactions, budget.monthlyLimit, now),
    [transactions, budget.monthlyLimit, now]
  );

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const result = await exportTransactionsToCsv(transactions, currency);
      Alert.alert(result.success ? 'CSV Export' : 'Export Error', result.message);
    } catch (err) {
      Alert.alert(
        'Export Failed',
        err instanceof Error ? err.message : 'Unable to export CSV right now.'
      );
    } finally {
      setExporting(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!nameInput.trim()) return;
    await updateSettings({
      userName: nameInput.trim(),
      tagline: taglineInput.trim() || 'Spend smarter. Live better.',
    });
    setProfileModal(false);
  };

  const handleCreateReminder = async () => {
    const amountNum = Number(remAmount);
    const dayNum = Math.min(28, Math.max(1, Number(remDay) || 1));
    if (!remTitle.trim() || !Number.isFinite(amountNum) || amountNum <= 0) return;

    await addReminder({
      title: remTitle.trim(),
      amount: amountNum,
      category: remCategory,
      paymentMethod: remMethod,
      dayOfMonth: dayNum,
      enabled: true,
    });
    setReminderModal(false);
    setRemTitle('');
    setRemAmount('');
  };

  const confirmResetDemo = () => {
    Alert.alert(
      'Restore Demo Dataset',
      'This will restore sample transactions, budgets, and savings goals.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Restore', onPress: () => void restoreDemoData() },
      ]
    );
  };

  const confirmWipe = () => {
    Alert.alert(
      'Clear All Transactions',
      'Are you sure you want to delete all recorded transactions?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => void wipeTransactions(),
        },
      ]
    );
  };

  return (
    <ScreenWrapper>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <Text style={styles.screenTitle}>Profile & Settings</Text>

        {/* User Profile Card */}
        <Pressable
          onPress={() => {
            setNameInput(settings.userName);
            setTaglineInput(settings.tagline);
            setProfileModal(true);
          }}>
          <OceanCard style={styles.profileCard}>
            <View style={styles.avatar}>
              <UserIcon size={24} color={OceanBreezeColors.primaryBlue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>{settings.userName}</Text>
              <Text style={styles.profileTag}>{settings.tagline}</Text>
            </View>
            <Text style={styles.editLink}>Edit</Text>
          </OceanCard>
        </Pressable>

        {/* Monthly Financial Summary */}
        <OceanCard style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Monthly Financial Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Income</Text>
              <Text
                style={[
                  styles.summaryVal,
                  { color: OceanBreezeColors.incomeGreen },
                ]}>
                {formatCurrency(monthSummary.totalIncome, currency)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Expenses</Text>
              <Text
                style={[
                  styles.summaryVal,
                  { color: OceanBreezeColors.expenseCoral },
                ]}>
                {formatCurrency(monthSummary.totalExpenses, currency)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Net Saved</Text>
              <Text
                style={[
                  styles.summaryVal,
                  { color: OceanBreezeColors.primaryBlue },
                ]}>
                {formatCurrency(monthSummary.totalSavings, currency)}
              </Text>
            </View>
          </View>
        </OceanCard>

        {/* Spending Streaks & No-Spend Day Tracker */}
        <OceanCard style={styles.sectionCard}>
          <View style={styles.rowHeader}>
            <Text style={styles.cardTitle}>Habits & No-Spend Tracker</Text>
            <Sparkles size={16} color={OceanBreezeColors.primaryBlue} />
          </View>
          <View style={styles.streaksRow}>
            <View style={styles.streakPill}>
              <CalendarCheck size={18} color={OceanBreezeColors.incomeGreen} />
              <Text style={styles.streakNum}>{streaks.noSpendDaysThisMonth}</Text>
              <Text style={styles.streakLabel}>No-Spend Days</Text>
            </View>
            <View style={styles.streakPill}>
              <Flame size={18} color={OceanBreezeColors.primaryBlue} />
              <Text style={styles.streakNum}>{streaks.loggingStreakDays}d</Text>
              <Text style={styles.streakLabel}>Log Streak</Text>
            </View>
            <View style={styles.streakPill}>
              <CheckCircle2 size={18} color={OceanBreezeColors.deepBlue} />
              <Text style={styles.streakNum}>{streaks.underDailyBudgetStreak}d</Text>
              <Text style={styles.streakLabel}>Under Cap</Text>
            </View>
          </View>
        </OceanCard>

        {/* Quick Navigation to Budgets */}
        <Pressable onPress={() => router.push('/budget')}>
          <OceanCard style={styles.navCard}>
            <View style={styles.navLeft}>
              <View style={styles.navIcon}>
                <SlidersHorizontal size={18} color={OceanBreezeColors.primaryBlue} />
              </View>
              <View>
                <Text style={styles.navTitle}>Budget Management</Text>
                <Text style={styles.navSub}>
                  Monthly cap {formatCurrency(budget.monthlyLimit, currency)} •{' '}
                  {budget.categoryBudgets.length} category limits
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={OceanBreezeColors.secondaryText} />
          </OceanCard>
        </Pressable>

        {/* Currency Selection */}
        <OceanCard style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Default Currency</Text>
          <View style={styles.currencyRow}>
            {CURRENCIES.map((cur) => {
              const active = settings.currency === cur.code;
              return (
                <Pressable
                  key={cur.code}
                  onPress={() => void updateSettings({ currency: cur.code })}
                  style={[styles.currencyChip, active && styles.currencyChipActive]}>
                  <Text
                    style={[
                      styles.currencySymbol,
                      active && styles.currencyTextActive,
                    ]}>
                    {cur.symbol}
                  </Text>
                  <Text
                    style={[
                      styles.currencyCode,
                      active && styles.currencyTextActive,
                    ]}>
                    {cur.code}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </OceanCard>

        {/* Recurring Expense Reminders */}
        <OceanCard style={styles.sectionCard}>
          <View style={styles.rowHeader}>
            <View style={styles.rowTitleWrap}>
              <Bell size={16} color={OceanBreezeColors.primaryBlue} />
              <Text style={styles.cardTitle}>Recurring Reminders</Text>
            </View>
            <Pressable
              onPress={() => setReminderModal(true)}
              style={styles.addRemBtn}>
              <Plus size={14} color={OceanBreezeColors.primaryBlue} />
              <Text style={styles.addRemText}>Add</Text>
            </Pressable>
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>In-app reminder alerts</Text>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(val) =>
                void updateSettings({ notificationsEnabled: val })
              }
              trackColor={{
                false: OceanBreezeColors.border,
                true: OceanBreezeColors.skyBlue,
              }}
              thumbColor={OceanBreezeColors.primaryBlue}
            />
          </View>

          {reminders.map((rem) => {
            const paidThisMonth = rem.lastPaidMonth === currentMonthKey;
            return (
              <View key={rem.id} style={styles.reminderItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.remTitle}>{rem.title}</Text>
                  <Text style={styles.remSub}>
                    {formatCurrency(rem.amount, currency)} • Day {rem.dayOfMonth} •{' '}
                    {rem.category}
                  </Text>
                </View>

                {paidThisMonth ? (
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidText}>Paid</Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => void markReminderPaid(rem.id)}
                    style={styles.payBtn}>
                    <Text style={styles.payBtnText}>Log Paid</Text>
                  </Pressable>
                )}

                <Switch
                  value={rem.enabled}
                  onValueChange={() => void toggleReminder(rem.id)}
                  trackColor={{
                    false: OceanBreezeColors.border,
                    true: OceanBreezeColors.skyBlue,
                  }}
                  thumbColor={OceanBreezeColors.primaryBlue}
                />

                <Pressable onPress={() => void deleteReminder(rem.id)}>
                  <Trash2 size={16} color={OceanBreezeColors.expenseCoral} />
                </Pressable>
              </View>
            );
          })}
        </OceanCard>

        {/* Export CSV */}
        <GradientButton
          label={exporting ? 'Preparing CSV...' : 'Export Transactions as CSV'}
          icon={<Download size={17} color={OceanBreezeColors.white} />}
          onPress={() => void handleExportCsv()}
          disabled={exporting}
        />

        {/* Data Management */}
        <OceanCard style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Local Data</Text>
          <View style={styles.dataActions}>
            <Pressable onPress={confirmResetDemo} style={styles.secondaryBtn}>
              <RefreshCw size={15} color={OceanBreezeColors.primaryBlue} />
              <Text style={styles.secondaryBtnText}>Restore Demo Data</Text>
            </Pressable>
            <Pressable onPress={confirmWipe} style={styles.dangerBtn}>
              <ShieldAlert size={15} color={OceanBreezeColors.expenseCoral} />
              <Text style={styles.dangerBtnText}>Clear Transactions</Text>
            </Pressable>
          </View>
        </OceanCard>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={profileModal}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <Text style={styles.fieldLabel}>Display Name</Text>
            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>Tagline</Text>
            <TextInput
              value={taglineInput}
              onChangeText={setTaglineInput}
              style={styles.input}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setProfileModal(false)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <GradientButton
                label="Save"
                onPress={() => void handleSaveProfile()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Reminder Modal */}
      <Modal
        visible={reminderModal}
        transparent
        animationType="fade"
        onRequestClose={() => setReminderModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Recurring Reminder</Text>
            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              value={remTitle}
              onChangeText={setRemTitle}
              placeholder="Rent / Electricity / Gym"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />
            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Amount</Text>
                <TextInput
                  value={remAmount}
                  onChangeText={setRemAmount}
                  keyboardType="numeric"
                  placeholder="1500"
                  placeholderTextColor={OceanBreezeColors.secondaryText}
                  style={styles.input}
                />
              </View>
              <View style={{ width: 90 }}>
                <Text style={styles.fieldLabel}>Day (1-28)</Text>
                <TextInput
                  value={remDay}
                  onChangeText={setRemDay}
                  keyboardType="numeric"
                  placeholder="15"
                  placeholderTextColor={OceanBreezeColors.secondaryText}
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6 }}>
              {EXPENSE_CATEGORIES.slice(0, 6).map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setRemCategory(cat)}
                  style={[
                    styles.miniChip,
                    remCategory === cat && styles.miniChipActive,
                  ]}>
                  <Text
                    style={[
                      styles.miniChipText,
                      remCategory === cat && styles.miniChipTextActive,
                    ]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.fieldLabel}>Payment Method</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6 }}>
              {PAYMENT_METHODS.map((pm) => (
                <Pressable
                  key={pm}
                  onPress={() => setRemMethod(pm)}
                  style={[
                    styles.miniChip,
                    remMethod === pm && styles.miniChipActive,
                  ]}>
                  <Text
                    style={[
                      styles.miniChipText,
                      remMethod === pm && styles.miniChipTextActive,
                    ]}>
                    {pm}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setReminderModal(false)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <GradientButton
                label="Add Reminder"
                onPress={() => void handleCreateReminder()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingTop: 10,
    paddingBottom: OceanBreezeSpacing.bottomTabClearance,
    gap: 14,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 20,
    backgroundColor: OceanBreezeColors.secondaryCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  profileTag: {
    fontSize: 12.5,
    color: OceanBreezeColors.secondaryText,
    marginTop: 2,
  },
  editLink: {
    fontSize: 13,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  sectionCard: {
    gap: 12,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderRadius: 14,
    padding: 10,
    gap: 4,
  },
  summaryLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  summaryVal: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  streaksRow: {
    flexDirection: 'row',
    gap: 8,
  },
  streakPill: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingVertical: 12,
    gap: 4,
  },
  streakNum: {
    fontSize: 18,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  streakLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  navCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: OceanBreezeColors.secondaryCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  navSub: {
    fontSize: 12,
    color: OceanBreezeColors.secondaryText,
    marginTop: 2,
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  currencyChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  currencyChipActive: {
    backgroundColor: OceanBreezeColors.primaryBlue,
    borderColor: OceanBreezeColors.primaryBlue,
  },
  currencySymbol: {
    fontSize: 15,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  currencyCode: {
    fontSize: 13,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  currencyTextActive: {
    color: OceanBreezeColors.white,
  },
  addRemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: OceanBreezeColors.secondaryCard,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: OceanBreezeRadii.pill,
  },
  addRemText: {
    fontSize: 12,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleLabel: {
    fontSize: 13.5,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: OceanBreezeColors.border,
  },
  remTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  remSub: {
    fontSize: 11.5,
    color: OceanBreezeColors.secondaryText,
    marginTop: 2,
  },
  payBtn: {
    backgroundColor: OceanBreezeColors.secondaryCard,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  payBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  paidBadge: {
    backgroundColor: OceanBreezeColors.incomeGreenSoft,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  paidText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: OceanBreezeColors.incomeGreen,
  },
  dataActions: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: OceanBreezeColors.secondaryCard,
    paddingVertical: 12,
    borderRadius: 14,
  },
  secondaryBtnText: {
    color: OceanBreezeColors.primaryBlue,
    fontSize: 13,
    fontWeight: '700',
  },
  dangerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: OceanBreezeColors.expenseCoralSoft,
    paddingVertical: 12,
    borderRadius: 14,
  },
  dangerBtnText: {
    color: OceanBreezeColors.expenseCoral,
    fontSize: 13,
    fontWeight: '700',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 43, 69, 0.35)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: OceanBreezeColors.primaryCard,
    borderRadius: OceanBreezeRadii.card,
    padding: 20,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    ...OceanBreezeShadows.floating,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    borderRadius: OceanBreezeRadii.input,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: OceanBreezeColors.primaryText,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  miniChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  miniChipActive: {
    backgroundColor: OceanBreezeColors.primaryBlue,
    borderColor: OceanBreezeColors.primaryBlue,
  },
  miniChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  miniChipTextActive: {
    color: OceanBreezeColors.white,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
  },
  cancelBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: OceanBreezeRadii.button,
    backgroundColor: OceanBreezeColors.secondaryCard,
  },
  cancelText: {
    color: OceanBreezeColors.primaryBlue,
    fontWeight: '700',
    fontSize: 14,
  },
});
