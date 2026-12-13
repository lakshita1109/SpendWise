import { router } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import React, { useState } from 'react';
import {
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
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import { getCurrencyMeta } from '@/utils/currency';
import { toISODate } from '@/utils/date';

const GOAL_ICONS = [
  { icon: 'Laptop', label: 'Tech', color: '#3987E8' },
  { icon: 'ShieldCheck', label: 'Emergency', color: '#55B98A' },
  { icon: 'Plane', label: 'Travel', color: '#75BDF2' },
  { icon: 'GraduationCap', label: 'Education', color: '#2463A6' },
  { icon: 'Gift', label: 'Gift', color: '#5C9CE6' },
  { icon: 'Landmark', label: 'Wealth', color: '#4BA37B' },
];

export default function AddSavingsGoalScreen() {
  const { settings, addSavingsGoal } = useSpendWise();
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('0');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 4);
    return toISODate(d);
  });
  const [selectedTheme, setSelectedTheme] = useState(GOAL_ICONS[0]);
  const [error, setError] = useState<string | null>(null);

  const currencyMeta = getCurrencyMeta(settings.currency);

  const handleSave = async () => {
    const targetNum = Number(targetAmount);
    const savedNum = Number(savedAmount) || 0;
    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    if (!Number.isFinite(targetNum) || targetNum <= 0) {
      setError('Target amount must be greater than zero.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate.trim())) {
      setError('Target date must use YYYY-MM-DD format.');
      return;
    }
    setError(null);
    await addSavingsGoal({
      title: title.trim(),
      targetAmount: targetNum,
      savedAmount: Math.max(0, savedNum),
      targetDate: targetDate.trim(),
      icon: selectedTheme.icon,
      color: selectedTheme.color,
    });
    router.back();
  };

  return (
    <ScreenWrapper edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={OceanBreezeColors.primaryText} />
        </Pressable>
        <Text style={styles.headerTitle}>New Savings Goal</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <OceanCard style={styles.card}>
          <Text style={styles.fieldLabel}>Goal Name</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. New Laptop, Emergency Fund, Vacation"
            placeholderTextColor={OceanBreezeColors.secondaryText}
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>
            Target Amount ({currencyMeta.symbol})
          </Text>
          <TextInput
            value={targetAmount}
            onChangeText={setTargetAmount}
            keyboardType="numeric"
            placeholder="70000"
            placeholderTextColor={OceanBreezeColors.secondaryText}
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>
            Starting Saved Amount ({currencyMeta.symbol})
          </Text>
          <TextInput
            value={savedAmount}
            onChangeText={setSavedAmount}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={OceanBreezeColors.secondaryText}
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Target Date (YYYY-MM-DD)</Text>
          <TextInput
            value={targetDate}
            onChangeText={setTargetDate}
            placeholder="2027-04-15"
            placeholderTextColor={OceanBreezeColors.secondaryText}
            style={styles.input}
          />
        </OceanCard>

        <OceanCard style={styles.card}>
          <Text style={styles.fieldLabel}>Goal Icon & Accent</Text>
          <View style={styles.iconGrid}>
            {GOAL_ICONS.map((item) => {
              const active = selectedTheme.icon === item.icon;
              return (
                <Pressable
                  key={item.icon}
                  onPress={() => setSelectedTheme(item)}
                  style={[styles.iconOption, active && styles.iconOptionActive]}>
                  <CategoryIcon
                    iconName={item.icon}
                    colorOverride={item.color}
                    bgOverride={OceanBreezeColors.secondaryCard}
                    containerSize={36}
                    size={18}
                  />
                  <Text style={styles.iconLabel}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </OceanCard>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <GradientButton
          label="Create Savings Goal"
          icon={<Check size={18} color={OceanBreezeColors.white} />}
          onPress={() => void handleSave()}
        />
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
  card: {
    gap: 10,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: OceanBreezeColors.secondaryText,
    marginTop: 4,
  },
  input: {
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    borderRadius: OceanBreezeRadii.input,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    color: OceanBreezeColors.primaryText,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconOption: {
    width: '31%',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: OceanBreezeColors.secondaryBg,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    gap: 6,
  },
  iconOptionActive: {
    borderColor: OceanBreezeColors.primaryBlue,
    backgroundColor: OceanBreezeColors.secondaryCard,
  },
  iconLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.primaryText,
  },
  errorText: {
    color: OceanBreezeColors.expenseCoral,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
