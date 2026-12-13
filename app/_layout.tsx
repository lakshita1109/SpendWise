import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { OceanBreezeColors } from '@/constants/theme';
import { SpendWiseProvider } from '@/hooks/useSpendWise';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync().catch(() => {});

const OceanBreezeNavTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: OceanBreezeColors.primaryBlue,
    background: OceanBreezeColors.mainBg,
    card: OceanBreezeColors.primaryCard,
    text: OceanBreezeColors.primaryText,
    border: OceanBreezeColors.border,
    notification: OceanBreezeColors.primaryBlue,
  },
};

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <SpendWiseProvider>
      <ThemeProvider value={OceanBreezeNavTheme}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: OceanBreezeColors.mainBg },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="transaction/add"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="transaction/[id]"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="budget/index"
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="savings/add"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="savings/[id]"
            options={{ animation: 'slide_from_right' }}
          />
        </Stack>
      </ThemeProvider>
    </SpendWiseProvider>
  );
}
