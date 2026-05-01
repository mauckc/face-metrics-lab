import type { FaceMetric, MetricContext } from "../vision/landmarkTypes";
import { LANDMARKS } from "../vision/landmarkTypes";
import { distance2D, formatRatio, getLandmark, safeDivide } from "./geometry";

function eyeOpenness(
  landmarks: MetricContext["landmarks"],
  landmarkIds: [number, number, number, number],
  id: string,
  label: string,
): FaceMetric {
  const [outerId, innerId, upperId, lowerId] = landmarkIds;
  const outer = getLandmark(landmarks, outerId);
  const inner = getLandmark(landmarks, innerId);
  const upper = getLandmark(landmarks, upperId);
  const lower = getLandmark(landmarks, lowerId);
  const value = outer && inner && upper && lower ? safeDivide(distance2D(upper, lower), distance2D(outer, inner)) : null;

  return {
    id,
    label,
    value,
    displayValue: formatRatio(value),
    normalized: value === null ? null : Math.min(value / 0.35, 1),
    baselineMode: "percent-change",
    category: "raw-geometry",
    landmarksUsed: landmarkIds,
    description: "Eye vertical opening divided by eye width.",
  };
}

export function leftEyeOpenness({ landmarks }: MetricContext): FaceMetric {
  return eyeOpenness(
    landmarks,
    [LANDMARKS.eyes.leftOuter, LANDMARKS.eyes.leftInner, LANDMARKS.eyes.leftUpper, LANDMARKS.eyes.leftLower],
    "left-eye-openness",
    "Left eye openness",
  );
}

export function rightEyeOpenness({ landmarks }: MetricContext): FaceMetric {
  return eyeOpenness(
    landmarks,
    [LANDMARKS.eyes.rightOuter, LANDMARKS.eyes.rightInner, LANDMARKS.eyes.rightUpper, LANDMARKS.eyes.rightLower],
    "right-eye-openness",
    "Right eye openness",
  );
}

export function blinkEstimate(context: MetricContext): FaceMetric {
  const left = leftEyeOpenness(context).value;
  const right = rightEyeOpenness(context).value;
  const isBlink = left !== null && right !== null ? left < context.blinkThreshold && right < context.blinkThreshold : null;

  return {
    id: "blink-estimate",
    label: "Blink estimate",
    value: isBlink === null ? null : Number(isBlink),
    displayValue: isBlink === null ? "n/a" : isBlink ? "Likely blink" : "Open",
    normalized: isBlink === null ? null : Number(isBlink),
    baselineMode: "none",
    category: "interpreted-state",
    landmarksUsed: [
      LANDMARKS.eyes.leftOuter,
      LANDMARKS.eyes.leftInner,
      LANDMARKS.eyes.leftUpper,
      LANDMARKS.eyes.leftLower,
      LANDMARKS.eyes.rightOuter,
      LANDMARKS.eyes.rightInner,
      LANDMARKS.eyes.rightUpper,
      LANDMARKS.eyes.rightLower,
    ],
    description: `Flags a likely blink when both eye openness values are below ${context.blinkThreshold.toFixed(2)}.`,
  };
}
