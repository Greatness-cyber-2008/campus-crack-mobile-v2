import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { useTheme } from '@/context/ThemeContext';

interface ComingSoonViewProps {
  title: string;
  description: string;
}

export function ComingSoonView({ title, description }: ComingSoonViewProps) {
  const { colors, fonts, radii, spacing } = useTheme();

  return (
    <ScreenContainer scroll={false} contentStyle={styles.centered}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radii.lg,
            padding: spacing.lg,
          },
        ]}
      >
        <View
          style={[
            styles.badge,
            {
              backgroundColor: colors.accentSoft,
              borderRadius: radii.pill,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xs,
            },
          ]}
        >
          <Text
            style={{
              color: colors.accent,
              fontFamily: fonts.bodyBold,
              fontSize: 12,
              letterSpacing: 0.6,
            }}
          >
            COMING SOON
          </Text>
        </View>
        <Text
          style={[
            styles.title,
            { color: colors.text, fontFamily: fonts.headlineBold, marginTop: spacing.md },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.description,
            { color: colors.textMuted, fontFamily: fonts.body, marginTop: spacing.sm },
          ]}
        >
          {description}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  badge: {
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
});
