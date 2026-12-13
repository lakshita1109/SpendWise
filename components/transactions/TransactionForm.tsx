import { ArrowLeft, Calendar, Check, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CategoryIcon } from '@/components/common/CategoryIcon';
import { GradientButton } from '@/components/common/GradientButton';
import { OceanCard } from '@/components/common/OceanCard';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '@/constants/categories';
import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeSpacing,
} from '@/constants/theme';
import {
  CurrencyCode,
  PaymentMethod,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '@/types/finance';
import { getCurrencyMeta } from '@/utils/currency';
import { addDays, toISODate } from '@/utils/date';

interface TransactionFormProps {
  mode: 'add' | 'edit';
  currency: CurrencyCode;
  initialTransaction?: Transaction;
  onSave: (payload: {
    type: TransactionType;
    amount: number;
    category: TransactionCategory;
    paymentMethod: PaymentMethod;
    date: string;
    description: string;
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
}

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2500];

export function TransactionForm({
  mode,
  currency,
  initialTransaction,
  onSave,
  onDelete,
  onCancel,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(
    initialTransaction?.type ?? 'expense'
  );
  const [amount, setAmount] = useState(
    initialTransaction ? String(initialTransaction.amount) : ''
  );
  const [category, setCategory] = useState<TransactionCategory>(
    initialTransaction?.category ?? 'Food & Dining'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialTransaction?.paymentMethod ?? 'UPI'
  );
  const [date, setDate] = useState(
    initialTransaction?.date ?? toISODate(new Date())
  );
  const [description, setDescription] = useState(
    initialTransaction?.description ?? ''
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const currencyMeta = getCurrencyMeta(currency);
  const categories =
    type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const validList: string[] =
      nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!validList.includes(category)) {
      setCategory(nextType === 'expense' ? 'Food & Dining' : 'Salary');
    }
  };

  const handleSubmit = async () => {
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      setError('Date must be in YYYY-MM-DD format.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave({
        type,
        amount: Math.round(numeric * 100) / 100,
        category,
        paymentMethod,
        date: date.trim(),
        description: description.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!onDelete) return;
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to permanently remove this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void onDelete() },
      ]
    );
  };

  const todayIso = toISODate(new Date());
  const yesterdayIso = addDays(todayIso, -1);

  return (
    <ScreenWrapper edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <View style={styles.header}>
          <Pressable onPress={onCancel} style={styles.backBtn}>
            <ArrowLeft size={20} color={OceanBreezeColors.primaryText} />
          </Pressable>
          <Text style={styles.headerTitle}>
            {mode === 'add' ? 'Add Transaction' : 'Edit Transaction'}
          </Text>
          {mode === 'edit' && onDelete ? (
            <Pressable onPress={confirmDelete} style={styles.trashBtn}>
              <Trash2 size={18} color={OceanBreezeColors.expenseCoral} />
            </Pressable>
          ) : (
            <View style={{ width: 38 }} />
          )}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Type Switch */}
          <View style={styles.typeSwitch}>
            <Pressable
              onPress={() => handleTypeSwitch('expense')}
              style={[
                styles.typeBtn,
                type === 'expense' && styles.typeBtnExpense,
              ]}>
              <Text
                style={[
                  styles.typeBtnText,
                  type === 'expense' && styles.typeBtnTextActive,
                ]}>
                Expense
              </Text>
            </Pressable>
            <Pressable
              onPress={() => handleTypeSwitch('income')}
              style={[
                styles.typeBtn,
                type === 'income' && styles.typeBtnIncome,
              ]}>
              <Text
                style={[
                  styles.typeBtnText,
                  type === 'income' && styles.typeBtnTextActive,
                ]}>
                Income
              </Text>
            </Pressable>
          </View>

          {/* Amount Input */}
          <OceanCard style={styles.amountCard}>
            <Text style={styles.fieldLabel}>Amount ({currencyMeta.code})</Text>
            <View style={styles.amountInputRow}>
              <Text style={styles.currencyPrefix}>{currencyMeta.symbol}</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={OceanBreezeColors.lightCyan}
                style={styles.amountInput}
              />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickAmounts}>
              {QUICK_AMOUNTS.map((val) => (
                <Pressable
                  key={val}
                  onPress={() => setAmount(String(val))}
                  style={styles.quickChip}>
                  <Text style={styles.quickChipText}>
                    {currencyMeta.symbol}
                    {val}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </OceanCard>

          {/* Categories */}
          <OceanCard style={styles.cardBlock}>
            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {categories.map((cat) => {
                const selected = category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.catOption,
                      selected && styles.catOptionSelected,
                    ]}>
                    <CategoryIcon
                      category={cat}
                      containerSize={32}
                      size={15}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.catOptionText,
                        selected && styles.catOptionTextSelected,
                      ]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </OceanCard>

          {/* Payment Method */}
          <OceanCard style={styles.cardBlock}>
            <Text style={styles.fieldLabel}>Payment Method</Text>
            <View style={styles.chipsWrap}>
              {PAYMENT_METHODS.map((method) => {
                const selected = paymentMethod === method;
                return (
                  <Pressable
                    key={method}
                    onPress={() => setPaymentMethod(method)}
                    style={[
                      styles.methodChip,
                      selected && styles.methodChipSelected,
                    ]}>
                    <Text
                      style={[
                        styles.methodText,
                        selected && styles.methodTextSelected,
                      ]}>
                      {method}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </OceanCard>

          {/* Date & Description */}
          <OceanCard style={styles.cardBlock}>
            <Text style={styles.fieldLabel}>Date</Text>
            <View style={styles.datePresets}>
              <Pressable
                onPress={() => setDate(todayIso)}
                style={[
                  styles.presetChip,
                  date === todayIso && styles.presetChipActive,
                ]}>
                <Text
                  style={[
                    styles.presetText,
                    date === todayIso && styles.presetTextActive,
                  ]}>
                  Today
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setDate(yesterdayIso)}
                style={[
                  styles.presetChip,
                  date === yesterdayIso && styles.presetChipActive,
                ]}>
                <Text
                  style={[
                    styles.presetText,
                    date === yesterdayIso && styles.presetTextActive,
                  ]}>
                  Yesterday
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setDate(addDays(date, -1))}
                style={styles.presetChip}>
                <Text style={styles.presetText}>-1 Day</Text>
              </Pressable>
            </View>

            <View style={styles.inputWrap}>
              <Calendar size={16} color={OceanBreezeColors.primaryBlue} />
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={OceanBreezeColors.secondaryText}
                style={styles.textInput}
              />
            </View>

            <Text style={[styles.fieldLabel, { marginTop: 8 }]}>
              Description (Optional)
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="e.g. Lunch with friends, Metro recharge"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.descInput}
            />
          </OceanCard>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <GradientButton
            label={
              saving
                ? 'Saving...'
                : mode === 'add'
                  ? 'Save Transaction'
                  : 'Update Transaction'
            }
            icon={<Check size={18} color={OceanBreezeColors.white} />}
            onPress={() => void handleSubmit()}
            disabled={saving}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingVertical: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: OceanBreezeColors.expenseCoralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  scrollContent: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingBottom: 30,
    gap: 14,
  },
  typeSwitch: {
    flexDirection: 'row',
    backgroundColor: OceanBreezeColors.secondaryCard,
    padding: 4,
    borderRadius: OceanBreezeRadii.pill,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: OceanBreezeRadii.pill,
    alignItems: 'center',
  },
  typeBtnExpense: {
    backgroundColor: OceanBreezeColors.expenseCoral,
  },
  typeBtnIncome: {
    backgroundColor: OceanBreezeColors.incomeGreen,
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.secondaryText,
  },
  typeBtnTextActive: {
    color: OceanBreezeColors.white,
  },
  amountCard: {
    gap: 10,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: OceanBreezeColors.secondaryText,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  currencyPrefix: {
    fontSize: 32,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  amountInput: {
    flex: 1,
    fontSize: 34,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
    paddingVertical: 4,
  },
  quickAmounts: {
    gap: 8,
  },
  quickChip: {
    backgroundColor: OceanBreezeColors.secondaryCard,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: OceanBreezeRadii.pill,
  },
  quickChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  cardBlock: {
    gap: 10,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  catOptionSelected: {
    backgroundColor: OceanBreezeColors.secondaryCard,
    borderColor: OceanBreezeColors.primaryBlue,
  },
  catOptionText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: OceanBreezeColors.primaryText,
  },
  catOptionTextSelected: {
    color: OceanBreezeColors.deepBlue,
    fontWeight: '700',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  methodChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: OceanBreezeRadii.pill,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  methodChipSelected: {
    backgroundColor: OceanBreezeColors.primaryBlue,
    borderColor: OceanBreezeColors.primaryBlue,
  },
  methodText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  methodTextSelected: {
    color: OceanBreezeColors.white,
  },
  datePresets: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: OceanBreezeRadii.pill,
    backgroundColor: OceanBreezeColors.secondaryCard,
  },
  presetChipActive: {
    backgroundColor: OceanBreezeColors.primaryBlue,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  presetTextActive: {
    color: OceanBreezeColors.white,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderRadius: OceanBreezeRadii.input,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: OceanBreezeColors.primaryText,
    padding: 0,
  },
  descInput: {
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderRadius: OceanBreezeRadii.input,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: OceanBreezeColors.primaryText,
  },
  errorText: {
    color: OceanBreezeColors.expenseCoral,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
