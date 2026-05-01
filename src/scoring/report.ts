import { clamp } from "../metrics/geometry";
import { LANDMARKS } from "../vision/landmarkTypes";
import { BEST_WEAKEST_CONFIDENCE, FEATURE_WEIGHTS, MIN_FEATURE_CONFIDENCE } from "./featureDefinitions";
import { measureFeatures } from "./featureMeasurements";
import { formatDegrees, formatRatio, scoreHigherIsBetter, scoreLowerIsBetter, scoreTargetRange, weightedAverage } from "./normalize";
import type { CompositeFeatureReport, FeatureReportInput, FeatureScore } from "./types";

export function createCompositeFeatureReport({ landmarks, metrics, trackingState }: FeatureReportInput): CompositeFeatureReport {
  if (trackingState !== "tracking" || landmarks.length === 0) {
    return {
      overallScore: null,
      confidence: 0,
      bestFeature: null,
      weakestFeature: null,
      features: [],
      qualityWarnings: ["Feature report appears when exactly one face is detected."],
    };
  }

  const measured = measureFeatures(landmarks, metrics);
  const qualityWarnings = getQualityWarnings(measured.faceCenteredQuality, measured.headRollQualityRaw, measured.faceSizeQuality);
  const scanQuality = weightedAverage([
    { score: measured.faceCenteredQuality === null ? null : measured.faceCenteredQuality * 100, weight: 1 },
    { score: scoreLowerIsBetter(measured.headRollQualityRaw, 0, 18), weight: 1 },
    { score: measured.faceSizeQuality === null ? null : measured.faceSizeQuality * 100, weight: 1 },
  ]);
  const qualityConfidence = clamp((scanQuality ?? 0) / 100);

  const features: FeatureScore[] = [
    feature({
      id: "face-aspect-ratio",
      label: "Face aspect ratio",
      category: "faceShape",
      rawValue: measured.faceAspectRatio,
      displayValue: formatRatio(measured.faceAspectRatio),
      score: scoreTargetRange(measured.faceAspectRatio, 1.05, 1.75, 0.65, 2.35),
      confidence: confidence(measured.faceAspectRatio, qualityConfidence, 0.85),
      weight: FEATURE_WEIGHTS.faceAspectRatio,
      direction: "target_range",
      explanation: "Detected face height divided by detected face width.",
      caveat: "Hairline is not measured, so this uses detected facial landmark bounds only.",
      landmarksUsed: measured.landmarksUsed.faceShape,
    }),
    feature({
      id: "facial-width-height-proxy",
      label: "Facial width-to-height proxy",
      category: "faceShape",
      rawValue: measured.facialWidthHeightProxy,
      displayValue: formatRatio(measured.facialWidthHeightProxy),
      score: scoreTargetRange(measured.facialWidthHeightProxy, 1.25, 2.65, 0.75, 4.0),
      confidence: confidence(measured.facialWidthHeightProxy, qualityConfidence, 0.72),
      weight: FEATURE_WEIGHTS.facialWidthHeightProxy,
      direction: "experimental",
      explanation: "Cheekbone width divided by an upper-to-mid face height proxy.",
      caveat: "This is a rough proxy and is sensitive to yaw, lens distortion, and landmark placement.",
      landmarksUsed: [LANDMARKS.face.leftCheek, LANDMARKS.face.rightCheek, LANDMARKS.face.midBrow, LANDMARKS.face.mouthCenter],
    }),
    feature({
      id: "facial-thirds-balance",
      label: "Facial thirds balance",
      category: "faceShape",
      rawValue: measured.facialThirdsBalance,
      displayValue: measured.facialThirdsBalance === null ? "n/a" : `${Math.round(measured.facialThirdsBalance * 100)}%`,
      score: scoreHigherIsBetter(measured.facialThirdsBalance, 0.35, 0.9),
      confidence: confidence(measured.facialThirdsBalance, qualityConfidence, 0.55),
      weight: FEATURE_WEIGHTS.facialThirdsBalance,
      direction: "experimental",
      explanation: "Compares brow-to-nose, nose-to-mouth, and mouth-to-chin vertical segments.",
      caveat: "MediaPipe does not provide a reliable hairline, so the upper third is approximate and lower confidence.",
      landmarksUsed: [LANDMARKS.face.midBrow, LANDMARKS.nose.tip, LANDMARKS.face.mouthCenter, LANDMARKS.face.chin],
    }),
    feature({
      id: "horizontal-symmetry-score",
      label: "Horizontal symmetry score",
      category: "symmetry",
      rawValue: measured.horizontalSymmetry,
      displayValue: measured.horizontalSymmetry === null ? "n/a" : `${Math.round(measured.horizontalSymmetry * 100)}%`,
      score: measured.horizontalSymmetry === null ? null : measured.horizontalSymmetry * 100,
      confidence: confidence(measured.horizontalSymmetry, qualityConfidence, 0.8),
      weight: FEATURE_WEIGHTS.horizontalSymmetry,
      direction: "higher_is_better",
      explanation: "Reuses the live left/right landmark balance metric.",
      caveat: "Head yaw, expression, and landmark jitter can reduce the score without implying real asymmetry.",
      landmarksUsed: [33, 263, 61, 291, 234, 454, 93, 323, 132, 361],
    }),
    feature({
      id: "eye-symmetry-score",
      label: "Eye symmetry score",
      category: "symmetry",
      rawValue: measured.eyeSymmetry,
      displayValue: measured.eyeSymmetry === null ? "n/a" : `${Math.round(measured.eyeSymmetry * 100)}%`,
      score: measured.eyeSymmetry === null ? null : measured.eyeSymmetry * 100,
      confidence: confidence(measured.eyeSymmetry, qualityConfidence, 0.75),
      weight: FEATURE_WEIGHTS.eyeSymmetry,
      direction: "higher_is_better",
      explanation: "Compares left and right eye width, openness, and vertical position.",
      caveat: "Blinking, squinting, glasses, and face yaw affect this strongly.",
      landmarksUsed: measured.landmarksUsed.eyes,
    }),
    feature({
      id: "mouth-symmetry-score",
      label: "Mouth symmetry score",
      category: "symmetry",
      rawValue: measured.mouthSymmetry,
      displayValue: measured.mouthSymmetry === null ? "n/a" : `${Math.round(measured.mouthSymmetry * 100)}%`,
      score: measured.mouthSymmetry === null ? null : measured.mouthSymmetry * 100,
      confidence: confidence(measured.mouthSymmetry, qualityConfidence, 0.74),
      weight: FEATURE_WEIGHTS.mouthSymmetry,
      direction: "higher_is_better",
      explanation: "Compares mouth corner height and distance from the estimated face midline.",
      caveat: "Speech and expression can change this from frame to frame.",
      landmarksUsed: [LANDMARKS.mouth.leftCorner, LANDMARKS.mouth.rightCorner],
    }),
    feature({
      id: "jaw-width-ratio",
      label: "Jaw width ratio",
      category: "jawline",
      rawValue: measured.jawWidthRatio,
      displayValue: formatRatio(measured.jawWidthRatio),
      score: scoreTargetRange(measured.jawWidthRatio, 0.68, 0.88, 0.45, 1.05),
      confidence: confidence(measured.jawWidthRatio, qualityConfidence, 0.7),
      weight: FEATURE_WEIGHTS.jawWidthRatio,
      direction: "target_range",
      explanation: "Estimated jaw width divided by estimated cheekbone width.",
      caveat: "Jaw landmarks are approximate and can shift with beard, hair, pose, and occlusion.",
      landmarksUsed: measured.landmarksUsed.jaw,
    }),
    feature({
      id: "chin-height-ratio",
      label: "Chin height ratio",
      category: "jawline",
      rawValue: measured.chinHeightRatio,
      displayValue: formatRatio(measured.chinHeightRatio),
      score: scoreTargetRange(measured.chinHeightRatio, 0.22, 0.52, 0.05, 0.78),
      confidence: confidence(measured.chinHeightRatio, qualityConfidence, 0.68),
      weight: FEATURE_WEIGHTS.chinHeightRatio,
      direction: "target_range",
      explanation: "Outer-lip midpoint to chin distance divided by lower-face height.",
      caveat: "Facial hair, mouth expression, and chin landmark jitter can affect the estimate.",
      landmarksUsed: [LANDMARKS.mouth.upperOuterLip, LANDMARKS.mouth.lowerOuterLip, LANDMARKS.nose.tip, LANDMARKS.face.chin],
    }),
    feature({
      id: "jaw-symmetry-score",
      label: "Jaw symmetry",
      category: "jawline",
      rawValue: measured.jawSymmetry,
      displayValue: measured.jawSymmetry === null ? "n/a" : `${Math.round(measured.jawSymmetry * 100)}%`,
      score: measured.jawSymmetry === null ? null : measured.jawSymmetry * 100,
      confidence: confidence(measured.jawSymmetry, qualityConfidence, 0.68),
      weight: FEATURE_WEIGHTS.jawSymmetry,
      direction: "higher_is_better",
      explanation: "Compares left and right jaw distances from the estimated face midline.",
      caveat: "This is especially sensitive to yaw and uneven lighting at the face edge.",
      landmarksUsed: [LANDMARKS.jaw.leftJaw, LANDMARKS.jaw.rightJaw],
    }),
    eyeTiltFeature("canthal-tilt-left", "Canthal tilt, left", measured.canthalTiltLeft, FEATURE_WEIGHTS.canthalTiltLeft),
    eyeTiltFeature("canthal-tilt-right", "Canthal tilt, right", measured.canthalTiltRight, FEATURE_WEIGHTS.canthalTiltRight),
    eyeTiltFeature("canthal-tilt-average", "Average canthal tilt", measured.canthalTiltAverage, FEATURE_WEIGHTS.canthalTiltAverage),
    feature({
      id: "eye-spacing-ratio",
      label: "Eye spacing ratio",
      category: "eyes",
      rawValue: measured.eyeSpacingRatio,
      displayValue: formatRatio(measured.eyeSpacingRatio),
      score: scoreTargetRange(measured.eyeSpacingRatio, 0.85, 1.15, 0.45, 1.65),
      confidence: confidence(measured.eyeSpacingRatio, qualityConfidence, 0.75),
      weight: FEATURE_WEIGHTS.eyeSpacingRatio,
      direction: "target_range",
      explanation: "Distance between inner eye corners divided by average eye width.",
      caveat: "Camera lens, yaw, and landmark jitter can materially change this ratio.",
      landmarksUsed: measured.landmarksUsed.eyes,
    }),
    feature({
      id: "eye-openness-balance",
      label: "Eye openness balance",
      category: "eyes",
      rawValue: measured.eyeOpennessBalance,
      displayValue: measured.eyeOpennessBalance === null ? "n/a" : `${Math.round(measured.eyeOpennessBalance * 100)}%`,
      score: measured.eyeOpennessBalance === null ? null : measured.eyeOpennessBalance * 100,
      confidence: confidence(measured.eyeOpennessBalance, qualityConfidence, 0.78),
      weight: FEATURE_WEIGHTS.eyeOpennessBalance,
      direction: "higher_is_better",
      explanation: "Scores higher when left and right eye openness are similar.",
      caveat: "Blinking and expression affect this more than stable facial geometry.",
      landmarksUsed: measured.landmarksUsed.eyes,
    }),
    feature({
      id: "brow-eye-distance",
      label: "Brow-eye distance",
      category: "brows",
      rawValue: measured.browEyeDistance,
      displayValue: formatRatio(measured.browEyeDistance),
      score: scoreTargetRange(measured.browEyeDistance, 0.08, 0.16, 0.03, 0.24),
      confidence: confidence(measured.browEyeDistance, qualityConfidence, 0.58),
      weight: FEATURE_WEIGHTS.browEyeDistance,
      direction: "experimental",
      explanation: "Average brow-to-upper-eye vertical distance normalized by detected face height.",
      caveat: "Eyebrow landmarks are approximate and can be affected by hair, glasses, and expression.",
      landmarksUsed: measured.landmarksUsed.brows,
    }),
    feature({
      id: "nose-width-ratio",
      label: "Nose width ratio",
      category: "nose",
      rawValue: measured.noseWidthRatio,
      displayValue: formatRatio(measured.noseWidthRatio),
      score: scoreTargetRange(measured.noseWidthRatio, 0.18, 0.28, 0.1, 0.4),
      confidence: confidence(measured.noseWidthRatio, qualityConfidence, 0.62),
      weight: FEATURE_WEIGHTS.noseWidthRatio,
      direction: "experimental",
      explanation: "Estimated nose wing width divided by detected face width.",
      caveat: "This is a simple 2D ratio and changes with yaw, lens distortion, and lighting.",
      landmarksUsed: measured.landmarksUsed.nose,
    }),
    feature({
      id: "nose-symmetry-score",
      label: "Nose symmetry score",
      category: "nose",
      rawValue: measured.noseSymmetry,
      displayValue: measured.noseSymmetry === null ? "n/a" : `${Math.round(measured.noseSymmetry * 100)}%`,
      score: measured.noseSymmetry === null ? null : measured.noseSymmetry * 100,
      confidence: confidence(measured.noseSymmetry, qualityConfidence, 0.62),
      weight: FEATURE_WEIGHTS.noseSymmetry,
      direction: "higher_is_better",
      explanation: "Compares left and right nose wing points around the estimated face midline.",
      caveat: "Small head turns can look like nose asymmetry in 2D.",
      landmarksUsed: [LANDMARKS.nose.leftWing, LANDMARKS.nose.rightWing],
    }),
    feature({
      id: "mouth-width-ratio",
      label: "Mouth width ratio",
      category: "lips",
      rawValue: measured.mouthWidthRatio,
      displayValue: formatRatio(measured.mouthWidthRatio),
      score: scoreTargetRange(measured.mouthWidthRatio, 0.34, 0.5, 0.22, 0.64),
      confidence: confidence(measured.mouthWidthRatio, qualityConfidence, 0.74),
      weight: FEATURE_WEIGHTS.mouthWidthRatio,
      direction: "target_range",
      explanation: "Mouth corner distance divided by detected face width.",
      caveat: "Expression changes this ratio, so a neutral face gives more stable readings.",
      landmarksUsed: [LANDMARKS.mouth.leftCorner, LANDMARKS.mouth.rightCorner],
    }),
    feature({
      id: "lip-fullness-proxy",
      label: "Lip fullness proxy",
      category: "lips",
      rawValue: measured.lipFullnessProxy,
      displayValue: formatRatio(measured.lipFullnessProxy),
      score: scoreTargetRange(measured.lipFullnessProxy, 0.18, 0.32, 0.06, 0.48),
      confidence: confidence(measured.lipFullnessProxy, qualityConfidence, 0.6),
      weight: FEATURE_WEIGHTS.lipFullnessProxy,
      direction: "target_range",
      explanation: "Vertical outer-lip thickness divided by mouth width.",
      caveat: "Expression and mouth opening affect this proxy strongly.",
      landmarksUsed: measured.landmarksUsed.mouth,
    }),
    feature({
      id: "face-centered-quality",
      label: "Face centered quality",
      category: "quality",
      rawValue: measured.faceCenteredQuality,
      displayValue: measured.faceCenteredQuality === null ? "n/a" : `${Math.round(measured.faceCenteredQuality * 100)}%`,
      score: measured.faceCenteredQuality === null ? null : measured.faceCenteredQuality * 100,
      confidence: confidence(measured.faceCenteredQuality, qualityConfidence, 0.9),
      weight: FEATURE_WEIGHTS.faceCenteredQuality,
      direction: "higher_is_better",
      explanation: "How close the detected face center is to the video center.",
      caveat: "This affects confidence more than the composite feature score.",
      landmarksUsed: measured.landmarksUsed.faceShape,
    }),
    feature({
      id: "head-roll-quality",
      label: "Head roll quality",
      category: "quality",
      rawValue: measured.headRollQualityRaw,
      displayValue: formatDegrees(measured.headRollQualityRaw),
      score: scoreLowerIsBetter(measured.headRollQualityRaw, 0, 18),
      confidence: confidence(measured.headRollQualityRaw, qualityConfidence, 0.9),
      weight: FEATURE_WEIGHTS.headRollQuality,
      direction: "lower_is_better",
      explanation: "Scores higher when the absolute head roll angle is small.",
      caveat: "This affects confidence more than the composite feature score.",
      landmarksUsed: measured.landmarksUsed.eyes,
    }),
    feature({
      id: "scan-quality-composite",
      label: "Scan quality composite",
      category: "quality",
      rawValue: scanQuality === null ? null : scanQuality / 100,
      displayValue: scanQuality === null ? "n/a" : `${Math.round(scanQuality)}%`,
      score: scanQuality,
      confidence: qualityConfidence,
      weight: FEATURE_WEIGHTS.scanQualityComposite,
      direction: "higher_is_better",
      explanation: "Combines centering, face size, head roll, and current tracking state.",
      caveat: "It modifies report confidence and warnings, but does not dominate the feature score.",
      landmarksUsed: [...measured.landmarksUsed.faceShape, ...measured.landmarksUsed.eyes],
    }),
  ];

  const scoreFeatures = features.filter(
    (item) => item.category !== "quality" && item.confidence >= MIN_FEATURE_CONFIDENCE && item.score !== null,
  );
  const overallScore = weightedAverage(scoreFeatures);
  const confidenceValues = features.filter((item) => item.category !== "quality" && item.score !== null).map((item) => item.confidence);
  const reportConfidence =
    confidenceValues.length === 0
      ? 0
      : clamp((confidenceValues.reduce((sum, value) => sum + value, 0) / confidenceValues.length) * (0.65 + qualityConfidence * 0.35));
  const ranked = features
    .filter((item) => item.category !== "quality" && item.score !== null && item.confidence >= BEST_WEAKEST_CONFIDENCE)
    .sort((a, b) => a.score! - b.score!);

  return {
    overallScore,
    confidence: reportConfidence,
    bestFeature: ranked.length > 0 ? ranked[ranked.length - 1] : null,
    weakestFeature: ranked.length > 0 ? ranked[0] : null,
    features,
    qualityWarnings,
  };

  function eyeTiltFeature(id: string, label: string, rawValue: number | null, weight: number): FeatureScore {
    return feature({
      id,
      label,
      category: "eyes",
      rawValue,
      displayValue: formatDegrees(rawValue),
      score: scoreTargetRange(rawValue, -5, 10, -30, 30),
      confidence: confidence(rawValue, qualityConfidence, 0.62),
      weight,
      direction: "experimental",
      explanation: "Angle from inner to outer eye corner, corrected by the current head roll estimate when available.",
      caveat: "Head roll, face yaw, and camera angle can strongly affect this experimental estimate.",
      landmarksUsed: measured.landmarksUsed.eyes,
    });
  }
}

function feature(input: FeatureScore): FeatureScore {
  return {
    ...input,
    confidence: clamp(input.confidence),
  };
}

function confidence(value: number | null, qualityConfidence: number, base: number): number {
  return value === null ? 0 : clamp(base * (0.6 + qualityConfidence * 0.4));
}

function getQualityWarnings(faceCentered: number | null, headRoll: number | null, faceSize: number | null): string[] {
  const warnings: string[] = [];
  if (faceCentered !== null && faceCentered < 0.72) {
    warnings.push("Center your face in the frame for more stable feature geometry.");
  }
  if (headRoll !== null && headRoll > 12) {
    warnings.push("Reduce head tilt; roll can distort eye, brow, and symmetry scores.");
  }
  if (faceSize !== null && faceSize < 0.45) {
    warnings.push("Move closer to the camera so landmarks cover more of the frame.");
  }
  if (warnings.length === 0) {
    warnings.push("Scan quality is adequate for rough geometric exploration.");
  }

  return warnings;
}
