import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { Camera, Zap, Hand } from "lucide-react-native";
import { detectDocument } from "../lib/api";
import {
  analyzeFrame,
  resetStability,
  FrameAnalysis,
} from "../lib/document-detect";
import { addToBatch, getBatchStats } from "../lib/batch-store";
import DocumentOverlay from "../components/DocumentOverlay";
import { CaptureMode } from "../types";
import { colors, spacing, radii, shadows, typography } from "../theme/tokens";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const PREVIEW_H = SCREEN_H * 0.65;

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<CaptureMode>("auto");
  const [analysis, setAnalysis] = useState<FrameAnalysis>({
    detected: false,
    stable: false,
    readyToCapture: false,
    confidence: 0,
    stableCount: 0,
    quad: null,
    aspectMatch: false,
  });
  const [batchCount, setBatchCount] = useState(0);
  const [capturing, setCapturing] = useState(false);
  const [detecting, setDetecting] = useState(false);

  const cameraRef = useRef<CameraView>(null);
  const autoDetectTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastCaptureTime = useRef(0);

  useEffect(() => {
    getBatchStats().then((s) => setBatchCount(s.total));
  }, []);

  useEffect(() => {
    if (mode === "auto" && permission?.granted) {
      startAutoDetect();
    }
    return () => stopAutoDetect();
  }, [mode, permission?.granted]);

  function startAutoDetect() {
    stopAutoDetect();
    resetStability();
    autoDetectTimer.current = setInterval(detectFrame, 1200);
  }

  function stopAutoDetect() {
    if (autoDetectTimer.current) {
      clearInterval(autoDetectTimer.current);
      autoDetectTimer.current = null;
    }
  }

  async function detectFrame() {
    if (!cameraRef.current || detecting || capturing) return;
    if (Date.now() - lastCaptureTime.current < 3000) return;

    setDetecting(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.3,
        skipProcessing: true,
      });
      if (!photo) return;

      const result = await detectDocument(photo.uri);
      const frameAnalysis = analyzeFrame(result);
      setAnalysis(frameAnalysis);

      if (frameAnalysis.readyToCapture) {
        await captureHighRes();
      }
    } catch {
      setAnalysis((prev) => ({ ...prev, detected: false }));
    } finally {
      setDetecting(false);
    }
  }

  async function captureHighRes() {
    if (!cameraRef.current || capturing) return;
    const now = Date.now();
    if (now - lastCaptureTime.current < 3000) return;
    lastCaptureTime.current = now;

    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.92,
        skipProcessing: false,
      });
      if (!photo) return;

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await addToBatch(photo.uri);
      const stats = await getBatchStats();
      setBatchCount(stats.total);

      resetStability();
      setAnalysis((prev) => ({
        ...prev,
        readyToCapture: false,
        stable: false,
      }));
    } catch (err: any) {
      Alert.alert("Lỗi chụp", err?.message ?? "Không thể chụp ảnh");
    } finally {
      setCapturing(false);
    }
  }

  const handleManualCapture = useCallback(async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.92,
      });
      if (!photo) return;

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await addToBatch(photo.uri);
      const stats = await getBatchStats();
      setBatchCount(stats.total);
    } catch (err: any) {
      Alert.alert("Lỗi chụp", err?.message ?? "Không thể chụp ảnh");
    } finally {
      setCapturing(false);
    }
  }, [capturing]);

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <View style={styles.permissionCard}>
          <Camera size={48} color={colors.primary} strokeWidth={1.5} />
          <Text style={styles.permissionTitle}>Cần quyền Camera</Text>
          <Text style={styles.permissionDesc}>
            App cần truy cập camera để chụp tài liệu
          </Text>
          <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
            <Text style={styles.permissionBtnText}>Cấp quyền Camera</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView ref={cameraRef} style={styles.camera} facing="back">
          <DocumentOverlay
            analysis={analysis}
            previewWidth={SCREEN_W}
            previewHeight={PREVIEW_H}
          />
        </CameraView>
      </View>

      <View style={styles.controls}>
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === "auto" && styles.modeBtnActive]}
            onPress={() => setMode("auto")}
          >
            <Zap size={14} color={mode === "auto" ? "#fff" : colors.textSecondary} strokeWidth={2} />
            <Text style={[styles.modeBtnText, mode === "auto" && styles.modeBtnTextActive]}>
              Tự động
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === "manual" && styles.modeBtnActive]}
            onPress={() => {
              setMode("manual");
              stopAutoDetect();
            }}
          >
            <Hand size={14} color={mode === "manual" ? "#fff" : colors.textSecondary} strokeWidth={2} />
            <Text style={[styles.modeBtnText, mode === "manual" && styles.modeBtnTextActive]}>
              Thủ công
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.batchBadge}>
            <Text style={styles.batchCount}>{batchCount}</Text>
            <Text style={styles.batchLabel}>ảnh</Text>
          </View>

          {mode === "manual" && (
            <TouchableOpacity
              style={styles.captureBtn}
              onPress={handleManualCapture}
              disabled={capturing}
            >
              {capturing ? (
                <ActivityIndicator color={colors.primary} size="small" />
              ) : (
                <View style={styles.captureBtnInner} />
              )}
            </TouchableOpacity>
          )}

          {mode === "auto" && (
            <View style={styles.autoIndicator}>
              {detecting ? (
                <ActivityIndicator color={colors.primary} size="small" />
              ) : (
                <Text style={styles.autoText}>
                  {analysis.detected ? "Đang theo dõi" : "Tìm tài liệu..."}
                </Text>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  cameraContainer: {
    height: PREVIEW_H,
    overflow: "hidden",
  },
  camera: {
    flex: 1,
  },
  controls: {
    flex: 1,
    backgroundColor: colors.bgPage,
    paddingHorizontal: spacing.s5,
    paddingTop: spacing.s4,
    justifyContent: "space-between",
    paddingBottom: spacing.s8,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    marginTop: -radii.lg,
  },
  modeToggle: {
    flexDirection: "row",
    backgroundColor: colors.bgCard,
    borderRadius: radii.md,
    padding: 3,
    ...shadows.card,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    gap: 6,
  },
  modeBtnActive: {
    backgroundColor: colors.primary,
  },
  modeBtnText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  modeBtnTextActive: {
    color: "#fff",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.s6,
  },
  batchBadge: {
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: radii.md,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s2,
  },
  batchCount: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: "700",
  },
  batchLabel: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bgCard,
    ...shadows.card,
  },
  captureBtnInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
  },
  autoIndicator: {
    alignItems: "center",
    justifyContent: "center",
    height: 72,
  },
  autoText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: colors.bgPage,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.s8,
  },
  permissionCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.lg,
    padding: spacing.s8,
    alignItems: "center",
    ...shadows.card,
    width: "100%",
  },
  permissionTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: "700",
    marginTop: spacing.s4,
    marginBottom: spacing.s2,
  },
  permissionDesc: {
    color: colors.textSecondary,
    fontSize: 15,
    textAlign: "center",
    marginBottom: spacing.s6,
    lineHeight: 22,
  },
  permissionBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.s8,
    paddingVertical: 14,
  },
  permissionBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
