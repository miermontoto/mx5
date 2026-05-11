import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants';
import { useSettings } from '../contexts/SettingsContext';

interface InputProps {
  // contenido controlado: si se pasan onPress, se renderiza como TouchableOpacity
  // y children se usa para componer label/icon/text. Si no, se renderiza un TextInput
  // con los inputProps recibidos.
  children?: React.ReactNode;
  onPress?: () => void;
  focused?: boolean;
  multiline?: boolean;
  style?: ViewStyle;
  // si se pasa, se renderiza un TextInput con estos props
  inputProps?: TextInputProps;
  // adornos opcionales
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  unit?: string;
}

export const Input: React.FC<InputProps> = ({
  children,
  onPress,
  focused,
  multiline,
  style,
  inputProps,
  leadingIcon,
  trailingIcon,
  unit,
}) => {
  const { settings } = useSettings();
  const Container: any = onPress ? TouchableOpacity : View;

  const containerStyle = [
    styles.container,
    multiline && styles.containerMultiline,
    focused && { borderColor: settings.accentColor },
    style,
  ];

  const contentStyle = [
    styles.content,
    multiline && styles.contentMultiline,
  ];

  return (
    <Container
      style={containerStyle}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={contentStyle}>
        {leadingIcon && <View style={styles.leading}>{leadingIcon}</View>}
        {inputProps ? (
          <TextInput
            placeholderTextColor={COLORS.textDim}
            selectionColor={settings.accentColor}
            {...inputProps}
            style={[
              multiline ? styles.textArea : styles.input,
              inputProps.style as any,
            ]}
          />
        ) : (
          children
        )}
        {unit && <Text style={styles.unit}>{unit}</Text>}
        {trailingIcon && <View style={styles.trailing}>{trailingIcon}</View>}
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
  },
  containerMultiline: {
    minHeight: 96,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    minHeight: 44,
  },
  contentMultiline: {
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
  },
  leading: {
    marginRight: SPACING.sm,
  },
  trailing: {
    marginLeft: SPACING.sm,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.mono,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: SPACING.sm,
  },
  textArea: {
    flex: 1,
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  unit: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
