import {
  Briefcase,
  Car,
  CircleDot,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Landmark,
  Laptop,
  Plane,
  Receipt,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { getCategoryMeta } from '@/constants/categories';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  Utensils,
  ShoppingBag,
  Car,
  Film,
  GraduationCap,
  HeartPulse,
  Receipt,
  Plane,
  ShoppingCart,
  Repeat,
  Briefcase,
  Laptop,
  Wallet,
  TrendingUp,
  Landmark,
  Gift,
  ShieldCheck,
  CircleDot,
};

interface CategoryIconProps {
  category?: string;
  iconName?: string;
  size?: number;
  containerSize?: number;
  colorOverride?: string;
  bgOverride?: string;
}

export function CategoryIcon({
  category = 'Others',
  iconName,
  size = 18,
  containerSize = 42,
  colorOverride,
  bgOverride,
}: CategoryIconProps) {
  const meta = getCategoryMeta(category);
  const IconComp = ICON_MAP[iconName ?? meta.icon] ?? CircleDot;
  const color = colorOverride ?? meta.color;
  const bg = bgOverride ?? meta.softBg;

  return (
    <View
      style={[
        styles.badge,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: containerSize * 0.34,
          backgroundColor: bg,
        },
      ]}>
      <IconComp size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
