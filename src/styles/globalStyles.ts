import { Platform, StyleSheet } from 'react-native';
import { COLORS } from '../constants';
import { FONTS, FONT_WEIGHTS, TEXT_STYLES } from '../constants/fonts';

// tipografía sis-style: monospace para datos/labels, sans para cuerpo
export const globalTextStyles = StyleSheet.create({
  text: {
    fontFamily: FONTS.sans,
    color: COLORS.text,
    ...TEXT_STYLES.webTextStyle,
  },

  // cabeceras: mono compacto, sin letter-spacing negativo
  h1: {
    fontFamily: FONTS.mono,
    fontSize: 24,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
    ...TEXT_STYLES.webTextStyle,
  },
  h2: {
    fontFamily: FONTS.mono,
    fontSize: 18,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
    ...TEXT_STYLES.webTextStyle,
  },
  h3: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: COLORS.text,
    ...TEXT_STYLES.webTextStyle,
  },

  // cuerpo en sans
  body: {
    fontFamily: FONTS.sans,
    fontSize: 14,
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: 20,
    color: COLORS.text,
    ...TEXT_STYLES.webTextStyle,
  },
  bodySmall: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    fontWeight: FONT_WEIGHTS.regular,
    lineHeight: 18,
    color: COLORS.textMuted,
    ...TEXT_STYLES.webTextStyle,
  },

  // labels: mono, uppercase, muted
  label: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: COLORS.textMuted,
    ...TEXT_STYLES.webTextStyle,
  },

  // botones: mono, uppercase
  button: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: FONT_WEIGHTS.medium,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: COLORS.text,
    ...TEXT_STYLES.webTextStyle,
  },

  // datos numéricos: mono con tabular-nums para alineación
  data: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: FONT_WEIGHTS.bold,
    fontVariant: ['tabular-nums'] as any,
    color: COLORS.text,
    ...TEXT_STYLES.webTextStyle,
  },
});

export const applyWebStyles = () => {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.textContent = `
      * {
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }

      body {
        font-family: ${FONTS.mono};
        background-color: ${COLORS.background};
        color: ${COLORS.text};
      }

      input, textarea, select {
        font-family: ${FONTS.mono};
      }

      .tabular-nums {
        font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(style);
  }
};
