export type NormalizedPoint = {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
};

export type FaceMetric = {
  id: string;
  label: string;
  value: number | null;
  displayValue: string;
  rawDisplayValue?: string;
  baselinePercentChange?: number | null;
  baselineDisplayValue?: string;
  baselineMode?: "percent-change" | "none";
  category: "raw-geometry" | "interpreted-state" | "experimental";
  normalized?: number | null;
  confidence?: number | null;
  landmarksUsed: number[];
  description: string;
};

export type FaceBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
};

export type TrackingState = "no-face" | "tracking" | "multiple-uncertain";

export type MetricContext = {
  landmarks: NormalizedPoint[];
  videoWidth: number;
  videoHeight: number;
  blinkThreshold: number;
  faceCount: number;
};

export type OverlayOptions = {
  showSparsePoints: boolean;
  showFaceMesh: boolean;
  showMetricLabels: boolean;
  showLandmarkIds: boolean;
};

export type QualityChecks = {
  faceDetected: boolean;
  faceCentered: boolean;
  faceSizeAdequate: boolean;
  headRollAcceptable: boolean;
  metricsCalibrated: boolean;
};

export const LANDMARKS = {
  mouth: {
    upperInnerLip: 13,
    lowerInnerLip: 14,
    leftCorner: 61,
    rightCorner: 291,
  },
  eyes: {
    leftOuter: 33,
    leftInner: 133,
    leftUpper: 159,
    leftLower: 145,
    rightInner: 362,
    rightOuter: 263,
    rightUpper: 386,
    rightLower: 374,
  },
  face: {
    forehead: 10,
    chin: 152,
    leftCheek: 234,
    rightCheek: 454,
    noseTip: 1,
  },
} as const;
