import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from "react-native";
import { Upload, Trash2, X } from "lucide-react-native";
import { loadBatchIndex, removeBatchItem, clearCompletedBatch } from "../lib/batch-store";
import { uploadBatch } from "../lib/upload-manager";
import BatchProgressBar from "../components/BatchProgressBar";
import StatusBadge from "../components/StatusBadge";
import { BatchItem } from "../types";
import { colors, spacing, radii, shadows, typography } from "../theme/tokens";

export default function BatchScreen() {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStats, setUploadStats] = useState({ total: 0, done: 0, failed: 0 });

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const batch = await loadBatchIndex();
    setItems(batch.sort((a, b) => b.createdAt - a.createdAt));
    setRefreshing(false);
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  async function handleUploadAll() {
    const queued = items.filter((i) => i.status === "queued");
    if (queued.length === 0) {
      Alert.alert("Không có ảnh mới", "Tất cả ảnh đã được upload rồi.");
      return;
    }
    setUploading(true);
    await uploadBatch((stats) => {
      setUploadStats({ total: stats.total, done: stats.done, failed: stats.failed });
    });
    setUploading(false);
    await refresh();
  }

  async function handleClearDone() {
    Alert.alert(
      "Xoá ảnh đã upload?",
      "Các ảnh đã upload thành công sẽ bị xoá khỏi máy.",
      [
        { text: "Huỷ", style: "cancel" },
        {
          text: "Xoá",
          style: "destructive",
          onPress: async () => {
            await clearCompletedBatch();
            await refresh();
          },
        },
      ]
    );
  }

  async function handleRemoveItem(id: string) {
    await removeBatchItem(id);
    await refresh();
  }

  const queuedCount = items.filter((i) => i.status === "queued").length;
  const doneCount = items.filter((i) => i.status === "done").length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Hàng đợi</Text>
          <Text style={styles.subtitle}>{items.length} ảnh</Text>
        </View>
        <View style={styles.headerActions}>
          {doneCount > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={handleClearDone}>
              <Trash2 size={16} color={colors.textSecondary} strokeWidth={2} />
              <Text style={styles.clearBtnText}>Dọn dẹp</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.content}>
        <BatchProgressBar
          total={uploadStats.total || items.length}
          done={uploadStats.done || doneCount}
          failed={uploadStats.failed || items.filter((i) => i.status === "failed").length}
          uploading={uploading}
        />

        {queuedCount > 0 && (
          <TouchableOpacity
            style={[styles.uploadAllBtn, uploading && styles.uploadAllBtnDisabled]}
            onPress={handleUploadAll}
            disabled={uploading}
          >
            <Upload size={18} color="#fff" strokeWidth={2} />
            <Text style={styles.uploadAllBtnText}>
              {uploading
                ? `Đang upload... (${uploadStats.done}/${uploadStats.total})`
                : `Upload ${queuedCount} ảnh`}
            </Text>
          </TouchableOpacity>
        )}

        <FlatList
          data={items}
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
              <Image source={{ uri: item.uri }} style={styles.thumb} />
              <View style={styles.cardInfo}>
                <Text style={styles.cardId} numberOfLines={1}>
                  {item.id}
                </Text>
                <StatusBadge status={item.status} />
                {item.error && (
                  <Text style={styles.cardError} numberOfLines={1}>
                    {item.error}
                  </Text>
                )}
                <Text style={styles.cardTime}>
                  {new Date(item.createdAt).toLocaleTimeString("vi-VN")}
                </Text>
              </View>
              {item.status !== "uploading" && (
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => handleRemoveItem(item.id)}
                >
                  <X size={16} color={colors.danger} strokeWidth={2.5} />
                </TouchableOpacity>
              )}
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                Chưa có ảnh nào. Quay lại tab Chụp để bắt đầu.
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPage,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  headerActions: {
    flexDirection: "row",
    gap: spacing.s3,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.bgPage,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  clearBtnText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.s4,
    paddingTop: spacing.s3,
  },
  uploadAllBtn: {
    backgroundColor: colors.primary,
    marginVertical: spacing.s2,
    borderRadius: radii.sm,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.s2,
  },
  uploadAllBtnDisabled: {
    opacity: 0.6,
  },
  uploadAllBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  list: {
    paddingBottom: 100,
    paddingTop: spacing.s2,
  },
  card: {
    flexDirection: "row",
    backgroundColor: colors.bgCard,
    borderRadius: radii.md,
    padding: spacing.s3,
    marginBottom: spacing.s2,
    alignItems: "center",
    ...shadows.card,
  },
  thumb: {
    width: 56,
    height: 72,
    borderRadius: radii.sm,
    backgroundColor: colors.bgPage,
  },
  cardInfo: {
    flex: 1,
    marginLeft: spacing.s3,
    gap: 3,
  },
  cardId: {
    color: colors.textSecondary,
    fontSize: 11,
    fontFamily: "monospace",
  },
  cardError: {
    color: colors.danger,
    fontSize: 11,
    marginTop: 2,
  },
  cardTime: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.dangerLight,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
});
