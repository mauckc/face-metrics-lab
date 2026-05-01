import type { FaceMetric, NormalizedPoint, TrackingState } from "../vision/landmarkTypes";

export type FeatureCategory = "faceShape" | "symmetry" | "jawline" | "eyes" | "brows" | "nose" | "lips" | "quality";

export type ScoreDirection = "higher_is_better" | "lower_is_better" | "target_range" | "experimental";

export type FeatureScore = {
  id: string;
  label: string;
  category: FeatureCategory;
  rawValue: number | null;
  displayValue: string;
  score: number | null;
  confidence: number;
  weight: number;
  direction: ScoreDirection;
  explanation: string;
  caveat: string;
  landmarksUsed: number[];
};

export type CompositeFeatureReport = {
  overallScore: number | null;
  confidence: number;
  bestFeature: FeatureScore | null;
  weakestFeature: FeatureScore | null;
  features: FeatureScore[];
  qualityWarnings: string[];
};

export type FeatureReportInput = {
  landmarks: NormalizedPoint[];
  metrics: FaceMetric[];
  trackingState: TrackingState;
};
