import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { MIN_TOUCH_TARGET } from '@/constants/tokens';
import { useTheme } from '@/context/ThemeContext';

interface FormFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  isPassword?: boolean;
}

export function FormField({ label, isPassword = false, ...inputProps }: FormFieldProps) {
  const { colors, fonts, radii, spacing } = useTheme();
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text
        style={{
          color: colors.text,
          fontFamily: fonts.bodyMedium,
          fontSize: 14,
          marginBottom: spacing.xs,
        }}
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.inputBackground,
            borderColor: colors.border,
            borderRadius: radii.md,
          },
        ]}
      >
        <TextInput
          placeholderTextColor={colors.placeholder}
          secureTextEntry={isPassword ? hidden : false}
          style={[
            styles.input,
            {
              color: colors.text,
              fontFamily: fonts.body,
              paddingHorizontal: spacing.md,
            },
          ]}
          {...inputProps}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={({ pressed }) => [
              styles.togglePassword,
              {
                paddingHorizontal: spacing.md,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.primary, fontFamily: fonts.bodyBold, fontSize: 13 }}>
              {hidden ? 'Show' : 'Hide'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
}: PrimaryButtonProps) {
  const { colors, fonts, radii } = useTheme();
  const isDisabled = disabled || loading;

  const backgroundColor =
    variant === 'primary' ? colors.primary : colors.surfaceMuted;
  const textColor =
    variant === 'primary' ? colors.primaryText : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderRadius: radii.md,
          borderColor: variant === 'secondary' ? colors.border : 'transparent',
          borderWidth: variant === 'secondary' ? 1 : 0,
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.buttonText, { color: textColor, fontFamily: fonts.bodyBold }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

export function StatusBanner({
  message,
  tone = 'error',
}: {
  message: string;
  tone?: 'error' | 'success' | 'info';
}) {
  const { colors, fonts, radii, spacing } = useTheme();

  const backgroundColor =
    tone === 'error'
      ? colors.dangerSoft
      : tone === 'success'
        ? colors.successSoft
        : colors.accentSoft;

  const textColor =
    tone === 'error'
      ? colors.danger
      : tone === 'success'
        ? colors.success
        : colors.accent;

  return (
    <View
      style={{
        backgroundColor,
        borderColor: textColor,
        borderWidth: 1,
        borderRadius: radii.md,
        padding: spacing.md,
        marginBottom: spacing.md,
      }}
    >
      <Text style={{ color: textColor, fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 20 }}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: MIN_TOUCH_TARGET + 4,
  },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET + 4,
    fontSize: 15,
  },
  togglePassword: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET + 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    minHeight: MIN_TOUCH_TARGET + 4,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  buttonText: {
    fontSize: 16,
  },
});
