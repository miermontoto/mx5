import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants';

interface ColorPickerProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
}

const PRESET_COLORS: { nameKey: string; color: string }[] = [
  { nameKey: 'colors.soulRed', color: '#CC0000' },
  { nameKey: 'colors.racingBlue', color: '#0080FF' },
  { nameKey: 'colors.britishGreen', color: '#006B3C' },
  { nameKey: 'colors.orangeFury', color: '#FF6600' },
  { nameKey: 'colors.purpleDream', color: '#9B59B6' },
  { nameKey: 'colors.goldenHour', color: '#F39C12' },
  { nameKey: 'colors.arcticSilver', color: '#95A5A6' },
  { nameKey: 'colors.midnightBlue', color: '#34495E' },
  { nameKey: 'colors.pinkBlossom', color: '#FF69B4' },
  { nameKey: 'colors.electricTeal', color: '#00CED1' },
  { nameKey: 'colors.sunsetOrange', color: '#FF4500' },
];

export const ColorPicker: React.FC<ColorPickerProps> = ({ selectedColor, onColorSelect }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const selectedPreset = PRESET_COLORS.find((c) => c.color === selectedColor);

  const handleSelect = (color: string) => {
    onColorSelect(color);
    setIsOpen(false);
  };

  return (
    <View>
      <Text style={styles.label}>{t('settings.accentColor')}</Text>

      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setIsOpen(true)}
        activeOpacity={0.7}
      >
        <View style={styles.dropdownContent}>
          <View style={[styles.swatch, { backgroundColor: selectedColor }]} />
          <Text style={styles.selectedText}>
            {selectedPreset ? t(selectedPreset.nameKey) : t('common.custom')}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={16} color={COLORS.textMuted} />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setIsOpen(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('settings.selectColor')}</Text>
              <TouchableOpacity onPress={() => setIsOpen(false)}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {PRESET_COLORS.map((preset) => {
                const isSelected = selectedColor === preset.color;
                return (
                  <TouchableOpacity
                    key={preset.color}
                    style={[styles.option, isSelected && styles.optionSelected]}
                    onPress={() => handleSelect(preset.color)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.swatch, { backgroundColor: preset.color }]} />
                    <Text
                      style={[styles.optionText, isSelected && styles.optionTextSelected]}
                    >
                      {t(preset.nameKey)}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={16} color={preset.color} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  dropdownContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: RADIUS.sm,
    marginRight: SPACING.sm,
  },
  selectedText: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: COLORS.text,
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
    maxHeight: '70%',
    overflow: 'hidden',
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
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
