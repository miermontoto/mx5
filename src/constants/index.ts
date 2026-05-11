export * from './fonts';

export const YEARLY_LIMIT = 10000;

// paleta sis-style: fondo casi negro, superficies planas, acento por settings.accentColor
export const COLORS = {
  // superficies
  background: '#080a0c',
  card: '#0f1214',
  cardHover: '#161a1d',
  border: '#1e2a2a',

  // texto
  text: '#e0e8e8',
  textMuted: '#6a7a7a',
  textDim: '#3d4848',

  // estados (usados por utils/colors.ts para colorear métricas)
  excellent: '#1db954',
  good: '#4ec97a',
  neutral: '#f0c040',
  warning: '#e8943c',
  danger: '#e74c3c',
  // alias retro-compatible para utils/colors.ts
  error: '#e74c3c',

  // sombras (apenas usadas — diseño plano)
  shadow: '#000000',
};

export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  subtle: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 1,
  },
  medium: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 4,
  },
};

// espaciado en múltiplos de 4
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

// radio brutalista: 2px en todas partes, full para círculos
export const RADIUS = {
  none: 0,
  sm: 2,
  md: 2,
  lg: 2,
  full: 9999,
};
