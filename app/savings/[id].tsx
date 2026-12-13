import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Calendar, Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ProgressRing } from '@/components/charts/ProgressRing';
import { GradientButton } from '@/components/common/GradientButton';
import { OceanCard } from '@/components/common/OceanCard';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate, formatShortDate } from '@/utils/date';

export default function SavingsGoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    savingsGoals,
    settings,
    recordGoalContribution,
    deleteSavingsGoal,
  } = useSpendWise();

  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const goal = savingsGoals.find((g) => g.id === id);
  const currency = settings.currency;

  if (!goal) {
    return (
      <ScreenWrapper style={styles.missing}>
        <Text style={styles.missingText}>Savings goal not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backLink}>Go Back</Text>
        </Pressable>
      </ScreenWrapper>
    );
  }

  const pct =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
      : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);

  const handleAddContribution = async () => {
    const val = Number(amountInput);
    if (!Number.isFinite(val) || val <= 0) return;
    await recordGoalContribution(goal.id, val, noteInput);
    setAmountInput('');
    setNoteInput('');
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete Savings Goal',
      `Delete "${goal.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteSavingsGoal(goal.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <ScreenWrapper edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={OceanBreezeColors.primaryText} />
        </Pressable>
        <Text numberOfLines={1} style={styles.headerTitle}>
          {goal.title}
        </Text>
        <Pressable onPress={confirmDelete} style={styles.trashBtn}>
          <Trash2 size={18} color={OceanBreezeColors.expenseCoral} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <OceanCard style={styles.heroCard}>
          <ProgressRing
            progress={pct}
            size={120}
            strokeWidth={11}
            color={goal.color}
            sublabel="Complete"
          />
          <Text style={styles.savedAmt}>
            {formatCurrency(goal.savedAmount, currency)}
          </Text>
          <Text style={styles.targetAmt}>
            of {formatCurrency(goal.targetAmount, currency)} target
          </Text>
          <View style={styles.metaRow}>
            <Calendar size={14} color={OceanBreezeColors.secondaryText} />
            <Text style={styles.metaText}>
              Target date: {formatShortDate(goal.targetDate)} •{' '}
              {remaining === 0
                ? 'Achieved!'
                : `${formatCurrency(remaining, currency)} left`}
            </Text>
          </View>
        </OceanCard>

        <OceanCard style={styles.card}>
          <Text style={styles.sectionTitle}>Record Contribution</Text>
          <TextInput
            value={amountInput}
            onChangeText={setAmountInput}
            keyboardType="numeric"
            placeholder="Amount (e.g. 2500)"
            placeholderTextColor={OceanBreezeColors.secondaryText}
            style={styles.input}
          />
          <TextInput
            value={noteInput}
            onChangeText={setNoteInput}
            placeholder="Note (optional)"
            placeholderTextColor={OceanBreezeColors.secondaryText}
            style={styles.input}
          />
          <GradientButton
            label="Add Contribution"
            icon={<Plus size={17} color={OceanBreezeColors.white} />}
            onPress={() => void handleAddContribution()}
          />
        </OceanCard>

        <View style={styles.historyBlock}>
          <Text style={styles.sectionTitle}>Contribution History</Text>
          {goal.contributions.length === 0 ? (
            <OceanCard>
              <Text style={styles.emptyText}>No contributions recorded yet.</Text>
            </OceanCard>
          ) : (
            goal.contributions.map((c) => (
              <OceanCard key={c.id} style={styles.contribRow}>
                <View>
                  <Text style={styles.contribNote}>
                    {c.note || 'Savings contribution'}
                  </Text>
                  <Text style={styles.contribDate}>
                    {formatDisplayDate(c.date)}
                  </Text>
                </View>
                <Text style={styles.contribAmt}>
                  +{formatCurrency(c.amount, currency)}
                </Text>
              </OceanCard>
            ))
          )}
        </View>
      </ScrollView>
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
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  scrollContent: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingBottom: 32,
    gap: 14,
  },
  heroCard: {
    alignItems: 'center',
    paddingVertical: 22,
    gap: 8,
  },
  savedAmt: {
    fontSize: 26,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
    marginTop: 4,
  },
  targetAmt: {
    fontSize: 14,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    fontSize: 12.5,
    color: OceanBreezeColors.secondaryText,
    fontWeight: '600',
  },
  card: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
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
  historyBlock: {
    gap: 10,
  },
  contribRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  contribNote: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  contribDate: {
    fontSize: 12,
    color: OceanBreezeColors.secondaryText,
    marginTop: 2,
  },
  contribAmt: {
    fontSize: 15,
    fontWeight: '700',
    color: OceanBreezeColors.incomeGreen,
  },
  emptyText: {
    fontSize: 13.5,
    color: OceanBreezeColors.secondaryText,
  },
  missing: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  missingText: {
    fontSize: 17,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  backLink: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
});
