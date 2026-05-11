import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Input } from '../components/Input';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants';
import { useSettings } from '../contexts/SettingsContext';
import { saveConfig } from '../utils/storage';

export const SetupScreen = ({ navigation }: any) => {
  const { t, i18n } = useTranslation();
  const { settings, updateSettings } = useSettings();
  const [startDate, setStartDate] = useState(new Date());
  const [initialKm, setInitialKm] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const dateLocale = i18n.language === 'es' ? es : enUS;

  const handleSave = async () => {
    try {
      await updateSettings({
        ...settings,
        startDate: startDate.toISOString(),
        initialKilometers: initialKm ? Number(initialKm) : 0,
      });

      await saveConfig({
        startDate: startDate.toISOString(),
        initialKilometers: initialKm ? Number(initialKm) : undefined,
      });

      navigation.replace('Main');
    } catch (error) {
      Alert.alert(t('common.error'), t('setup.saveError'));
    }
  };

  const handleKmChange = (text: string) => {
    setInitialKm(text.replace(/[^0-9]/g, ''));
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: settings.accentColor },
            ]}
          >
            <Ionicons name="car-sport" size={28} color="#fff" />
          </View>

          <Text style={styles.title}>{t('setup.welcome')}</Text>
          <Text style={styles.subtitle}>
            {t('setup.subtitle', {
              value: settings.yearlyLimit.toLocaleString(i18n.language),
            })}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>{t('setup.startDateLabel')}</Text>
          <Input
            focused={showDatePicker}
            onPress={() => setShowDatePicker(true)}
            leadingIcon={
              <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
            }
          >
            <Text style={styles.fieldText}>
              {format(
                startDate,
                i18n.language === 'es' ? "d 'de' MMMM, yyyy" : 'MMMM d, yyyy',
                { locale: dateLocale }
              )}
            </Text>
          </Input>
          <Text style={styles.helper}>
            {t('setup.startDateHelper', {
              value: settings.yearlyLimit.toLocaleString(i18n.language),
            })}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>{t('setup.initialKmLabel')}</Text>
          <Input
            focused={focusedInput === 'km'}
            leadingIcon={
              <Ionicons name="speedometer-outline" size={16} color={COLORS.textMuted} />
            }
            unit={t('common.kmUnit')}
            inputProps={{
              value: initialKm,
              onChangeText: handleKmChange,
              keyboardType: 'numeric',
              placeholder: '0',
              onFocus: () => setFocusedInput('km'),
              onBlur: () => setFocusedInput(null),
            }}
          />
          <Text style={styles.helper}>{t('setup.initialKmHelper')}</Text>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: settings.accentColor }]}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>{t('common.start').toUpperCase()}</Text>
          <Ionicons name="arrow-forward" size={16} color="#fff" style={styles.buttonIcon} />
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_, selectedDate) => {
              if (Platform.OS === 'android') setShowDatePicker(false);
              if (selectedDate) setStartDate(selectedDate);
            }}
            maximumDate={new Date()}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: 80,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontFamily: FONTS.mono,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  subtitle: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
  },
  fieldText: {
    flex: 1,
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: COLORS.text,
  },
  helper: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textDim,
    marginTop: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  saveButton: {
    flexDirection: 'row',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },
  saveButtonText: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: '#fff',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  buttonIcon: {
    marginLeft: SPACING.sm,
  },
});
