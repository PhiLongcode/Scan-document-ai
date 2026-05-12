import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { colors, spacing, radii, typography } from "../theme/tokens";

type Variant = "blue" | "green" | "red";

interface Props {
  value: string | number;
  label: string;
  variant: Variant;
  style?: ViewStyle;
}

const variantColors: Record<Variant, { bg: string; text: string }> = {
  blue: { bg: colors.primaryLight, text: colors.primary },
  green: { bg: colors.successLight, text: colors.success },
  red: { bg: colors.dangerLight, text: colors.danger },
};

export default function StatCard({ value, label, variant, style }: Props) {
  const c = variantColors[variant];
  return (
    <View style={[styles.container, { backgroundColor: c.bg }, style]}>
      <Text style={[styles.value, { color: c.text }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: radii.md,
    padding: spacing.s4,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 80,
  },
  value: {
    ...typography.statLarge,
  },
  label: {
    ...typography.statLabel,
    color: colors.textSecondary,
    marginTop: spacing.s1,
    textAlign: "center",
  },
});
