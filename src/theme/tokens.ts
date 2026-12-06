/**
 * Design tokens. Every colour, spacing step, radius and type style used in the
 * app comes from here, so the visual language can be changed in one place.
 */
export const colors = {
  background: '#07080B', // near-black, like a powered-down screen
  surface: '#111318',
  surfaceMuted: '#1A1D24',
  border: '#272B34',
  text: '#EEF0F4',
  textMuted: '#9BA1AD',
  textSubtle: '#646A77',
  accent: '#C6FF3D', // acid lime
  accentPressed: '#A9E01F',
  accentSoft: '#1B2410',
  success: '#5EE6A8',
  successSoft: '#0E2A1F',
  danger: '#FF5C6C',
  dangerSoft: '#2E1318',
  overlay: 'rgba(0, 0, 0, 0.6)',
  onAccent: '#07080B',
  /** Text on an inverted surface (`colors.text` used as a background). */
  onInverse: '#07080B',
  /** Text laid over photography, always on a dark scrim. */
  onImage: '#FFFFFF',
  /** Dark scrim behind text on photos. */
  scrim: 'rgba(7, 8, 11, 0.55)',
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
  display: 'Syne_700Bold',
  displayHeavy: 'Syne_800ExtraBold',
  body: 'SpaceGrotesk_400Regular',
  bodyLight: 'SpaceGrotesk_300Light',
  bodyMedium: 'SpaceGrotesk_500Medium',
  bodySemiBold: 'SpaceGrotesk_600SemiBold',
} as const;

export const typography = {
  display: { fontFamily: fonts.displayHeavy, fontSize: 32, lineHeight: 36, letterSpacing: -0.5 },
  title: { fontFamily: fonts.displayHeavy, fontSize: 26, lineHeight: 30, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  subheading: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  smallMedium: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 11, lineHeight: 14, letterSpacing: 1.6, textTransform: 'uppercase' },
  /** Pull quotes and editorial asides. */
  italic: { fontFamily: fonts.bodyLight, fontSize: 18, lineHeight: 26 },
} as const;

export type TypographyVariant = keyof typeof typography;
export type ColorToken = keyof typeof colors;

/** Upper bound for Dynamic Type / font scaling so layouts stay intact. */
export const MAX_FONT_SCALE = 1.4;

/** Minimum touch target recommended by both Apple HIG and Material. */
export const MIN_TOUCH = 44;
