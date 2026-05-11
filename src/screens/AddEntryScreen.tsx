import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import React, { useEffect, useState } from 'react';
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
import { addEntry, getLatestReading } from '../utils/storage';

export const AddEntryScreen = ({ navigation }: any) => {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const [totalKilometers, setTotalKilometers] = useState('');
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastReading, setLastReading] = useState<number>(0);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const dateLocale = i18n.language === 'es' ? es : enUS;

  useEffect(() => {
    loadLastReading();
  }, []);

  const loadLastReading = async () => {
    const reading = await getLatestReading();
    setLastReading(reading);
    setTotalKilometers(reading.toString());
  };

  const handleSave = async () => {
    if (!totalKilometers || isNaN(Number(totalKilometers)) || Number(totalKilometers) < 0) {
      Alert.alert(t('addEntry.invalidInput'), t('addEntry.invalidInputMessage'));
      return;
    }

    if (Number(totalKilometers) < lastReading) {
      Alert.alert(
        t('addEntry.confirmLowerReading'),
        t('addEntry.lowerReadingMessage', {
          new: Number(totalKilometers).toLocaleString(i18n.language),
          last: lastReading.toLocaleString(i18n.language),
        }),
        [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('common.continue'), onPress: () => saveEntry() },
        ]
      );
      return;
    }

    await saveEntry();
  };

  const saveEntry = async () => {
    setIsLoading(true);
    try {
      await addEntry({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        totalKilometers: Number(totalKilometers),
        note: note.trim() || undefined,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert(t('common.error'), t('addEntry.saveError'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>

          <Text style={styles.title}>{t('addEntry.title')}</Text>
          <Text style={[styles.date, { color: settings.accentColor }]}>
            {format(
              new Date(),
              i18n.language === 'es' ? "d 'de' MMMM, yyyy" : 'MMMM d, yyyy',
              { locale: dateLocale }
            )}
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('addEntry.currentOdometer')}</Text>
          <Input
            focused={focusedInput === 'km'}
            unit={t('common.kmUnit')}
            inputProps={{
              value: totalKilometers,
              onChangeText: setTotalKilometers,
              keyboardType: 'numeric',
              placeholder: '0',
              onFocus: () => setFocusedInput('km'),
              onBlur: () => setFocusedInput(null),
              autoFocus: true,
            }}
          />
          {lastReading > 0 && (
            <Text style={styles.helper}>
              {t('addEntry.lastReading', {
                value: lastReading.toLocaleString(i18n.language),
              })}
            </Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('addEntry.notesOptional')}</Text>
          <Input
            focused={focusedInput === 'note'}
            multiline
            inputProps={{
              value: note,
              onChangeText: setNote,
              placeholder: t('addEntry.notesPlaceholder'),
              multiline: true,
              numberOfLines: 4,
              onFocus: () => setFocusedInput('note'),
              onBlur: () => setFocusedInput(null),
            }}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: settings.accentColor },
            isLoading && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>
            {isLoading ? t('addEntry.savingButton') : t('addEntry.saveButton')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    paddingTop: 56,
    paddingBottom: SPACING.xl,
  },
  closeButton: {
    position: 'absolute',
    top: 56,
    right: 0,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FONTS.mono,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  date: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  inputGroup: {
    marginBottom: SPACING.lg,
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
  helper: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textDim,
    marginTop: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  saveButton: {
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  saveButtonDisabled: {
    opacity: 0.4,
  },
  saveButtonText: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: '#fff',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
