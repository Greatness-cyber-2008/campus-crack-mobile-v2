/**
 * Single source of truth for CampusCrack visual tokens (colours, typography, spacing, radii).
 * Light and dark palettes share the brand plum (#4A0E73), gold (#C78B12), paper (#FAF8F5),
 * ink (#1C1226), green (#16794B), and red (#B43B2E).
 */

export const BRAND = {
  plum: '#4A0E73',
  plumLifted: '#9B5DE5',
  gold: '#C78B12',
  paper: '#FAF8F5',
  darkGround: '#140B1C',
  ink: '#1C1226',
  green: '#16794B',
  red: '#B43B2E',
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  tabBar: string;
  tabBarBorder: string;
  tabBarInactive: string;
  inputBackground: string;
  placeholder: string;
}

export const lightColors: ThemeColors = {
  background: BRAND.paper,
  surface: '#FFFFFF',
  surfaceMuted: '#F2EDE4',
  border: '#E5DEC9',
  text: BRAND.ink,
  textMuted: '#5C5068',
  primary: BRAND.plum,
  primaryText: BRAND.paper,
  accent: BRAND.gold,
  accentSoft: '#FBF2DC',
  success: BRAND.green,
  successSoft: '#E6F4EC',
  danger: BRAND.red,
  dangerSoft: '#FCECEB',
  tabBar: BRAND.paper,
  tabBarBorder: '#E5DEC9',
  tabBarInactive: '#7A6E85',
  inputBackground: '#FFFFFF',
  placeholder: '#8B8096',
};

export const darkColors: ThemeColors = {
  background: BRAND.darkGround,
  surface: '#1F122B',
  surfaceMuted: '#2B1B3B',
  border: '#3D2852',
  text: BRAND.paper,
  textMuted: '#C5B8D4',
  primary: BRAND.plumLifted,
  primaryText: BRAND.paper,
  accent: BRAND.gold,
  accentSoft: '#33240B',
  success: BRAND.green,
  successSoft: '#122E21',
  danger: BRAND.red,
  dangerSoft: '#361614',
  tabBar: '#190E23',
  tabBarBorder: '#3D2852',
  tabBarInactive: '#9B8CAE',
  inputBackground: '#261734',
  placeholder: '#9B8CAE',
};

export const fonts = {
  headline: 'Newsreader_600SemiBold',
  headlineBold: 'Newsreader_700Bold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const MIN_TOUCH_TARGET = 44;
