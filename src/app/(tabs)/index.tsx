import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PrimaryButton, StatusBanner } from '@/components/FormControls';
import { MIN_TOUCH_TARGET } from '@/constants/tokens';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface ProfileRow {
  id: string;
  full_name?: string | null;
  study_streak?: number | null;
  streak_count?: number | null;
  free_generations_left?: number | null;
  free_generations_remaining?: number | null;
  free_generations?: number | null;
}

interface QuestionSetRow {
  id: string;
  title?: string | null;
  course_code?: string | null;
  course_title?: string | null;
  question_count?: number | null;
  created_at?: string | null;
}

function formatDate(iso?: string | null): string {
  if (!iso) return 'Recently';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function DashboardScreen() {
  const { session, signOut } = useAuth();
  const { colors, fonts, radii, spacing } = useTheme();

  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [questionSets, setQuestionSets] = useState<QuestionSetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const userId = session?.user?.id;

  const fetchDashboardData = useCallback(async () => {
    if (!userId) {
      return { profile: null, sets: [] as QuestionSetRow[], error: null as string | null };
    }

    if (!isSupabaseConfigured) {
      return {
        profile: null,
        sets: [] as QuestionSetRow[],
        error: 'Supabase is not configured. Check your .env file.',
      };
    }

    try {
      const [profileRes, setsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle<ProfileRow>(),
        supabase
          .from('question_sets')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(5)
          .returns<QuestionSetRow[]>(),
      ]);

      if (profileRes.error) {
        throw profileRes.error;
      }
      if (setsRes.error) {
        throw setsRes.error;
      }

      return {
        profile: profileRes.data,
        sets: setsRes.data ?? [],
        error: null as string | null,
      };
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load your dashboard right now. Pull down to retry.';
      return { profile: null, sets: [] as QuestionSetRow[], error: message };
    }
  }, [userId]);

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage(null);

      const result = await fetchDashboardData();
      if (result.error) {
        setErrorMessage(result.error);
      } else {
        setProfile(result.profile);
        setQuestionSets(result.sets);
      }
      setLoading(false);
      setRefreshing(false);
    },
    [fetchDashboardData]
  );

  useEffect(() => {
    let active = true;
    fetchDashboardData().then((result) => {
      if (!active) return;
      if (result.error) {
        setErrorMessage(result.error);
      } else {
        setProfile(result.profile);
        setQuestionSets(result.sets);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchDashboardData]);

  const displayName =
    profile?.full_name?.trim() ||
    (typeof session?.user?.user_metadata?.full_name === 'string'
      ? session.user.user_metadata.full_name.trim()
      : '') ||
    session?.user?.email?.split('@')[0] ||
    'Student';

  const firstName = displayName.split(' ')[0];
  const studyStreak = profile?.study_streak ?? profile?.streak_count ?? 0;
  const freeGenerations =
    profile?.free_generations_left ??
    profile?.free_generations_remaining ??
    profile?.free_generations ??
    0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingHorizontal: spacing.md,
        paddingTop: spacing.md,
        paddingBottom: spacing.xl,
        flexGrow: 1,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadDashboard(true)}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.greetingRow}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13 }}>
            Welcome back
          </Text>
          <Text
            style={{
              color: colors.text,
              fontFamily: fonts.headlineBold,
              fontSize: 28,
              lineHeight: 34,
            }}
          >
            Hello, {firstName}
          </Text>
        </View>
        <Pressable
          onPress={() => void signOut()}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.signOutButton,
            {
              borderColor: colors.border,
              backgroundColor: colors.surface,
              borderRadius: radii.pill,
              paddingHorizontal: spacing.md,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Text style={{ color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: 13 }}>
            Sign out
          </Text>
        </Pressable>
      </View>

      {errorMessage ? (
        <View style={{ marginTop: spacing.md }}>
          <StatusBanner message={errorMessage} tone="error" />
          <PrimaryButton
            title="Retry"
            onPress={() => void loadDashboard(false)}
            variant="secondary"
          />
        </View>
      ) : null}

      <View style={[styles.statsRow, { marginTop: spacing.lg, gap: spacing.md }]}>
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.md,
            },
          ]}
        >
          <Text style={{ color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13 }}>
            Study streak
          </Text>
          <Text
            style={{
              color: colors.accent,
              fontFamily: fonts.headlineBold,
              fontSize: 28,
              marginTop: spacing.xs,
            }}
          >
            {studyStreak} {studyStreak === 1 ? 'day' : 'days'}
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.md,
            },
          ]}
        >
          <Text style={{ color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13 }}>
            Free generations
          </Text>
          <Text
            style={{
              color: colors.primary,
              fontFamily: fonts.headlineBold,
              fontSize: 28,
              marginTop: spacing.xs,
            }}
          >
            {freeGenerations} left
          </Text>
        </View>
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Text
          style={{
            color: colors.text,
            fontFamily: fonts.headlineBold,
            fontSize: 20,
            marginBottom: spacing.sm,
          }}
        >
          Recent question sets
        </Text>

        {loading && !refreshing ? (
          <View
            style={[
              styles.stateCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.xl,
              },
            ]}
          >
            <ActivityIndicator size="large" color={colors.primary} />
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: fonts.body,
                fontSize: 14,
                marginTop: spacing.sm,
              }}
            >
              Loading your question sets...
            </Text>
          </View>
        ) : questionSets.length === 0 ? (
          <View
            style={[
              styles.stateCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.lg,
              },
            ]}
          >
            <Text style={{ color: colors.text, fontFamily: fonts.headlineBold, fontSize: 18 }}>
              No question sets yet
            </Text>
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: fonts.body,
                fontSize: 14,
                lineHeight: 20,
                textAlign: 'center',
                marginTop: spacing.xs,
              }}
            >
              Your 5 most recent practice sets will appear here once you generate them on CampusCrack.
            </Text>
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {questionSets.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.setCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                    padding: spacing.md,
                  },
                ]}
              >
                <View style={styles.setHeader}>
                  <Text
                    numberOfLines={1}
                    style={{
                      flex: 1,
                      color: colors.text,
                      fontFamily: fonts.bodyBold,
                      fontSize: 15,
                    }}
                  >
                    {item.title || 'Untitled Question Set'}
                  </Text>
                  {item.course_code ? (
                    <View
                      style={{
                        backgroundColor: colors.accentSoft,
                        borderRadius: radii.pill,
                        paddingHorizontal: spacing.sm,
                        paddingVertical: 2,
                        marginLeft: spacing.sm,
                      }}
                    >
                      <Text
                        style={{
                          color: colors.accent,
                          fontFamily: fonts.bodyBold,
                          fontSize: 11,
                        }}
                      >
                        {item.course_code}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={[styles.setMeta, { marginTop: spacing.xs }]}>
                  <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 13 }}>
                    {typeof item.question_count === 'number'
                      ? `${item.question_count} questions`
                      : item.course_title || 'Practice set'}
                  </Text>
                  <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 13 }}>
                    {formatDate(item.created_at)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  signOutButton: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  statsRow: {
    flexDirection: 'row',
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
  },
  stateCard: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setCard: {
    borderWidth: 1,
  },
  setHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  setMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
