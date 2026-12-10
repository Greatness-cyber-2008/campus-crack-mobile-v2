import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField, PrimaryButton, StatusBanner } from '@/components/FormControls';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { MIN_TOUCH_TARGET } from '@/constants/tokens';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';

export default function UpdatePasswordScreen() {
  const { colors, fonts, spacing } = useTheme();
  const { session, setRecoveryFlow } = useAuth();
  const router = useRouter();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!session) {
      setErrorMessage(
        'Your reset link is missing or expired. Please request a new password reset link.'
      );
      return;
    }

    if (password.length < 6) {
      setErrorMessage('New password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setSuccessMessage('Password updated! Taking you to your dashboard...');
      setRecoveryFlow(false);
      router.replace('/(tabs)');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not update your password. Please try again.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer keyboardAware>
      <View style={styles.topBar}>
        <Text style={{ color: colors.primary, fontFamily: fonts.headlineBold, fontSize: 22 }}>
          CampusCrack
        </Text>
        <ThemeToggleButton />
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <Text
          style={{
            color: colors.text,
            fontFamily: fonts.headlineBold,
            fontSize: 30,
            lineHeight: 36,
          }}
        >
          Set new password
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: fonts.body,
            fontSize: 15,
            lineHeight: 22,
            marginTop: spacing.xs,
            marginBottom: spacing.lg,
          }}
        >
          Choose a strong password for your CampusCrack account.
        </Text>

        {errorMessage ? <StatusBanner message={errorMessage} tone="error" /> : null}
        {successMessage ? <StatusBanner message={successMessage} tone="success" /> : null}

        <FormField
          label="New password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
        />

        <FormField
          label="Confirm new password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter your new password"
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleUpdatePassword}
        />

        <View style={{ marginTop: spacing.sm }}>
          <PrimaryButton title="Update password" onPress={handleUpdatePassword} loading={loading} />
        </View>

        <View style={[styles.footerRow, { marginTop: spacing.lg }]}>
          <Pressable
            onPress={() => {
              setRecoveryFlow(false);
              router.replace('/(auth)/login');
            }}
            style={styles.linkTouchTarget}
            accessibilityRole="link"
          >
            <Text style={{ color: colors.primary, fontFamily: fonts.bodyBold, fontSize: 14 }}>
              Back to sign in
            </Text>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkTouchTarget: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
});
