import type { FaceMetric, MetricContext, TrackingState } from "../vision/landmarkTypes";
import { blinkEstimate, leftEyeOpenness, rightEyeOpenness } from "./eyes";
import { faceSizeScore } from "./face";
import { faceCenteredScore, headRollEstimate } from "./headPose";
import { mouthOpenRatio, smileWidthRatio } from "./mouth";
import { faceAspectRatio, horizontalSymmetryScore } from "./symmetry";

export function getTrackingState(faceCount: number): TrackingState {
  if (faceCount === 0) {
    return "no-face";
  }

  if (faceCount > 1) {
    return "multiple-uncertain";
  }

  return "tracking";
}

export function calculateFaceMetrics(context: MetricContext): FaceMetric[] {
  if (context.faceCount !== 1 || context.landmarks.length === 0) {
    return [];
  }

  return [
    // Raw geometry metrics are direct ratios, angles, or frame-position measurements.
    mouthOpenRatio(context),
    smileWidthRatio(context),
    leftEyeOpenness(context),
    rightEyeOpenness(context),
    faceAspectRatio(context),
    headRollEstimate(context),
    faceCenteredScore(context),
    faceSizeScore(context),
    // Interpreted states are UI helpers derived from raw geometry, not identity or trait inference.
    blinkEstimate(context),
    // Experimental metrics are rough geometric probes with wider caveats.
    horizontalSymmetryScore(context),
  ];
}

export type { FaceMetric, MetricContext, TrackingState };
