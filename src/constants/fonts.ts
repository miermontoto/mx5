import { Platform } from 'react-native';

// monospace por defecto: la app es una dashboard de datos
export const FONTS = {
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    web: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
    default: 'monospace',
  }),
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    web: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'System',
  }),
};

export const FONT_WEIGHTS = {
  regular: '400' as '400',
  medium: '500' as '500',
  bold: '700' as '700',
};

export const TEXT_STYLES = {
  webTextStyle: Platform.select({
    web: {
      WebkitFontSmoothing: 'antialiased' as any,
      MozOsxFontSmoothing: 'grayscale' as any,
    },
    default: {},
  }),
};
