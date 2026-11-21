/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const Palette = {
  white: '#FFFFFF',
} as const;

export const Colors = {
  light: {
    background: Palette.white,
    surface: Palette.white,
    surfaceMuted: '#F5F5F7',
    surfaceSelected: '#E8E5FF',
    border: '#E8E8ED',
    divider: '#F0F0F2',
    text: '#1A1A1A',
    textSecondary: '#555560',
    textMuted: '#888894',
    textDisabled: '#AAAAAF',
    placeholder: '#9999A2',
    primary: '#6C5CE7',
    onPrimary: Palette.white,
    primarySurface: '#EDE9FF',
    primaryOverlay: 'rgba(255,255,255,0.22)',
    primarySubtleText: 'rgba(255,255,255,0.75)',
    secondary: '#C92F7B',
    onSecondary: Palette.white,
    secondarySurface: '#FFE8F3',
    success: '#21834A',
    onSuccess: Palette.white,
    successSurface: '#E6F9ED',
    info: '#1879B8',
    onInfo: Palette.white,
    infoSurface: '#E3F4FF',
    modalBackdrop: 'rgba(0,0,0,0.45)',
    warning: '#A65300',
    warningSurface: '#FFF0D9',
    danger: '#C62828',
    dangerSurface: '#FDE8E7',
  },
  dark: {
    background: '#111114',
    surface: '#1C1C21',
    surfaceMuted: '#26262D',
    surfaceSelected: '#38314F',
    border: '#393941',
    divider: '#303037',
    text: '#F5F5F7',
    textSecondary: '#C4C4CC',
    textMuted: '#A0A0AA',
    textDisabled: '#777780',
    placeholder: '#9999A3',
    primary: '#A99BFF',
    onPrimary: '#171323',
    primarySurface: '#342C54',
    primaryOverlay: 'rgba(23,19,35,0.12)',
    primarySubtleText: 'rgba(23,19,35,0.78)',
    secondary: '#FF8FC2',
    onSecondary: '#27121D',
    secondarySurface: '#47263A',
    success: '#74D69A',
    onSuccess: '#102419',
    successSurface: '#203C2C',
    info: '#79C8FF',
    onInfo: '#10202B',
    infoSurface: '#20394B',
    modalBackdrop: 'rgba(0,0,0,0.65)',
    warning: '#FFC078',
    warningSurface: '#48331F',
    danger: '#FF8B86',
    dangerSurface: '#492624',
  },
} as const;

export type ThemeColors = (typeof Colors)[keyof typeof Colors];
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ColorRole = 'primary' | 'secondary' | 'success' | 'info';

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
