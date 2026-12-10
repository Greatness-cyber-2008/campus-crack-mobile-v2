import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField, PrimaryButton, StatusBanner } from '@/components/FormControls';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { MIN_TOUCH_TARGET } from '@/constants/tokens';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { enforceDeviceLimit, isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function LoginScreen() {
  const { colors, fonts, spacing } = useTheme();
  const { authNotice, clearAuthNotice } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    clearAuthNotice();
    setErrorMessage(null);

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Supabase environment variables are not configured. Copy .env.example to .env and restart Expo.'
      );
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      try {
        await enforceDeviceLimit();
      } catch (limitErr) {
        await supabase.auth.signOut({ scope: 'local' });
        const msg =
          limitErr instanceof Error
            ? limitErr.message
            : 'Could not verify device limit. Please try again.';
        setErrorMessage(msg);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to sign in right now. Please check your connection and try again.';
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
          Welcome back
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
          Sign in to continue your exam prep.
        </Text>

        {authNotice ? <StatusBanner message={authNotice} tone="info" /> : null}
        {errorMessage ? <StatusBanner message={errorMessage} tone="error" /> : null}

        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@university.edu.ng"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="next"
        />

        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          isPassword
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={handleLogin}
        />

        <View style={styles.forgotRow}>
          <Link href="/(auth)/forgot-password" asChild>
            <Pressable style={styles.linkTouchTarget} accessibilityRole="link">
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyMedium, fontSize: 14 }}>
                Forgot password?
              </Text>
            </Pressable>
          </Link>
        </View>

        <View style={{ marginTop: spacing.sm }}>
          <PrimaryButton title="Sign in" onPress={handleLogin} loading={loading} />
        </View>

        <View style={[styles.footerRow, { marginTop: spacing.lg }]}>
          <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 14 }}>
            New to CampusCrack?{' '}
          </Text>
          <Link href="/(auth)/signup" asChild>
            <Pressable style={styles.linkTouchTarget} accessibilityRole="link">
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyBold, fontSize: 14 }}>
                Create account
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
  forgotRow: {
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkTouchTarget: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
