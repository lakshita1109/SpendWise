import { Platform, ViewStyle } from 'react-native';

export const OceanBreezeColors = {
  mainBg: '#EFF6FF',
  secondaryBg: '#F7FAFF',
  bgGradientEnd: '#F8FBFF',
  primaryCard: '#FFFFFF',
  secondaryCard: '#E6F1FF',
  savingsGradientStart: '#E5F3FF',
  primaryBlue: '#3987E8',
  deepBlue: '#2463A6',
  skyBlue: '#75BDF2',
  lightCyan: '#B8E2FF',
  primaryText: '#172B45',
  secondaryText: '#7589A3',
  border: '#DCEAF7',
  incomeGreen: '#55B98A',
  incomeGreenSoft: '#E7F7F0',
  expenseCoral: '#EF8585',
  expenseCoralSoft: '#FDEDED',
  warningAmber: '#E59A3C',
  warningAmberSoft: '#FEF4E6',
  white: '#FFFFFF',
} as const;

export const OceanBreezeGradients = {
  heroCard: ['#3987E8', '#75BDF2'] as const,
  background: ['#EFF6FF', '#F8FBFF'] as const,
  savingsCard: ['#E5F3FF', '#FFFFFF'] as const,
  primaryButton: ['#3987E8', '#2463A6'] as const,
  softAccent: ['#E6F1FF', '#F7FAFF'] as const,
};

export const OceanBreezeRadii = {
  card: 22,
  cardSmall: 16,
  pill: 999,
  input: 14,
  button: 16,
  tabBar: 28,
} as const;

export const OceanBreezeSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  screenHorizontal: 18,
  bottomTabClearance: 108,
} as const;

export const OceanBreezeShadows: Record<'card' | 'floating' | 'button', ViewStyle> = {
  card: Platform.select({
    ios: {
      shadowColor: '#3987E8',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 18,
    },
    android: {
      elevation: 4,
      shadowColor: '#3987E8',
    },
    default: {
      shadowColor: '#3987E8',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
  }) as ViewStyle,
  floating: Platform.select({
    ios: {
      shadowColor: '#2463A6',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
    android: {
      elevation: 10,
      shadowColor: '#2463A6',
    },
    default: {
      shadowColor: '#2463A6',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
  }) as ViewStyle,
  button: Platform.select({
    ios: {
      shadowColor: '#3987E8',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.24,
      shadowRadius: 12,
    },
    android: {
      elevation: 6,
      shadowColor: '#3987E8',
    },
    default: {
      shadowColor: '#3987E8',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.22,
      shadowRadius: 12,
    },
  }) as ViewStyle,
};

export const OceanBreezeTypography = {
  heroAmount: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
  },
  titleLarge: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: OceanBreezeColors.primaryText,
    letterSpacing: -0.4,
  },
  titleMedium: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: OceanBreezeColors.primaryText,
    letterSpacing: -0.2,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: OceanBreezeColors.primaryText,
  },
  body: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: OceanBreezeColors.primaryText,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: OceanBreezeColors.secondaryText,
  },
  smallLabel: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: OceanBreezeColors.secondaryText,
    letterSpacing: 0.3,
  },
};
