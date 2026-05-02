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
  showDenseMeshPoints: boolean;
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
    upperOuterLip: 0,
    lowerOuterLip: 17,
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
  eyebrows: {
    // Brow points are approximate MediaPipe mesh anchors near the brow ridge.
    leftInner: 55,
    leftMid: 65,
    leftOuter: 105,
    rightInner: 285,
    rightMid: 295,
    rightOuter: 334,
  },
  face: {
    forehead: 10,
    chin: 152,
    leftCheek: 234,
    rightCheek: 454,
    noseTip: 1,
    midBrow: 9,
    upperNoseBridge: 168,
    mouthCenter: 13,
  },
  nose: {
    bridge: 168,
    tip: 1,
    leftWing: 129,
    rightWing: 358,
    leftSide: 49,
    rightSide: 279,
  },
  jaw: {
    chin: 152,
    leftJaw: 172,
    rightJaw: 397,
    leftMandible: 58,
    rightMandible: 288,
  },
  faceOval: [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149,
    150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
  ],
} as const;

export const LANDMARK_GROUPS = {
  faceOval: LANDMARKS.faceOval,
  leftEye: [
    LANDMARKS.eyes.leftOuter,
    LANDMARKS.eyes.leftInner,
    LANDMARKS.eyes.leftUpper,
    LANDMARKS.eyes.leftLower,
  ],
  rightEye: [
    LANDMARKS.eyes.rightOuter,
    LANDMARKS.eyes.rightInner,
    LANDMARKS.eyes.rightUpper,
    LANDMARKS.eyes.rightLower,
  ],
  leftEyebrow: [LANDMARKS.eyebrows.leftInner, LANDMARKS.eyebrows.leftMid, LANDMARKS.eyebrows.leftOuter],
  rightEyebrow: [LANDMARKS.eyebrows.rightInner, LANDMARKS.eyebrows.rightMid, LANDMARKS.eyebrows.rightOuter],
  mouth: [
    LANDMARKS.mouth.upperInnerLip,
    LANDMARKS.mouth.lowerInnerLip,
    LANDMARKS.mouth.upperOuterLip,
    LANDMARKS.mouth.lowerOuterLip,
    LANDMARKS.mouth.leftCorner,
    LANDMARKS.mouth.rightCorner,
  ],
  nose: [
    LANDMARKS.nose.bridge,
    LANDMARKS.nose.tip,
    LANDMARKS.nose.leftWing,
    LANDMARKS.nose.rightWing,
    LANDMARKS.nose.leftSide,
    LANDMARKS.nose.rightSide,
  ],
  jawChin: [LANDMARKS.jaw.chin, LANDMARKS.jaw.leftJaw, LANDMARKS.jaw.rightJaw, LANDMARKS.jaw.leftMandible, LANDMARKS.jaw.rightMandible],
} as const;
