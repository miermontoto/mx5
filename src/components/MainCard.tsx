import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, SPACING } from '../constants';
import { useSettings } from '../contexts/SettingsContext';
import { AnimatedCircularGauge } from './AnimatedCircularGauge';
import { Card } from './Card';

interface MainCardProps {
  totalKm: number;
  percentage: number;
}

export const MainCard: React.FC<MainCardProps> = ({ totalKm, percentage }) => {
  const { t } = useTranslation();
  const { settings } = useSettings();

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{t('dashboard.annualMileage')}</Text>
        <Text style={[styles.year, { color: settings.accentColor }]}>
          {new Date().getFullYear()}
        </Text>
      </View>

      <View style={styles.gaugeContainer}>
        <AnimatedCircularGauge value={totalKm} maxValue={settings.yearlyLimit} />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  year: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'] as any,
  },
  gaugeContainer: {
    alignItems: 'center',
  },
});
