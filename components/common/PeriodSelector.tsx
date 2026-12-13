import { Calendar } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeShadows,
} from '@/constants/theme';
import { DateRange, PeriodOption } from '@/types/finance';
import { formatShortDate } from '@/utils/date';
import { GradientButton } from './GradientButton';

const PERIOD_OPTIONS: { key: PeriodOption; label: string }[] = [
  { key: 'this_week', label: 'This Week' },
  { key: 'last_week', label: 'Last Week' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'custom', label: 'Custom' },
];

interface PeriodSelectorProps {
  selected: PeriodOption;
  customRange: DateRange;
  onSelect: (period: PeriodOption) => void;
  onUpdateCustomRange: (range: DateRange) => void;
}

export function PeriodSelector({
  selected,
  customRange,
  onSelect,
  onUpdateCustomRange,
}: PeriodSelectorProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [startInput, setStartInput] = useState(customRange.startDate);
  const [endInput, setEndInput] = useState(customRange.endDate);
  const [error, setError] = useState<string | null>(null);

  const handlePress = (key: PeriodOption) => {
    if (key === 'custom') {
      setStartInput(customRange.startDate);
      setEndInput(customRange.endDate);
      setError(null);
      setModalVisible(true);
    } else {
      onSelect(key);
    }
  };

  const applyCustomRange = () => {
    const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!isoRegex.test(startInput.trim()) || !isoRegex.test(endInput.trim())) {
      setError('Use YYYY-MM-DD format (e.g. 2026-12-01).');
      return;
    }
    if (startInput.trim() > endInput.trim()) {
      setError('Start date must be on or before end date.');
      return;
    }
    onUpdateCustomRange({
      startDate: startInput.trim(),
      endDate: endInput.trim(),
    });
    onSelect('custom');
    setModalVisible(false);
  };

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {PERIOD_OPTIONS.map((opt) => {
          const active = selected === opt.key;
          const displayLabel =
            opt.key === 'custom' && active
              ? `${formatShortDate(customRange.startDate)} – ${formatShortDate(customRange.endDate)}`
              : opt.label;
          return (
            <Pressable
              key={opt.key}
              onPress={() => handlePress(opt.key)}
              style={[styles.chip, active && styles.chipActive]}>
              {opt.key === 'custom' && (
                <Calendar
                  size={13}
                  color={
                    active
                      ? OceanBreezeColors.white
                      : OceanBreezeColors.secondaryText
                  }
                />
              )}
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {displayLabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Custom Date Range</Text>
            <Text style={styles.modalSub}>
              Enter dates in YYYY-MM-DD format to inspect any window.
            </Text>

            <Text style={styles.fieldLabel}>Start Date</Text>
            <TextInput
              value={startInput}
              onChangeText={setStartInput}
              placeholder="2026-12-01"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>End Date</Text>
            <TextInput
              value={endInput}
              onChangeText={setEndInput}
              placeholder="2026-12-13"
              placeholderTextColor={OceanBreezeColors.secondaryText}
              style={styles.input}
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <GradientButton
                label="Apply Range"
                onPress={applyCustomRange}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: OceanBreezeRadii.pill,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  chipActive: {
    backgroundColor: OceanBreezeColors.primaryBlue,
    borderColor: OceanBreezeColors.primaryBlue,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  chipTextActive: {
    color: OceanBreezeColors.white,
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
  errorText: {
    color: OceanBreezeColors.expenseCoral,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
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
