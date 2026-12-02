import { Platform, ViewStyle } from 'react-native';
import { Level } from './types';

// Status colors (same keys as before, so existing code keeps working)
export const COLORS: Record<Level, string> = {
  NORMAL: '#12B76A',
  WARNING: '#F5A623',
  CRITICAL: '#E5484D',
};

// Soft tints for status badges / icon backgrounds
export const COLORS_SOFT: Record<Level, string> = {
  NORMAL: '#E3F6EC',
  WARNING: '#FEF3DC',
  CRITICAL: '#FCE6E7',
};

export const THEME = {
  // ---- existing keys (kept so current components don't break) ----
  background: '#EEF2F8', // soft cool gray-blue page background
  panel: '#FFFFFF', // cards
  accent: '#1E90F0', // primary azure blue
  text: '#12233D', // dark navy
  muted: '#8A97AB', // subtitles / labels

  // ---- new tokens ----
  backgroundTop: '#F4F7FB', // gradient start for screens
  backgroundBottom: '#E6ECF5', // gradient end for screens
  accentDark: '#1573D6', // gradient end for hero elements
  accentLight: '#4DB3FF', // gradient start for hero elements
  tint: '#E8F3FD', // pale blue: icon circles, inactive bars, chips
  tintStrong: '#D3E8FB', // pressed / borders on tinted items
  border: '#E3E9F2',
  white: '#FFFFFF',
  onAccent: '#FFFFFF', // text/icons on blue surfaces
};

// Gradients for expo-linear-gradient (use as `colors={GRADIENTS.hero}`)
export const GRADIENTS = {
  screen: [THEME.backgroundTop, THEME.backgroundBottom] as const,
  hero: [THEME.accentLight, THEME.accent, THEME.accentDark] as const,
  heroHorizontal: [THEME.accent, THEME.accentLight] as const,
};

export const RADII = {
  sm: 12,
  md: 16,
  lg: 24, // standard card
  xl: 28,
  pill: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const FONT_SIZES = {
  caption: 11,
  small: 13,
  body: 15,
  title: 18,
  heading: 24,
  display: 36, // big stat numbers (e.g. "1632 kwh")
};

export const FONT_WEIGHTS = {
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

// Cross-platform soft, diffused shadow (spread into a style object)
export const SHADOWS: Record<'card' | 'floating' | 'glow', ViewStyle> = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#5B7BA6',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
    },
    default: { elevation: 4, shadowColor: '#5B7BA6' },
  }) as ViewStyle,
  floating: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#5B7BA6',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.18,
      shadowRadius: 28,
    },
    default: { elevation: 8, shadowColor: '#5B7BA6' },
  }) as ViewStyle,
  // blue glow under active buttons / hero banner
  glow: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1E90F0',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
    },
    default: { elevation: 6, shadowColor: '#1E90F0' },
  }) as ViewStyle,
};