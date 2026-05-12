import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { FrameAnalysis, getOverlayColor } from "../lib/document-detect";
import { colors, radii, spacing } from "../theme/tokens";

interface Props {
  analysis: FrameAnalysis;
  previewWidth: number;
  previewHeight: number;
}

export default function DocumentOverlay({
  analysis,
  previewWidth,
  previewHeight,
}: Props) {
  const color = getOverlayColor(analysis);

  const statusText = analysis.readyToCapture
    ? "Giữ yên - Đang chụp..."
    : analysis.stable
    ? "Gần đúng vị trí..."
    : analysis.detected
    ? "Đang phát hiện tài liệu..."
    : "Hướng camera vào tài liệu";

  const statusBg = analysis.readyToCapture
    ? colors.success
    : analysis.stable
    ? colors.warning
    : "rgba(0,0,0,0.5)";

  return (
    <View style={[styles.container, { width: previewWidth, height: previewHeight }]}>
      {analysis.quad && (
        <View
          style={[
            styles.quadOverlay,
            {
              left: analysis.quad[0][0] * previewWidth,
              top: analysis.quad[0][1] * previewHeight,
              width:
                (analysis.quad[1][0] - analysis.quad[0][0]) * previewWidth,
              height:
                (analysis.quad[3][1] - analysis.quad[0][1]) * previewHeight,
              borderColor: color,
            },
          ]}
        />
      )}

      <View style={[styles.statusBar, { backgroundColor: statusBg }]}>
        <Text style={styles.statusText}>{statusText}</Text>
        {analysis.detected && (
          <Text style={styles.confidenceText}>
            {Math.round(analysis.confidence * 100)}%
          </Text>
        )}
      </View>

      {analysis.readyToCapture && <View style={styles.flashOverlay} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  quadOverlay: {
    position: "absolute",
    borderWidth: 3,
    borderRadius: radii.sm,
    backgroundColor: "transparent",
  },
  statusBar: {
    position: "absolute",
    bottom: 100,
    left: spacing.s4,
    right: spacing.s4,
    alignItems: "center",
    paddingVertical: spacing.s3,
    borderRadius: radii.md,
  },
  statusText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  confidenceText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    marginTop: spacing.s1,
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
});
