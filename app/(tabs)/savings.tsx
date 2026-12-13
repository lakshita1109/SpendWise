import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Edit3, Info, Plus, Target } from 'lucide-react-native';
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

import { SavingsGoalCard } from '@/components/cards/SavingsGoalCard';
import { ProgressRing } from '@/components/charts/ProgressRing';
import { GradientButton } from '@/components/common/GradientButton';
import { OceanCard } from '@/components/common/OceanCard';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import {
  OceanBreezeColors,
  OceanBreezeGradients,
  OceanBreezeRadii,
  OceanBreezeShadows,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import {
  calculateAllTimeSavingsBalance,
  calculatePeriodSummary,
} from '@/services/financeCalculator';
import { SavingsGoal } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import { getPeriodRange } from '@/utils/date';

export default function SavingsScreen() {
  const {
    transactions,
    savingsGoals,
    settings,
    recordGoalContribution,
    updateSettings,
  } = useSpendWise();

  const [contribGoal, setContribGoal] = useState<SavingsGoal | null>(null);
  const [contribAmount, setContribAmount] = useState('');
  const [contribNote, setContribNote] = useState('');
  const [monthlyGoalModal, setMonthlyGoalModal] = useState(false);
  const [monthlyGoalInput, setMonthlyGoalInput] = useState(
    String(settings.monthlySavingsGoal)
  );

  const currency = settings.currency;
  const now = useMemo(() => new Date(), []);
  const thisMonthRange = useMemo(
    () => getPeriodRange('this_month', undefined, now),
    [now]
  );

  const monthSummary = useMemo(
    () => calculatePeriodSummary(transactions, thisMonthRange),
    [transactions, thisMonthRange]
  );
  const totalNetSavings = useMemo(
    () => calculateAllTimeSavingsBalance(transactions),
    [transactions]
  );

  const totalGoalSaved = useMemo(
    () => savingsGoals.reduce((sum, g) => sum + g.savedAmount, 0),
    [savingsGoals]
  );
  const totalGoalTarget = useMemo(
    () => savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0),
    [savingsGoals]
  );

  const monthlyGoalProgress =
    settings.monthlySavingsGoal > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (monthSummary.totalSavings / settings.monthlySavingsGoal) * 100
            )
          )
        )
      : 0;

  const handleSaveContribution = async () => {
    if (!contribGoal) return;
    const numeric = Number(contribAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    await recordGoalContribution(contribGoal.id, numeric, contribNote);
    setContribGoal(null);
    setContribAmount('');
    setContribNote('');
  };

  const handleSaveMonthlyGoal = async () => {
    const numeric = Number(monthlyGoalInput);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    await updateSettings({ monthlySavingsGoal: numeric });
    setMonthlyGoalModal(false);
  };

  return (
    <ScreenWrapper>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Savings Tracker</Text>
            <Text style={styles.subtitle}>
              Track monthly savings and dedicated goal milestones
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/savings/add')}
            style={styles.newGoalBtn}>
            <Plus size={16} color={OceanBreezeColors.white} />
            <Text style={styles.newGoalText}>New Goal</Text>
          </Pressable>
        </View>

        {/* Monthly Savings Summary Card */}
        <LinearGradient
          colors={OceanBreezeGradients.savingsCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.eyebrow}>Net Savings Balance</Text>
              <Text style={styles.bigSavings}>
                {formatCurrency(totalNetSavings, currency)}
              </Text>
              <View style={styles.miniStats}>
                <View style={styles.miniStatItem}>
                  <Text style={styles.miniLabel}>This Month</Text>
                  <Text style={styles.miniValue}>
                    {formatCurrency(monthSummary.totalSavings, currency)}
                  </Text>
                </View>
                <View style={styles.miniStatItem}>
                  <Text style={styles.miniLabel}>Savings Rate</Text>
                  <Text style={styles.miniValue}>{monthSummary.savingsRate}%</Text>
                </View>
              </View>
            </View>

            <ProgressRing
              progress={monthlyGoalProgress}
              size={94}
              strokeWidth={9}
              color={OceanBreezeColors.incomeGreen}
              sublabel="Monthly"
            />
          </View>

          <View style={styles.goalBarRow}>
            <View style={styles.goalTargetLeft}>
              <Target size={15} color={OceanBreezeColors.primaryBlue} />
              <Text style={styles.goalTargetText}>
                Monthly Goal: {formatCurrency(settings.monthlySavingsGoal, currency)}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setMonthlyGoalInput(String(settings.monthlySavingsGoal));
                setMonthlyGoalModal(true);
              }}
              style={styles.editGoalPill}>
              <Edit3 size={12} color={OceanBreezeColors.primaryBlue} />
              <Text style={styles.editGoalText}>Edit</Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* Principle Note */}
        <OceanCard variant="secondary" style={styles.noteCard}>
          <Info size={16} color={OceanBreezeColors.primaryBlue} />
          <Text style={styles.noteText}>
            Savings = Income − Expenses. Recording a goal contribution allocates
            your existing savings without adding duplicate expenses.
          </Text>
        </OceanCard>

        {/* Goals Totals Overview */}
        <View style={styles.totalsRow}>
          <OceanCard style={styles.totalTile}>
            <Text style={styles.tileLabel}>Allocated to Goals</Text>
            <Text style={styles.tileValue}>
              {formatCurrency(totalGoalSaved, currency)}
            </Text>
          </OceanCard>
          <OceanCard style={styles.totalTile}>
            <Text style={styles.tileLabel}>Total Goal Targets</Text>
            <Text style={styles.tileValue}>
              {formatCurrency(totalGoalTarget, currency)}
            </Text>
          </OceanCard>
        </View>

        {/* Individual Savings Goals */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Your Savings Goals</Text>
          {savingsGoals.length === 0 ? (
            <OceanCard style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No savings goals yet</Text>
              <Text style={styles.emptySub}>
                Create a goal for an emergency fund, laptop, or upcoming trip.
              </Text>
              <GradientButton
                label="Create First Goal"
                onPress={() => router.push('/savings/add')}
                style={{ marginTop: 8, width: '100%' }}
              />
            </OceanCard>
          ) : (
            savingsGoals.map((goal) => (
              <SavingsGoalCard
                key={goal.id}
                goal={goal}
                currency={currency}
                onPress={() => router.push(`/savings/${goal.id}`)}
                onQuickAdd={() => {
                  setContribGoal(goal);
                  setContribAmount('');
                  setContribNote('');
                }}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Quick Contribution Modal */}
      <Modal
        visible={!!contribGoal}
        transparent
        animationType="fade"
        onRequestClose={() => setContribGoal(null)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Add to {contribGoal?.title}
            </Text>
            <Text style={styles.modalSub}>
              Remaining:{' '}
              {contribGoal
                ? formatCurrency(
                    Math.max(0, contribGoal.targetAmount - contribGoal.savedAmount),
                    currency
                  )
                : ''}
            </Text>

            <Text style={styles.fieldLabel}>Contribution Amount</Text>
            <TextInput
              value={contribAmount}
              onChangeText={setContribAmount}
              keyboardType="numeric"
              placeholder="2500"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Note (optional)</Text>
            <TextInput
              value={contribNote}
              onChangeText={setContribNote}
              placeholder="Monthly transfer"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setContribGoal(null)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <GradientButton
                label="Record"
                onPress={() => void handleSaveContribution()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Monthly Savings Goal Modal */}
      <Modal
        visible={monthlyGoalModal}
        transparent
        animationType="fade"
        onRequestClose={() => setMonthlyGoalModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Monthly Savings Target</Text>
            <Text style={styles.modalSub}>
              Set how much you aim to save each month.
            </Text>
            <TextInput
              value={monthlyGoalInput}
              onChangeText={setMonthlyGoalInput}
              keyboardType="numeric"
              placeholder="30000"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setMonthlyGoalModal(false)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <GradientButton
                label="Save Goal"
                onPress={() => void handleSaveMonthlyGoal()}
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
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  subtitle: {
    fontSize: 12.5,
    color: OceanBreezeColors.secondaryText,
    marginTop: 2,
  },
  newGoalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: OceanBreezeColors.primaryBlue,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: OceanBreezeRadii.pill,
  },
  newGoalText: {
    color: OceanBreezeColors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  summaryCard: {
    borderRadius: OceanBreezeRadii.card,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    padding: 18,
    gap: 14,
    ...OceanBreezeShadows.card,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  bigSavings: {
    fontSize: 26,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  miniStats: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 4,
  },
  miniStatItem: {
    gap: 2,
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  miniValue: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.incomeGreen,
  },
  goalBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: OceanBreezeColors.border,
    paddingTop: 12,
  },
  goalTargetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goalTargetText: {
    fontSize: 13,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  editGoalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: OceanBreezeColors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: OceanBreezeRadii.pill,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  editGoalText: {
    fontSize: 12,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: OceanBreezeColors.deepBlue,
    lineHeight: 17,
  },
  totalsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  totalTile: {
    flex: 1,
    gap: 4,
    paddingVertical: 13,
  },
  tileLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  tileValue: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  goalsSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  emptyCard: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  emptySub: {
    fontSize: 13,
    color: OceanBreezeColors.secondaryText,
    textAlign: 'center',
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
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
    marginBottom: 6,
    marginTop: 8,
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
