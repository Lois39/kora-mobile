/**
 * Design tokens. Every colour, spacing step, radius and type style used in the
 * app comes from here, so the visual language can be changed in one place.
 */
export const colors = {
  background: '#F7F3EE', // warm off-white, like unbleached cotton
  surface: '#FFFFFF',
  surfaceMuted: '#EFE8DF',
  border: '#E2D8CC',
  text: '#1B1916',
  textMuted: '#6B635A',
  textSubtle: '#9A9087',
  accent: '#B5532F', // terracotta
  accentPressed: '#97431F',
  accentSoft: '#F3E1D7',
  success: '#4F6B3A', // deep olive
  successSoft: '#E5EBDC',
  danger: '#B3261E',
  dangerSoft: '#F7E0DE',
  overlay: 'rgba(27, 25, 22, 0.45)',
  onAccent: '#FFFFFF',
  onDark: '#F7F3EE',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

export const typography = {
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.5 },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  subheading: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  smallMedium: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 11, lineHeight: 14, letterSpacing: 1.2, textTransform: 'uppercase' },
  italic: { fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 24 },
} as const;

export type TypographyVariant = keyof typeof typography;
export type ColorToken = keyof typeof colors;

/** Upper bound for Dynamic Type / font scaling so layouts stay intact. */
export const MAX_FONT_SCALE = 1.4;

/** Minimum touch target recommended by both Apple HIG and Material. */
export const MIN_TOUCH = 44;
