import { LinearGradient } from 'expo-linear-gradient';
import { router, Tabs } from 'expo-router';
import {
  BarChart3,
  Home,
  ListOrdered,
  PiggyBank,
  Plus,
  User,
} from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  OceanBreezeColors,
  OceanBreezeGradients,
  OceanBreezeRadii,
  OceanBreezeShadows,
} from '@/constants/theme';

type TabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

const TAB_ICONS: Record<
  string,
  {
    label: string;
    Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  }
> = {
  index: { label: 'Home', Icon: Home },
  activity: { label: 'Activity', Icon: ListOrdered },
  analytics: { label: 'Analytics', Icon: BarChart3 },
  savings: { label: 'Savings', Icon: PiggyBank },
  profile: { label: 'Profile', Icon: User },
};

export function FloatingTabBar({
  state,
  emitter,
  navigateToTab,
}: TabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, Platform.OS === 'android' ? 12 : 10);

  const routes = state.routes.filter((r) => TAB_ICONS[r.name]);

  const renderTab = (route: (typeof state.routes)[number]) => {
    const index = state.routes.findIndex((r) => r.key === route.key);
    const isFocused = state.index === index;
    const config = TAB_ICONS[route.name];
    const IconComp = config.Icon;
    const color = isFocused
      ? OceanBreezeColors.primaryBlue
      : OceanBreezeColors.secondaryText;

    const onPress = () => {
      const event = emitter.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isFocused && !event.defaultPrevented) {
        navigateToTab(route.key);
      }
    };

    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        onPress={onPress}
        style={styles.tabItem}>
        <View style={[styles.iconWrap, isFocused && styles.iconWrapActive]}>
          <IconComp size={20} color={color} strokeWidth={isFocused ? 2.4 : 2} />
        </View>
        <Text
          numberOfLines={1}
          style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
          {config.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { paddingBottom: bottomOffset }]}>
      <View style={styles.bar}>
        {routes.slice(0, 2).map(renderTab)}

        <Pressable
          accessibilityLabel="Add Transaction"
          onPress={() => router.push('/transaction/add')}
          style={({ pressed }) => [
            styles.fabWrapper,
            pressed && styles.fabPressed,
          ]}>
          <LinearGradient
            colors={OceanBreezeGradients.primaryButton}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}>
            <Plus size={25} color={OceanBreezeColors.white} strokeWidth={2.6} />
          </LinearGradient>
        </Pressable>

        {routes.slice(2).map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 0,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: OceanBreezeColors.white,
    borderRadius: OceanBreezeRadii.tabBar,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingHorizontal: 8,
    paddingVertical: 8,
    ...OceanBreezeShadows.floating,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
    gap: 2,
  },
  iconWrap: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  iconWrapActive: {
    backgroundColor: OceanBreezeColors.secondaryCard,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  tabLabelActive: {
    color: OceanBreezeColors.primaryBlue,
    fontWeight: '700',
  },
  fabWrapper: {
    marginHorizontal: 4,
    marginTop: -22,
    borderRadius: 28,
    padding: 4,
    backgroundColor: OceanBreezeColors.white,
    ...OceanBreezeShadows.button,
  },
  fab: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPressed: {
    transform: [{ scale: 0.94 }],
  },
});
