import type { FaceMetric, MetricContext } from "../vision/landmarkTypes";
import { LANDMARKS } from "../vision/landmarkTypes";
import { clamp, estimateFaceBounds, formatPercent, safeDivide } from "./geometry";

const SYMMETRY_PAIRS: Array<[number, number]> = [
  [33, 263],
  [61, 291],
  [234, 454],
  [93, 323],
  [132, 361],
];

export function faceAspectRatio({ landmarks }: MetricContext): FaceMetric {
  const bounds = estimateFaceBounds(landmarks);
  const value = bounds ? safeDivide(bounds.height, bounds.width) : null;

  return {
    id: "face-aspect-ratio",
    label: "Face aspect ratio",
    value,
    displayValue: value === null ? "n/a" : value.toFixed(2),
    normalized: value === null ? null : clamp((value - 1) / 0.8),
    baselineMode: "percent-change",
    category: "raw-geometry",
    landmarksUsed: [LANDMARKS.face.forehead, LANDMARKS.face.chin, LANDMARKS.face.leftCheek, LANDMARKS.face.rightCheek],
    description: "Estimated face height divided by estimated face width.",
  };
}

export function horizontalSymmetryScore({ landmarks }: MetricContext): FaceMetric {
  const bounds = estimateFaceBounds(landmarks);
  if (!bounds) {
    return {
      id: "horizontal-symmetry-score",
      label: "Horizontal symmetry score",
      value: null,
      displayValue: "n/a",
      normalized: null,
      baselineMode: "none",
      category: "experimental",
      landmarksUsed: SYMMETRY_PAIRS.flat(),
      description: "Experimental comparison of left/right distances from an estimated vertical midline.",
    };
  }

  const midlineX = bounds.minX + bounds.width / 2;
  const deltas = SYMMETRY_PAIRS.flatMap(([leftId, rightId]) => {
    const left = landmarks[leftId];
    const right = landmarks[rightId];
    if (!left || !right) {
      return [];
    }

    const leftDistance = Math.abs(midlineX - left.x);
    const rightDistance = Math.abs(right.x - midlineX);
    return [Math.abs(leftDistance - rightDistance)];
  });

  const averageDelta = deltas.length > 0 ? deltas.reduce((sum, value) => sum + value, 0) / deltas.length : null;
  const value = averageDelta === null ? null : clamp(1 - averageDelta / Math.max(bounds.width / 2, 1e-8));

  return {
    id: "horizontal-symmetry-score",
    label: "Horizontal symmetry score",
    value,
    displayValue: formatPercent(value),
    normalized: value,
    baselineMode: "none",
    category: "experimental",
    landmarksUsed: SYMMETRY_PAIRS.flat(),
    description: "Experimental comparison of left/right landmark distances from an estimated vertical midline.",
  };
}
