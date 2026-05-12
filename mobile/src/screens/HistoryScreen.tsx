import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { RefreshCw, AlertCircle } from "lucide-react-native";
import { fetchSubmissions } from "../lib/api";
import StatusBadge from "../components/StatusBadge";
import { Submission } from "../types";
import { colors, spacing, radii, shadows, typography } from "../theme/tokens";

export default function HistoryScreen() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const data = await fetchSubmissions(100);
      setSubmissions(data);
    } catch (err: any) {
      setError(err?.message ?? "Không thể kết nối server");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Lịch sử</Text>
          <Text style={styles.subtitle}>{submissions.length} bài nộp</Text>
        </View>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <AlertCircle size={18} color={colors.danger} strokeWidth={2} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={refresh} style={styles.retryBtn}>
            <RefreshCw size={14} color={colors.primary} strokeWidth={2} />
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={submissions}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardId} numberOfLines={1}>
                #{item.id.slice(0, 8)}
              </Text>
              <StatusBadge status={item.status} />
            </View>

            {item.extracted_data && (
              <View style={styles.dataPreview}>
                {Object.entries(item.extracted_data)
                  .slice(0, 3)
                  .map(([field, val], idx) => (
                    <View key={idx} style={styles.dataRow}>
                      <Text style={styles.dataKey}>{field}</Text>
                      <Text style={styles.dataValue} numberOfLines={1}>{val}</Text>
                    </View>
                  ))}
                {Object.keys(item.extracted_data).length > 3 && (
                  <Text style={styles.moreData}>
                    +{Object.keys(item.extracted_data).length - 3} trường khác
                  </Text>
                )}
              </View>
            )}

            {item.validation_warnings?.length > 0 && (
              <View style={styles.warningsBox}>
                <AlertCircle size={14} color={colors.warning} strokeWidth={2} />
                <View style={styles.warningsList}>
                  {item.validation_warnings.slice(0, 2).map((w, idx) => (
                    <Text key={`w-${idx}`} style={styles.warningText}>{w}</Text>
                  ))}
                </View>
              </View>
            )}

            <Text style={styles.cardTime}>
              {new Date(item.created_at).toLocaleString("vi-VN")}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          !error ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Chưa có bài nộp nào</Text>
              <Text style={styles.emptyText}>
                Chụp và upload ảnh để bắt đầu.
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPage,
  },
  header: {
    paddingHorizontal: spacing.s4,
    paddingTop: 56,
    paddingBottom: spacing.s3,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.textHeading,
  },
  subtitle: {
    ...typography.statLabel,
    color: colors.textSecondary,
    marginTop: 2,
  },
  errorBox: {
    backgroundColor: colors.dangerLight,
    marginHorizontal: spacing.s4,
    marginTop: spacing.s3,
    borderRadius: radii.md,
    padding: spacing.s4,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.s2,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    flex: 1,
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.bgCard,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s2,
  },
  retryText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  list: {
    paddingHorizontal: spacing.s4,
    paddingBottom: 100,
    paddingTop: spacing.s3,
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.lg,
    padding: spacing.s4,
    marginBottom: spacing.s2,
    ...shadows.card,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardId: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "monospace",
  },
  dataPreview: {
    marginTop: spacing.s3,
    backgroundColor: colors.bgPage,
    borderRadius: radii.sm,
    padding: spacing.s3,
    gap: spacing.s2,
  },
  dataRow: {
    flexDirection: "row",
  },
  dataKey: {
    ...typography.bodyBold,
    color: colors.textSecondary,
    width: 100,
  },
  dataValue: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  moreData: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: spacing.s1,
  },
  warningsBox: {
    marginTop: spacing.s2,
    backgroundColor: `${colors.warning}10`,
    borderRadius: radii.sm,
    padding: spacing.s2,
    flexDirection: "row",
    gap: spacing.s2,
    alignItems: "flex-start",
  },
  warningsList: {
    flex: 1,
  },
  warningText: {
    color: colors.warning,
    fontSize: 12,
    lineHeight: 18,
  },
  cardTime: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: spacing.s2,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    ...typography.labelHeading,
    color: colors.textPrimary,
    marginBottom: spacing.s2,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
});
