/**
 * Client-side document detection helpers.
 *
 * For real-time auto-capture we use a simple heuristic on the camera preview:
 * the backend's /v1/tools/detect-document endpoint does the heavy OpenCV work.
 *
 * The flow:
 * 1. User points camera at document
 * 2. We periodically capture a low-res snapshot and send to backend
 * 3. Backend returns quad corners + confidence
 * 4. If confidence >= threshold for N consecutive frames -> auto-capture full-res
 */

import { DetectDocumentResult } from "../types";

const TEMPLATE_ASPECT_RATIO = 210 / 297; // A4 portrait (w/h)
const STABILITY_FRAMES = 4;
const CONFIDENCE_THRESHOLD = 0.65;
const ASPECT_TOLERANCE = 0.15;

interface StabilityState {
  stableCount: number;
  lastQuad: [number, number][] | null;
}

const state: StabilityState = {
  stableCount: 0,
  lastQuad: null,
};

export function resetStability() {
  state.stableCount = 0;
  state.lastQuad = null;
}

function quadDistance(
  a: [number, number][],
  b: [number, number][]
): number {
  if (a.length !== 4 || b.length !== 4) return Infinity;
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    const dx = a[i][0] - b[i][0];
    const dy = a[i][1] - b[i][1];
    sum += Math.sqrt(dx * dx + dy * dy);
  }
  return sum / 4;
}

function quadAspectRatio(quad: [number, number][]): number {
  if (quad.length !== 4) return 0;
  const topWidth = Math.sqrt(
    (quad[1][0] - quad[0][0]) ** 2 + (quad[1][1] - quad[0][1]) ** 2
  );
  const leftHeight = Math.sqrt(
    (quad[3][0] - quad[0][0]) ** 2 + (quad[3][1] - quad[0][1]) ** 2
  );
  return leftHeight > 0 ? topWidth / leftHeight : 0;
}

export interface FrameAnalysis {
  detected: boolean;
  stable: boolean;
  readyToCapture: boolean;
  confidence: number;
  stableCount: number;
  quad: [number, number][] | null;
  aspectMatch: boolean;
}

export function analyzeFrame(
  result: DetectDocumentResult | null
): FrameAnalysis {
  if (!result || result.confidence < CONFIDENCE_THRESHOLD) {
    state.stableCount = 0;
    state.lastQuad = null;
    return {
      detected: false,
      stable: false,
      readyToCapture: false,
      confidence: result?.confidence ?? 0,
      stableCount: 0,
      quad: null,
      aspectMatch: false,
    };
  }

  const aspectRatio = quadAspectRatio(result.quad);
  const aspectMatch =
    Math.abs(aspectRatio - TEMPLATE_ASPECT_RATIO) < ASPECT_TOLERANCE;

  if (state.lastQuad && quadDistance(state.lastQuad, result.quad) < 0.03) {
    state.stableCount++;
  } else {
    state.stableCount = 1;
  }
  state.lastQuad = result.quad;

  const stable = state.stableCount >= STABILITY_FRAMES;
  const readyToCapture = stable && aspectMatch;

  return {
    detected: true,
    stable,
    readyToCapture,
    confidence: result.confidence,
    stableCount: state.stableCount,
    quad: result.quad,
    aspectMatch,
  };
}

export function getOverlayColor(analysis: FrameAnalysis): string {
  if (!analysis.detected) return "transparent";
  if (analysis.readyToCapture) return "rgba(0, 200, 83, 0.6)";
  if (analysis.stable) return "rgba(255, 193, 7, 0.6)";
  return "rgba(33, 150, 243, 0.4)";
}
