import type { FeatureCategory } from "./types";

export const CATEGORY_LABELS: Record<FeatureCategory, string> = {
  faceShape: "Face Shape",
  symmetry: "Symmetry",
  jawline: "Jawline",
  eyes: "Eyes",
  brows: "Brows",
  nose: "Nose",
  lips: "Lips",
  quality: "Quality",
};

export const CATEGORY_ORDER: FeatureCategory[] = [
  "faceShape",
  "symmetry",
  "jawline",
  "eyes",
  "brows",
  "nose",
  "lips",
  "quality",
];

export const FEATURE_WEIGHTS = {
  faceAspectRatio: 1,
  facialWidthHeightProxy: 0.9,
  facialThirdsBalance: 0.8,
  horizontalSymmetry: 1.2,
  eyeSymmetry: 1,
  mouthSymmetry: 0.9,
  jawWidthRatio: 1,
  chinHeightRatio: 0.8,
  jawSymmetry: 0.9,
  canthalTiltLeft: 0.35,
  canthalTiltRight: 0.35,
  canthalTiltAverage: 0.9,
  eyeSpacingRatio: 0.9,
  eyeOpennessBalance: 0.8,
  browEyeDistance: 0.65,
  noseWidthRatio: 0.65,
  noseSymmetry: 0.65,
  mouthWidthRatio: 0.75,
  lipFullnessProxy: 0.65,
  faceCenteredQuality: 0.15,
  headRollQuality: 0.15,
  scanQualityComposite: 0,
} as const;

export const MIN_FEATURE_CONFIDENCE = 0.35;
export const BEST_WEAKEST_CONFIDENCE = 0.6;
