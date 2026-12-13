import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, Plus } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { CategoryIcon } from '@/components/common/CategoryIcon';
import {
  OceanBreezeColors,
  OceanBreezeGradients,
  OceanBreezeRadii,
  OceanBreezeShadows,
} from '@/constants/theme';
import { CurrencyCode, SavingsGoal } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import { formatShortDate } from '@/utils/date';

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  currency: CurrencyCode;
  onPress: () => void;
  onQuickAdd: () => void;
}

export function SavingsGoalCard({
  goal,
  currency,
  onPress,
  onQuickAdd,
}: SavingsGoalCardProps) {
  const pct =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
      : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);

  const widthAnim = useSharedValue(0);

  useEffect(() => {
    widthAnim.value = withTiming(pct, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
  }, [pct, widthAnim]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${widthAnim.value}%`,
  }));

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrapper, pressed && { opacity: 0.94 }]}>
      <LinearGradient
        colors={OceanBreezeGradients.savingsCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.leftTitle}>
            <CategoryIcon
              iconName={goal.icon}
              colorOverride={goal.color}
              bgOverride={OceanBreezeColors.white}
              containerSize={44}
              size={20}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1}>
                {goal.title}
              </Text>
              <View style={styles.dateRow}>
                <Calendar size={12} color={OceanBreezeColors.secondaryText} />
                <Text style={styles.dateText}>
                  Target {formatShortDate(goal.targetDate)}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onQuickAdd();
            }}
            style={styles.addBtn}>
            <Plus size={14} color={OceanBreezeColors.white} strokeWidth={2.5} />
            <Text style={styles.addText}>Add</Text>
          </Pressable>
        </View>

        <View style={styles.amountsRow}>
          <Text style={styles.savedAmount}>
            {formatCurrency(goal.savedAmount, currency)}
          </Text>
          <Text style={styles.targetAmount}>
            of {formatCurrency(goal.targetAmount, currency)}
          </Text>
        </View>

        <View style={styles.track}>
          <Animated.View
            style={[styles.fill, { backgroundColor: goal.color }, barStyle]}
          />
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.remainingText}>
            {remaining === 0
              ? 'Goal achieved!'
              : `${formatCurrency(remaining, currency)} remaining`}
          </Text>
          <Text style={[styles.pctText, { color: goal.color }]}>{pct}%</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: OceanBreezeRadii.card,
    ...OceanBreezeShadows.card,
  },
  card: {
    borderRadius: OceanBreezeRadii.card,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dateText: {
    fontSize: 12,
    color: OceanBreezeColors.secondaryText,
    fontWeight: '500',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: OceanBreezeColors.primaryBlue,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: OceanBreezeRadii.pill,
  },
  addText: {
    color: OceanBreezeColors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  amountsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  savedAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  targetAmount: {
    fontSize: 13,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  track: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  remainingText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  pctText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
