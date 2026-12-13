import { router } from 'expo-router';
import { ArrowLeft, Edit3, Plus, Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { BudgetProgressCard } from '@/components/cards/BudgetProgressCard';
import { GradientButton } from '@/components/common/GradientButton';
import { OceanCard } from '@/components/common/OceanCard';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { EXPENSE_CATEGORIES } from '@/constants/categories';
import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeShadows,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import { calculateBudgetStatus } from '@/services/financeCalculator';
import { ExpenseCategory } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';

export default function BudgetManagementScreen() {
  const {
    transactions,
    budget,
    settings,
    updateMonthlyBudget,
    upsertCategoryBudget,
    removeCategoryBudget,
  } = useSpendWise();

  const [overallModal, setOverallModal] = useState(false);
  const [overallInput, setOverallInput] = useState(String(budget.monthlyLimit));

  const [catModal, setCatModal] = useState(false);
  const [selectedCat, setSelectedCat] = useState<ExpenseCategory>('Food & Dining');
  const [catLimitInput, setCatLimitInput] = useState('');

  const currency = settings.currency;
  const budgetStatus = useMemo(
    () => calculateBudgetStatus(transactions, budget),
    [transactions, budget]
  );

  const openCategoryModal = (cat: ExpenseCategory, existingLimit?: number) => {
    setSelectedCat(cat);
    setCatLimitInput(existingLimit ? String(existingLimit) : '');
    setCatModal(true);
  };

  const handleSaveOverall = async () => {
    const val = Number(overallInput);
    if (!Number.isFinite(val) || val <= 0) return;
    await updateMonthlyBudget(val);
    setOverallModal(false);
  };

  const handleSaveCategory = async () => {
    const val = Number(catLimitInput);
    if (!Number.isFinite(val) || val <= 0) return;
    await upsertCategoryBudget(selectedCat, val);
    setCatModal(false);
  };

  return (
    <ScreenWrapper edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={OceanBreezeColors.primaryText} />
        </Pressable>
        <Text style={styles.headerTitle}>Budget Management</Text>
        <Pressable
          onPress={() => openCategoryModal('Food & Dining')}
          style={styles.addBtn}>
          <Plus size={18} color={OceanBreezeColors.white} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Overall Budget Card */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overall Monthly Budget</Text>
          <Pressable
            onPress={() => {
              setOverallInput(String(budget.monthlyLimit));
              setOverallModal(true);
            }}
            style={styles.editPill}>
            <Edit3 size={13} color={OceanBreezeColors.primaryBlue} />
            <Text style={styles.editPillText}>Edit Limit</Text>
          </Pressable>
        </View>

        <BudgetProgressCard
          title="Monthly Budget"
          limit={budgetStatus.monthlyLimit}
          spent={budgetStatus.totalSpent}
          remaining={budgetStatus.remaining}
          usedPercent={budgetStatus.usedPercent}
          status={budgetStatus.overallStatus}
          currency={currency}
        />

        {/* Category Budgets */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Category Budgets</Text>
          <Pressable
            onPress={() => openCategoryModal('Food & Dining')}
            style={styles.editPill}>
            <Plus size={13} color={OceanBreezeColors.primaryBlue} />
            <Text style={styles.editPillText}>Add Category</Text>
          </Pressable>
        </View>

        {budgetStatus.categoryProgress.length === 0 ? (
          <OceanCard>
            <Text style={styles.emptyText}>
              No category budgets set yet. Tap "Add Category" to configure limits
              like Food & Dining or Shopping.
            </Text>
          </OceanCard>
        ) : (
          budgetStatus.categoryProgress.map((item) => (
            <View key={item.category} style={styles.catBlock}>
              <BudgetProgressCard
                title={item.category}
                limit={item.limit}
                spent={item.spent}
                remaining={item.remaining}
                usedPercent={item.percent}
                status={item.status}
                currency={currency}
                onPress={() => openCategoryModal(item.category, item.limit)}
              />
              <View style={styles.catActionsRow}>
                <Text style={styles.hintText}>
                  Tap card to edit ({formatCurrency(item.limit, currency)})
                </Text>
                <Pressable
                  onPress={() => void removeCategoryBudget(item.category)}
                  style={styles.removeBtn}>
                  <Trash2 size={13} color={OceanBreezeColors.expenseCoral} />
                  <Text style={styles.removeText}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Edit Overall Budget Modal */}
      <Modal
        visible={overallModal}
        transparent
        animationType="fade"
        onRequestClose={() => setOverallModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Overall Monthly Limit</Text>
            <Text style={styles.modalSub}>
              Receive visual warnings once spending crosses 80% of this cap.
            </Text>
            <TextInput
              value={overallInput}
              onChangeText={setOverallInput}
              keyboardType="numeric"
              placeholder="25000"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setOverallModal(false)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <GradientButton
                label="Save Limit"
                onPress={() => void handleSaveOverall()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add/Edit Category Budget Modal */}
      <Modal
        visible={catModal}
        transparent
        animationType="fade"
        onRequestClose={() => setCatModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Category Budget</Text>
            <Text style={styles.fieldLabel}>Select Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catChips}>
              {EXPENSE_CATEGORIES.map((cat) => {
                const active = selectedCat === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setSelectedCat(cat)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.fieldLabel}>Monthly Limit</Text>
            <TextInput
              value={catLimitInput}
              onChangeText={setCatLimitInput}
              keyboardType="numeric"
              placeholder="5000"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setCatModal(false)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <GradientButton
                label="Save Budget"
                onPress={() => void handleSaveCategory()}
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
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: OceanBreezeColors.primaryBlue,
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
    paddingBottom: 32,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: OceanBreezeRadii.pill,
  },
  editPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  catBlock: {
    gap: 6,
  },
  catActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  hintText: {
    fontSize: 11.5,
    color: OceanBreezeColors.secondaryText,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '700',
    color: OceanBreezeColors.expenseCoral,
  },
  emptyText: {
    fontSize: 13.5,
    color: OceanBreezeColors.secondaryText,
    lineHeight: 19,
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
  },
  modalSub: {
    fontSize: 13,
    color: OceanBreezeColors.secondaryText,
    marginTop: 4,
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
    marginBottom: 6,
    marginTop: 10,
  },
  catChips: {
    gap: 6,
    paddingBottom: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: OceanBreezeRadii.pill,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  chipActive: {
    backgroundColor: OceanBreezeColors.primaryBlue,
    borderColor: OceanBreezeColors.primaryBlue,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  chipTextActive: {
    color: OceanBreezeColors.white,
  },
  input: {
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    borderRadius: OceanBreezeRadii.input,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: OceanBreezeColors.primaryText,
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
