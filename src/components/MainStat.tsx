import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING } from '../constants';
import { Card } from './Card';

interface MainStatProps {
  label: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  color?: string;
  showSign?: boolean;
}

export const MainStat: React.FC<MainStatProps> = ({
  label,
  value,
  unit = '',
  subtitle,
  color = COLORS.text,
  showSign = false,
}) => {
  const sign = showSign && typeof value === 'number' && value >= 0 ? '+' : '';
  const display = typeof value === 'number' ? value.toFixed(0) : value;

  return (
    <View style={styles.wrapper}>
      <Card>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.valueRow}>
          <Text style={[styles.value, { color }]}>
            {sign}
            {display}
          </Text>
          {unit ? <Text style={[styles.unit, { color }]}>{unit}</Text> : null}
        </View>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontFamily: FONTS.mono,
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'] as any,
  },
  unit: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '500',
    marginLeft: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  subtitle: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textDim,
    marginTop: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
