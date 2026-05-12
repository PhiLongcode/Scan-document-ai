import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, radii, shadows, typography } from "../theme/tokens";

interface Props {
  total: number;
  done: number;
  failed: number;
  uploading: boolean;
}

export default function BatchProgressBar({
  total,
  done,
  failed,
  uploading,
}: Props) {
  if (total === 0) return null;

  const donePct = total > 0 ? (done / total) * 100 : 0;
  const failedPct = total > 0 ? (failed / total) * 100 : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {uploading ? "Đang upload..." : "Tiến trình"}
        </Text>
        <Text style={styles.stats}>
          {done}/{total} hoàn thành
          {failed > 0 && ` · ${failed} lỗi`}
        </Text>
      </View>

      <View style={styles.barBg}>
        <View style={[styles.barDone, { width: `${donePct}%` }]} />
        <View
          style={[
            styles.barFailed,
            { width: `${failedPct}%`, left: `${donePct}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.s4,
    backgroundColor: colors.bgCard,
    borderRadius: radii.md,
    marginBottom: spacing.s2,
    ...shadows.card,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.s2,
  },
  title: {
    ...typography.labelHeading,
    color: colors.textPrimary,
  },
  stats: {
    ...typography.body,
    color: colors.textSecondary,
  },
  barBg: {
    height: 6,
    backgroundColor: colors.bgPage,
    borderRadius: 3,
    overflow: "hidden",
  },
  barDone: {
    position: "absolute",
    top: 0,
    left: 0,
    height: 6,
    backgroundColor: colors.success,
    borderRadius: 3,
  },
  barFailed: {
    position: "absolute",
    top: 0,
    height: 6,
    backgroundColor: colors.danger,
    borderRadius: 3,
  },
});
