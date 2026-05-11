import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants';
import { useSettings } from '../contexts/SettingsContext';
import { MileageEntry } from '../types';
import { deleteEntry, updateEntry } from '../utils/storage';
import { Input } from './Input';

interface EditEntryModalProps {
  visible: boolean;
  entry: MileageEntry | null;
  onClose: () => void;
  onSave: () => void;
}

export const EditEntryModal: React.FC<EditEntryModalProps> = ({
  visible,
  entry,
  onClose,
  onSave,
}) => {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const [kilometers, setKilometers] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const dateLocale = i18n.language === 'es' ? es : enUS;

  useEffect(() => {
    if (entry) {
      setKilometers(entry.totalKilometers.toString());
      setNote(entry.note || '');
      setDate(new Date(entry.date));
    }
  }, [entry]);

  const handleSave = async () => {
    if (!entry || !kilometers) return;
    setSaving(true);
    try {
      await updateEntry(entry.id, {
        totalKilometers: parseInt(kilometers, 10),
        note: note.trim(),
        date: date.toISOString(),
      });
      onSave();
      onClose();
    } catch (error) {
      Alert.alert(t('common.error'), t('editEntry.updateError'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!entry) return;
    Alert.alert(t('history.deleteTitle'), t('history.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          setSaving(true);
          try {
            await deleteEntry(entry.id);
            onSave();
            onClose();
          } catch (error) {
            Alert.alert(t('common.error'), t('editEntry.deleteError'));
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  if (!entry) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('editEntry.title')}</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          {/* fecha */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('editEntry.date')}</Text>
            <Input
              focused={showDatePicker}
              onPress={() => setShowDatePicker(true)}
              leadingIcon={
                <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
              }
            >
              <Text style={styles.dateText}>
                {format(
                  date,
                  i18n.language === 'es' ? "d 'de' MMMM, yyyy" : 'MMMM d, yyyy',
                  { locale: dateLocale }
                )}
              </Text>
            </Input>
          </View>

          {/* kilómetros */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('editEntry.kilometers')}</Text>
            <Input
              focused={focusedInput === 'km'}
              leadingIcon={
                <Ionicons name="speedometer-outline" size={16} color={COLORS.textMuted} />
              }
              unit={t('common.kmUnit')}
              inputProps={{
                value: kilometers,
                onChangeText: setKilometers,
                keyboardType: 'numeric',
                placeholder: t('editEntry.kilometersPlaceholder'),
                onFocus: () => setFocusedInput('km'),
                onBlur: () => setFocusedInput(null),
              }}
            />
          </View>

          {/* nota */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('editEntry.noteOptional')}</Text>
            <Input
              focused={focusedInput === 'note'}
              multiline
              inputProps={{
                value: note,
                onChangeText: setNote,
                placeholder: t('editEntry.notePlaceholder'),
                multiline: true,
                numberOfLines: 3,
                onFocus: () => setFocusedInput('note'),
                onBlur: () => setFocusedInput(null),
              }}
            />
          </View>

          {/* acciones */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
              disabled={saving}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
              <Text style={styles.deleteButtonText}>{t('common.delete')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saveButton,
                { backgroundColor: settings.accentColor },
                !kilometers && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={!kilometers || saving}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonText}>
                {saving ? t('common.saving') : t('common.save')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_, selectedDate) => {
              if (Platform.OS === 'android') setShowDatePicker(false);
              if (selectedDate) setDate(selectedDate);
            }}
            maximumDate={new Date()}
          />
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  content: {
    width: '90%',
    maxWidth: 380,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  closeButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  inputLabel: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
  },
  dateText: {
    flex: 1,
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: COLORS.text,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    gap: SPACING.sm,
  },
  deleteButtonText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: COLORS.danger,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  saveButton: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    minWidth: 120,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.4,
  },
  saveButtonText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: '#fff',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
