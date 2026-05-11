import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { COLORS, FONTS, YEARLY_LIMIT } from '../constants';
import { useSettings } from '../contexts/SettingsContext';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface AnimatedCircularGaugeProps {
  value: number;
  maxValue?: number;
  size?: number;
  strokeWidth?: number;
}

export const AnimatedCircularGauge: React.FC<AnimatedCircularGaugeProps> = ({
  value,
  maxValue = YEARLY_LIMIT,
  size = 240,
  strokeWidth = 6,
}) => {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const progress = useSharedValue(0);
  const radius = (size - strokeWidth) / 2;
  const percentage = Math.min((value / maxValue) * 100, 100);

  useEffect(() => {
    // animación rápida (sis-style: 150ms, sin glow)
    progress.value = withTiming(percentage / 100, {
      duration: 150,
      easing: Easing.out(Easing.cubic),
    });
  }, [percentage]);

  const startAngle = -90;
  const endAngle = 270;
  const angleRange = endAngle - startAngle;

  const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const center = size / 2;
  const arcStart = polarToCartesian(center, center, radius, startAngle);

  const animatedProps = useAnimatedProps(() => {
    'worklet';
    const currentAngle = startAngle + angleRange * progress.value;
    const rad = ((currentAngle - 90) * Math.PI) / 180;
    const endX = center + radius * Math.cos(rad);
    const endY = center + radius * Math.sin(rad);
    const largeArc = progress.value > 0.5 ? 1 : 0;
    return {
      d: `M ${arcStart.x} ${arcStart.y} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY}`,
    };
  });

  // ticks cardinales: 12, 3, 6, 9 — orientación visual mínima
  const cardinalAngles = [0, 90, 180, 270];
  const tickInner = radius - strokeWidth - 2;
  const tickOuter = radius - strokeWidth - 8;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {/* anillo de fondo */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={COLORS.border}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* ticks cardinales */}
        {cardinalAngles.map((angle) => {
          const inner = polarToCartesian(center, center, tickInner, angle - 90);
          const outer = polarToCartesian(center, center, tickOuter, angle - 90);
          return (
            <Path
              key={`tick-${angle}`}
              d={`M ${inner.x} ${inner.y} L ${outer.x} ${outer.y}`}
              stroke={COLORS.textDim}
              strokeWidth={1}
            />
          );
        })}

        {/* arco de progreso (acento sólido, sin glow) */}
        <AnimatedPath
          animatedProps={animatedProps}
          stroke={settings.accentColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="butt"
        />
      </Svg>

      {/* contenido central: valor mono grande, % en acento, label */}
      <View style={styles.centerContent}>
        <Text style={styles.value}>{value.toLocaleString(i18n.language)}</Text>
        <Text style={styles.unit}>{t('common.kmUnit')}</Text>
        <Text style={[styles.percentage, { color: settings.accentColor }]}>
          {percentage.toFixed(1)}%
        </Text>
        <Text style={styles.label}>{t('dashboard.ofAnnualLimit')}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontFamily: FONTS.mono,
    fontSize: 38,
    fontWeight: '700',
    color: COLORS.text,
    fontVariant: ['tabular-nums'] as any,
    letterSpacing: -0.5,
  },
  unit: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  percentage: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'] as any,
    marginTop: 12,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
