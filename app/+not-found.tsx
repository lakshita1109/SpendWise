import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { OceanBreezeColors } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <ScreenWrapper style={styles.container}>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.card}>
        <Text style={styles.title}>This screen doesn't exist.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Go to SpendWise Home</Text>
        </Link>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  link: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: OceanBreezeColors.secondaryCard,
    borderRadius: 999,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
});
