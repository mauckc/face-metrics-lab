import type { FaceMetric, MetricContext } from "../vision/landmarkTypes";
import { LANDMARKS } from "../vision/landmarkTypes";
import { angleDegrees, clamp, estimateFaceCenter, formatDegrees, formatPercent, midpoint2D } from "./geometry";

export function headRollEstimate({ landmarks }: MetricContext): FaceMetric {
  const leftOuter = landmarks[LANDMARKS.eyes.leftOuter];
  const leftInner = landmarks[LANDMARKS.eyes.leftInner];
  const rightInner = landmarks[LANDMARKS.eyes.rightInner];
  const rightOuter = landmarks[LANDMARKS.eyes.rightOuter];

  const value =
    leftOuter && leftInner && rightInner && rightOuter
      ? angleDegrees(midpoint2D(leftOuter, leftInner), midpoint2D(rightInner, rightOuter))
      : null;

  return {
    id: "head-roll-estimate",
    label: "Head roll estimate",
    value,
    displayValue: formatDegrees(value),
    normalized: value === null ? null : clamp(1 - Math.abs(value) / 45),
    baselineMode: "none",
    category: "raw-geometry",
    landmarksUsed: [LANDMARKS.eyes.leftOuter, LANDMARKS.eyes.leftInner, LANDMARKS.eyes.rightInner, LANDMARKS.eyes.rightOuter],
    description: "Roll angle estimated from the line between left and right eye centers.",
  };
}

export function faceCenteredScore({ landmarks }: MetricContext): FaceMetric {
  const center = estimateFaceCenter(landmarks);
  const distanceFromCanvasCenter = center ? Math.hypot(center.x - 0.5, center.y - 0.5) : null;
  const value = distanceFromCanvasCenter === null ? null : clamp(1 - distanceFromCanvasCenter / 0.5);

  return {
    id: "face-centered-score",
    label: "Face centered score",
    value,
    displayValue: formatPercent(value),
    normalized: value,
    baselineMode: "none",
    category: "raw-geometry",
    landmarksUsed: [LANDMARKS.face.forehead, LANDMARKS.face.chin, LANDMARKS.face.leftCheek, LANDMARKS.face.rightCheek],
    description: "Estimated face center compared with the video center.",
  };
}
