import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField, PrimaryButton, StatusBanner } from '@/components/FormControls';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { MIN_TOUCH_TARGET } from '@/constants/tokens';
import { useTheme } from '@/context/ThemeContext';
import { enforceDeviceLimit, isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function SignupScreen() {
  const { colors, fonts, spacing } = useTheme();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Supabase environment variables are not configured. Copy .env.example to .env and restart Expo.'
      );
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session) {
        try {
          await enforceDeviceLimit();
        } catch (limitErr) {
          await supabase.auth.signOut({ scope: 'local' });
          const msg =
            limitErr instanceof Error
              ? limitErr.message
              : 'Could not register this device. Please try signing in.';
          setErrorMessage(msg);
          return;
        }
      } else {
        setSuccessMessage(
          'Account created! Please check your email inbox to confirm your address before signing in.'
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to create your account right now. Please try again.';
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
          Create your account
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
          Start preparing smarter for your university exams.
        </Text>

        {errorMessage ? <StatusBanner message={errorMessage} tone="error" /> : null}
        {successMessage ? <StatusBanner message={successMessage} tone="success" /> : null}

        <FormField
          label="Full name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Adaeze Okafor"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
        />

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
          placeholder="At least 6 characters"
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleSignup}
        />

        <View style={{ marginTop: spacing.sm }}>
          <PrimaryButton title="Create account" onPress={handleSignup} loading={loading} />
        </View>

        <View style={[styles.footerRow, { marginTop: spacing.lg }]}>
          <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 14 }}>
            Already have an account?{' '}
          </Text>
          <Link href="/(auth)/login" asChild>
            <Pressable style={styles.linkTouchTarget} accessibilityRole="link">
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyBold, fontSize: 14 }}>
                Sign in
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
    paddingHorizontal: 4,
  },
});
