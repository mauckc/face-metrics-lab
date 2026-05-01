import type { FaceMetric, MetricContext } from "../vision/landmarkTypes";
import { LANDMARKS } from "../vision/landmarkTypes";
import { distance2D, estimateFaceBounds, formatRatio, getLandmark, safeDivide } from "./geometry";

export function mouthOpenRatio({ landmarks }: MetricContext): FaceMetric {
  const upper = getLandmark(landmarks, LANDMARKS.mouth.upperInnerLip);
  const lower = getLandmark(landmarks, LANDMARKS.mouth.lowerInnerLip);
  const left = getLandmark(landmarks, LANDMARKS.mouth.leftCorner);
  const right = getLandmark(landmarks, LANDMARKS.mouth.rightCorner);
  const value = upper && lower && left && right ? safeDivide(distance2D(upper, lower), distance2D(left, right)) : null;

  return {
    id: "mouth-open-ratio",
    label: "Mouth open ratio",
    value,
    displayValue: formatRatio(value),
    normalized: value === null ? null : Math.min(value / 0.6, 1),
    baselineMode: "percent-change",
    category: "raw-geometry",
    landmarksUsed: [
      LANDMARKS.mouth.upperInnerLip,
      LANDMARKS.mouth.lowerInnerLip,
      LANDMARKS.mouth.leftCorner,
      LANDMARKS.mouth.rightCorner,
    ],
    description: "Inner-lip opening divided by mouth width.",
  };
}

export function smileWidthRatio({ landmarks }: MetricContext): FaceMetric {
  const left = getLandmark(landmarks, LANDMARKS.mouth.leftCorner);
  const right = getLandmark(landmarks, LANDMARKS.mouth.rightCorner);
  const bounds = estimateFaceBounds(landmarks);
  const value = left && right && bounds ? safeDivide(distance2D(left, right), bounds.width) : null;

  return {
    id: "smile-width-ratio",
    label: "Smile width ratio",
    value,
    displayValue: formatRatio(value),
    normalized: value === null ? null : Math.min(value / 0.55, 1),
    baselineMode: "percent-change",
    category: "raw-geometry",
    landmarksUsed: [LANDMARKS.mouth.leftCorner, LANDMARKS.mouth.rightCorner],
    description: "Mouth width divided by estimated face width.",
  };
}
