import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ColorPicker } from '../components/ColorPicker';
import { Input } from '../components/Input';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants';
import { useSettings } from '../contexts/SettingsContext';
import { DEFAULT_SETTINGS } from '../utils/storage';

const LANGUAGES = [
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
];

export const SettingsScreen = () => {
  const { t, i18n } = useTranslation();
  const { settings, updateSettings } = useSettings();
  const [yearlyLimit, setYearlyLimit] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date(settings.startDate));
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);

  const dateLocale = i18n.language === 'es' ? es : enUS;

  useEffect(() => {
    setYearlyLimit(settings.yearlyLimit.toString());
  }, [settings]);

  const handleColorSelect = async (color: string) => {
    setIsSaving(true);
    await updateSettings({ ...settings, accentColor: color });
    setIsSaving(false);
  };

  const handleYearlyLimitChange = (text: string) => {
    setYearlyLimit(text.replace(/[^0-9]/g, ''));
  };

  const handleYearlyLimitSubmit = async () => {
    const limit = parseInt(yearlyLimit);
    if (isNaN(limit) || limit <= 0) {
      Alert.alert(t('common.error'), t('settings.invalidLimit'));
      setYearlyLimit(settings.yearlyLimit.toString());
      return;
    }
    setIsSaving(true);
    await updateSettings({ ...settings, yearlyLimit: limit });
    setIsSaving(false);
  };

  const handleDateChange = (_: any, date?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      handleDateSubmit(date);
    }
  };

  const handleDateSubmit = async (date: Date) => {
    setIsSaving(true);
    await updateSettings({ ...settings, startDate: date.toISOString() });
    setIsSaving(false);
  };

  const handleLanguageSelect = async (langCode: string) => {
    setShowLanguagePicker(false);
    setIsSaving(true);
    await updateSettings({ ...settings, language: langCode as 'es' | 'en' });
    setIsSaving(false);
  };

  const handleReset = () => {
    Alert.alert(t('settings.resetTitle'), t('settings.resetMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.reset'),
        style: 'destructive',
        onPress: async () => {
          setYearlyLimit(DEFAULT_SETTINGS.yearlyLimit.toString());
          setIsSaving(true);
          await updateSettings(DEFAULT_SETTINGS);
          setIsSaving(false);
        },
      },
    ]);
  };

  const currentLanguage =
    LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('settings.title')}</Text>
      </View>

      {/* sección: límites */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.limits')}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('settings.yearlyLimit')}</Text>
          <Input
            focused={focusedInput === 'yearlyLimit'}
            unit={t('common.kmUnit')}
            inputProps={{
              value: yearlyLimit,
              onChangeText: handleYearlyLimitChange,
              keyboardType: 'numeric',
              placeholder: '10000',
              onFocus: () => setFocusedInput('yearlyLimit'),
              onBlur: () => {
                setFocusedInput(null);
                handleYearlyLimitSubmit();
              },
            }}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('settings.startDate')}</Text>
          <Input
            focused={showDatePicker}
            onPress={() => setShowDatePicker(true)}
            trailingIcon={
              <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
            }
          >
            <Text style={styles.fieldText}>
              {format(
                new Date(settings.startDate),
                i18n.language === 'es' ? "d 'de' MMMM, yyyy" : 'MMMM d, yyyy',
                { locale: dateLocale }
              )}
            </Text>
          </Input>
          <Text style={styles.helper}>
            {t('settings.startDateHelper', {
              value: settings.yearlyLimit.toLocaleString(i18n.language),
            })}
          </Text>
        </View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}

      {/* sección: color */}
      <View style={styles.section}>
        <ColorPicker selectedColor={settings.accentColor} onColorSelect={handleColorSelect} />
      </View>

      {/* sección: idioma */}
      <View style={styles.section}>
        <Text style={styles.label}>{t('settings.language')}</Text>
        <Input
          onPress={() => setShowLanguagePicker(true)}
          trailingIcon={
            <Ionicons name="chevron-down" size={16} color={COLORS.textMuted} />
          }
        >
          <Text style={styles.flag}>{currentLanguage.flag}</Text>
          <Text style={styles.fieldText}>{currentLanguage.name}</Text>
        </Input>
      </View>

      {/* modal de idioma */}
      <Modal
        visible={showLanguagePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLanguagePicker(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setShowLanguagePicker(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('settings.selectLanguage')}</Text>
              <TouchableOpacity onPress={() => setShowLanguagePicker(false)}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.optionsList}>
              {LANGUAGES.map((lang) => {
                const isSelected = i18n.language === lang.code;
                return (
                  <TouchableOpacity
                    key={lang.code}
                    style={[styles.option, isSelected && styles.optionSelected]}
                    onPress={() => handleLanguageSelect(lang.code)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.flag}>{lang.flag}</Text>
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {lang.name}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={settings.accentColor}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* reset */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleReset}
          activeOpacity={0.7}
        >
          <Text style={styles.resetButtonText}>{t('settings.resetDefaults')}</Text>
        </TouchableOpacity>
      </View>

      {isSaving && (
        <View style={styles.savingIndicator}>
          <Text style={styles.savingText}>{t('common.saving')}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.xxl,
  },
  header: {
    paddingTop: 56,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  headerTitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.md,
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
  flag: {
    fontSize: 14,
    marginRight: SPACING.sm,
  },
  helper: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textDim,
    marginTop: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  resetButton: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
  },
  resetButtonText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  savingIndicator: {
    position: 'absolute',
    top: 60,
    right: SPACING.lg,
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
  },
  savingText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    width: '100%',
    maxWidth: 320,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  optionsList: {
    paddingVertical: SPACING.xs,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  optionSelected: {
    backgroundColor: COLORS.cardHover,
  },
  optionText: {
    flex: 1,
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  optionTextSelected: {
    color: COLORS.text,
    fontWeight: '700',
  },
});
