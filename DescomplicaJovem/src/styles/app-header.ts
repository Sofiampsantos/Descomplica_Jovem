import { StyleSheet } from 'react-native';
import type { ThemeColors } from '@/constants/theme';

export const createAppHeaderStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 44,
      marginBottom: 20,
      marginTop: 4,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },
    logo: {
      width: 40,
      height: 40,
      borderRadius: 10,
    },
    wordmark: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
    },
    locale: {
      backgroundColor: colors.primarySurface,
      paddingHorizontal: 13,
      paddingVertical: 7,
      borderRadius: 18,
    },
    localeText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
    },
  });
