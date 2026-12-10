import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField, PrimaryButton, StatusBanner } from '@/components/FormControls';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { MIN_TOUCH_TARGET } from '@/constants/tokens';
import { useTheme } from '@/context/ThemeContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function ForgotPasswordScreen() {
  const { colors, fonts, spacing } = useTheme();

  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleResetRequest = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Supabase environment variables are not configured. Copy .env.example to .env and restart Expo.'
      );
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: 'campuscrack://update-password',
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setSuccessMessage(
        'If an account exists for that email, we sent a password reset link. Open the link on this device to set a new password.'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to send reset email right now. Please try again.';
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
          Reset password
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
          Enter your email and we will send you a link to choose a new password.
        </Text>

        {errorMessage ? <StatusBanner message={errorMessage} tone="error" /> : null}
        {successMessage ? <StatusBanner message={successMessage} tone="success" /> : null}

        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@university.edu.ng"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="done"
          onSubmitEditing={handleResetRequest}
        />

        <View style={{ marginTop: spacing.sm }}>
          <PrimaryButton title="Send reset link" onPress={handleResetRequest} loading={loading} />
        </View>

        <View style={[styles.footerRow, { marginTop: spacing.lg }]}>
          <Link href="/(auth)/login" asChild>
            <Pressable style={styles.linkTouchTarget} accessibilityRole="link">
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyBold, fontSize: 14 }}>
                Back to sign in
              </Text>
            </Pressable>
          </Link>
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
