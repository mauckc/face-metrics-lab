import type { FaceMetric, MetricContext } from "../vision/landmarkTypes";
import { LANDMARKS } from "../vision/landmarkTypes";
import { clamp, estimateFaceBounds, formatPercent } from "./geometry";

export function faceSizeScore({ landmarks }: MetricContext): FaceMetric {
  const bounds = estimateFaceBounds(landmarks);
  const value = bounds ? clamp(Math.max(bounds.width, bounds.height) / 0.58) : null;

  return {
    id: "face-size-score",
    label: "Face size score",
    value,
    displayValue: formatPercent(value),
    normalized: value,
    baselineMode: "percent-change",
    category: "raw-geometry",
    landmarksUsed: [LANDMARKS.face.forehead, LANDMARKS.face.chin, LANDMARKS.face.leftCheek, LANDMARKS.face.rightCheek],
    description: "Estimated face bounds compared with the video frame.",
  };
}
