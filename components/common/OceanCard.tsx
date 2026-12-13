import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeShadows,
  OceanBreezeSpacing,
} from '@/constants/theme';

interface OceanCardProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  style?: ViewStyle;
  noPadding?: boolean;
}

export function OceanCard({
  children,
  variant = 'primary',
  style,
  noPadding = false,
}: OceanCardProps) {
  return (
    <View
      style={[
        styles.base,
        variant === 'secondary' ? styles.secondary : styles.primary,
        !noPadding && styles.padded,
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: OceanBreezeRadii.card,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    ...OceanBreezeShadows.card,
  },
  primary: {
    backgroundColor: OceanBreezeColors.primaryCard,
  },
  secondary: {
    backgroundColor: OceanBreezeColors.secondaryCard,
  },
  padded: {
    padding: OceanBreezeSpacing.lg,
  },
});
