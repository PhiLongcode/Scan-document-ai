import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { colors, spacing, radii, shadows, typography } from "../theme/tokens";

interface Props {
  title?: string;
  children: React.ReactNode;
  style?: ViewStyle;
  showDivider?: boolean;
}

export default function Card({ title, children, style, showDivider = false }: Props) {
  return (
    <View style={[styles.container, style]}>
      {title && (
        <>
          <Text style={styles.title}>{title}</Text>
          {showDivider && <View style={styles.divider} />}
        </>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.lg,
    padding: spacing.s5,
    ...shadows.card,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.textHeading,
    marginBottom: spacing.s3,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: spacing.s3,
  },
});
