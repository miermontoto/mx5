import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING } from '../constants';
import { Card } from './Card';

interface SecondaryStatProps {
  value: string | number;
  label: string;
  color?: string;
  icon?: React.ReactNode;
}

export const SecondaryStat: React.FC<SecondaryStatProps> = ({
  value,
  label,
  color = COLORS.text,
  icon,
}) => {
  const formatted =
    typeof value === 'number' && !value.toString().includes('.')
      ? value.toLocaleString('es-ES')
      : value;

  return (
    <View style={styles.wrapper}>
      <Card noPadding>
        <View style={styles.row}>
          {/* barra de acento lateral (motif sis-style) */}
          <View style={[styles.accentBar, { backgroundColor: color }]} />
          <View style={styles.content}>
            {icon && <View style={styles.icon}>{icon}</View>}
            <View style={styles.text}>
              <Text style={[styles.value, { color }]}>{formatted}</Text>
              <Text style={styles.label}>{label}</Text>
            </View>
          </View>
        </View>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '50%',
    paddingHorizontal: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  accentBar: {
    width: 2,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  icon: {
    marginRight: SPACING.sm,
    opacity: 0.6,
  },
  text: {
    flex: 1,
  },
  value: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'] as any,
    marginBottom: 2,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
