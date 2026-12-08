import { StyleSheet } from 'react-native';
import type { ColorRole, ThemeColors } from '@/constants/theme';

export const createCategoryStyles = (colors: ThemeColors, role: ColorRole) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, padding: 20 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 12 },
    description: { fontSize: 16, lineHeight: 24, color: colors.textSecondary, marginBottom: 24 },
    backButton: { backgroundColor: colors[role], padding: 14, borderRadius: 10, alignItems: 'center' },
    backButtonText: {
      color: {
        primary: colors.onPrimary,
        secondary: colors.onSecondary,
        success: colors.onSuccess,
        info: colors.onInfo,
      }[role],
      fontSize: 16,
      fontWeight: '600',
    },
  });
