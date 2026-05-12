import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, radii, spacing } from "../theme/tokens";

type Status = "queued" | "uploading" | "done" | "failed" | "received" | "processing" | "completed";

const statusConfig: Record<Status, { bg: string; text: string; label: string }> = {
  queued: { bg: `${colors.warning}18`, text: colors.warning, label: "Chờ upload" },
  uploading: { bg: colors.primaryLight, text: colors.primary, label: "Đang upload" },
  done: { bg: colors.successLight, text: colors.success, label: "Hoàn thành" },
  failed: { bg: colors.dangerLight, text: colors.danger, label: "Lỗi" },
  received: { bg: `${colors.warning}18`, text: colors.warning, label: "Đã nhận" },
  processing: { bg: colors.primaryLight, text: colors.primary, label: "Đang xử lý" },
  completed: { bg: colors.successLight, text: colors.success, label: "Hoàn thành" },
};

interface Props {
  status: Status;
  customLabel?: string;
}

export default function StatusBadge({ status, customLabel }: Props) {
  const config = statusConfig[status] ?? statusConfig.queued;
  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.text }]}>
        {customLabel ?? config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radii.sm,
    paddingHorizontal: spacing.s2 + 2,
    paddingVertical: spacing.s1,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
