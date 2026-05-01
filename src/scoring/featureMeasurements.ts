import type { FaceMetric, NormalizedPoint } from "../vision/landmarkTypes";
import { LANDMARKS, LANDMARK_GROUPS } from "../vision/landmarkTypes";
import { distance2D, estimateFaceBounds, getLandmark, midpoint2D, safeDivide } from "../metrics/geometry";

export type FeatureMeasurements = ReturnType<typeof measureFeatures>;

export function measureFeatures(landmarks: NormalizedPoint[], metrics: FaceMetric[]) {
  const metric = metricMap(metrics);
  const bounds = estimateFaceBounds(landmarks);
  const leftEye = eyeMeasurements(landmarks, "left");
  const rightEye = eyeMeasurements(landmarks, "right");
  const leftEyeCenter = leftEye.center;
  const rightEyeCenter = rightEye.center;
  const headRoll = metric.get("head-roll-estimate")?.value ?? eyeRollDegrees(leftEyeCenter, rightEyeCenter);
  const canthalRoll = headRoll === null ? null : -headRoll;
  const canthalTiltLeft =
    leftEye.tilt === null ? null : leftEye.tilt + (canthalRoll ?? 0);
  const canthalTiltRight =
    rightEye.tilt === null ? null : rightEye.tilt - (canthalRoll ?? 0);
  const alignedLandmarks = headRoll === null || !bounds ? landmarks : alignLandmarksToEyeLine(landmarks, bounds, headRoll);
  const alignedBounds = estimateFaceBounds(alignedLandmarks);
  const faceWidth = alignedBounds?.width ?? bounds?.width ?? null;
  const faceHeight = alignedBounds?.height ?? bounds?.height ?? null;
  const midlineX = alignedBounds ? alignedBounds.minX + alignedBounds.width / 2 : null;
  const alignedLeftEye = eyeMeasurements(alignedLandmarks, "left");
  const alignedRightEye = eyeMeasurements(alignedLandmarks, "right");

  const mouthLeft = getLandmark(alignedLandmarks, LANDMARKS.mouth.leftCorner);
  const mouthRight = getLandmark(alignedLandmarks, LANDMARKS.mouth.rightCorner);
  const mouthWidth = mouthLeft && mouthRight ? distance2D(mouthLeft, mouthRight) : null;
  const noseLeft = getLandmark(alignedLandmarks, LANDMARKS.nose.leftWing);
  const noseRight = getLandmark(alignedLandmarks, LANDMARKS.nose.rightWing);
  const noseWidth = noseLeft && noseRight ? distance2D(noseLeft, noseRight) : null;

  return {
    faceAspectRatio: faceAspectRatioFromAnchors(landmarks) ?? metric.get("face-aspect-ratio")?.value ?? (bounds ? safeDivide(bounds.height, bounds.width) : null),
    facialWidthHeightProxy: faceWidthHeightProxy(landmarks),
    facialThirdsBalance: facialThirdsBalance(alignedLandmarks),
    horizontalSymmetry: horizontalSymmetry(alignedLandmarks, alignedBounds),
    eyeSymmetry: eyeSymmetry(alignedLeftEye, alignedRightEye, faceHeight),
    mouthSymmetry: mouthSymmetryScore(mouthLeft, mouthRight, midlineX, faceWidth),
    jawWidthRatio: jawWidthRatio(landmarks),
    chinHeightRatio: chinHeightRatio(alignedLandmarks),
    jawSymmetry: jawSymmetryScore(alignedLandmarks, midlineX, faceWidth),
    canthalTiltLeft,
    canthalTiltRight,
    canthalTiltAverage:
      canthalTiltLeft === null || canthalTiltRight === null ? null : (canthalTiltLeft + canthalTiltRight) / 2,
    eyeSpacingRatio:
      leftEye.inner && rightEye.inner && leftEye.width !== null && rightEye.width !== null
        ? safeDivide(distance2D(leftEye.inner, rightEye.inner), (leftEye.width + rightEye.width) / 2)
        : null,
    eyeOpennessBalance:
      leftEye.openness === null || rightEye.openness === null
        ? null
        : 1 - Math.abs(leftEye.openness - rightEye.openness) / Math.max(leftEye.openness, rightEye.openness, 1e-8),
    browEyeDistance: browEyeDistance(alignedLandmarks, faceHeight),
    noseWidthRatio: noseWidth !== null && faceWidth !== null ? safeDivide(noseWidth, faceWidth) : null,
    noseSymmetry: noseSymmetryScore(alignedLandmarks, midlineX, faceWidth),
    mouthWidthRatio: metric.get("smile-width-ratio")?.value ?? (mouthWidth !== null && faceWidth !== null ? safeDivide(mouthWidth, faceWidth) : null),
    lipFullnessProxy: lipFullnessProxy(landmarks, mouthWidth),
    faceCenteredQuality: metric.get("face-centered-score")?.value ?? null,
    headRollQualityRaw: headRoll === null ? null : Math.abs(headRoll),
    faceSizeQuality: metric.get("face-size-score")?.value ?? null,
    landmarksUsed: {
      eyes: [...LANDMARK_GROUPS.leftEye, ...LANDMARK_GROUPS.rightEye],
      brows: [...LANDMARK_GROUPS.leftEyebrow, ...LANDMARK_GROUPS.rightEyebrow],
      faceShape: [LANDMARKS.face.forehead, LANDMARKS.face.chin, LANDMARKS.face.leftCheek, LANDMARKS.face.rightCheek],
      jaw: [...LANDMARK_GROUPS.jawChin, LANDMARKS.face.leftCheek, LANDMARKS.face.rightCheek],
      nose: [...LANDMARK_GROUPS.nose],
      mouth: [...LANDMARK_GROUPS.mouth],
    },
  };
}

function alignLandmarksToEyeLine(landmarks: NormalizedPoint[], bounds: NonNullable<ReturnType<typeof estimateFaceBounds>>, headRoll: number): NormalizedPoint[] {
  const angle = (-headRoll * Math.PI) / 180;
  const centerX = bounds.minX + bounds.width / 2;
  const centerY = bounds.minY + bounds.height / 2;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return landmarks.map((point) => {
    const x = point.x - centerX;
    const y = point.y - centerY;
    return {
      ...point,
      x: centerX + x * cos - y * sin,
      y: centerY + x * sin + y * cos,
    };
  });
}

function metricMap(metrics: FaceMetric[]): Map<string, FaceMetric> {
  return new Map(metrics.map((metric) => [metric.id, metric]));
}

function eyeMeasurements(landmarks: NormalizedPoint[], side: "left" | "right") {
  const ids =
    side === "left"
      ? [LANDMARKS.eyes.leftOuter, LANDMARKS.eyes.leftInner, LANDMARKS.eyes.leftUpper, LANDMARKS.eyes.leftLower]
      : [LANDMARKS.eyes.rightOuter, LANDMARKS.eyes.rightInner, LANDMARKS.eyes.rightUpper, LANDMARKS.eyes.rightLower];
  const [outerId, innerId, upperId, lowerId] = ids;
  const outer = getLandmark(landmarks, outerId);
  const inner = getLandmark(landmarks, innerId);
  const upper = getLandmark(landmarks, upperId);
  const lower = getLandmark(landmarks, lowerId);
  const width = outer && inner ? distance2D(outer, inner) : null;
  const height = upper && lower ? distance2D(upper, lower) : null;
  const tilt = outer && inner ? canthalTiltDegrees(outer, inner) : null;

  return {
    outer,
    inner,
    width,
    height,
    openness: height !== null && width !== null ? safeDivide(height, width) : null,
    center: outer && inner ? midpoint2D(outer, inner) : null,
    tilt,
  };
}

function canthalTiltDegrees(outer: NormalizedPoint, inner: NormalizedPoint): number {
  // Positive means the outer eye corner is higher than the inner corner.
  return (Math.atan2(inner.y - outer.y, Math.abs(outer.x - inner.x)) * 180) / Math.PI;
}

function eyeRollDegrees(left: NormalizedPoint | null, right: NormalizedPoint | null): number | null {
  return left && right ? (Math.atan2(right.y - left.y, right.x - left.x) * 180) / Math.PI : null;
}

const SYMMETRY_PAIRS: Array<[number, number]> = [
  [LANDMARKS.eyes.leftOuter, LANDMARKS.eyes.rightOuter],
  [LANDMARKS.mouth.leftCorner, LANDMARKS.mouth.rightCorner],
  [LANDMARKS.face.leftCheek, LANDMARKS.face.rightCheek],
  [93, 323],
  [132, 361],
];

function horizontalSymmetry(landmarks: NormalizedPoint[], bounds: ReturnType<typeof estimateFaceBounds>): number | null {
  if (!bounds) {
    return null;
  }

  const midlineX = bounds.minX + bounds.width / 2;
  const deltas = SYMMETRY_PAIRS.flatMap(([leftId, rightId]) => {
    const left = landmarks[leftId];
    const right = landmarks[rightId];
    if (!left || !right) {
      return [];
    }

    return [Math.abs(Math.abs(midlineX - left.x) - Math.abs(right.x - midlineX))];
  });

  if (deltas.length === 0) {
    return null;
  }

  const averageDelta = deltas.reduce((sum, value) => sum + value, 0) / deltas.length;
  return clamp01(1 - averageDelta / Math.max(bounds.width / 2, 1e-8));
}

function faceWidthHeightProxy(landmarks: NormalizedPoint[]): number | null {
  const leftCheek = getLandmark(landmarks, LANDMARKS.face.leftCheek);
  const rightCheek = getLandmark(landmarks, LANDMARKS.face.rightCheek);
  const brow = getLandmark(landmarks, LANDMARKS.face.midBrow);
  const mouth = getLandmark(landmarks, LANDMARKS.face.mouthCenter);
  return leftCheek && rightCheek && brow && mouth ? safeDivide(distance2D(leftCheek, rightCheek), distance2D(brow, mouth)) : null;
}

function faceAspectRatioFromAnchors(landmarks: NormalizedPoint[]): number | null {
  const forehead = getLandmark(landmarks, LANDMARKS.face.forehead);
  const chin = getLandmark(landmarks, LANDMARKS.face.chin);
  const leftCheek = getLandmark(landmarks, LANDMARKS.face.leftCheek);
  const rightCheek = getLandmark(landmarks, LANDMARKS.face.rightCheek);
  return forehead && chin && leftCheek && rightCheek
    ? safeDivide(distance2D(forehead, chin), distance2D(leftCheek, rightCheek))
    : null;
}

function facialThirdsBalance(landmarks: NormalizedPoint[]): number | null {
  const brow = getLandmark(landmarks, LANDMARKS.face.midBrow);
  const nose = getLandmark(landmarks, LANDMARKS.nose.tip);
  const mouth = getLandmark(landmarks, LANDMARKS.face.mouthCenter);
  const chin = getLandmark(landmarks, LANDMARKS.face.chin);
  if (!brow || !nose || !mouth || !chin) {
    return null;
  }

  // Forehead/hairline is not detected, so MVP thirds use brow-to-nose, nose-to-mouth, and mouth-to-chin.
  const thirds = [Math.abs(nose.y - brow.y), Math.abs(mouth.y - nose.y), Math.abs(chin.y - mouth.y)];
  const average = thirds.reduce((sum, value) => sum + value, 0) / thirds.length;
  return average <= 0 ? null : 1 - Math.max(...thirds.map((value) => Math.abs(value - average))) / average;
}

function eyeSymmetry(
  left: ReturnType<typeof eyeMeasurements>,
  right: ReturnType<typeof eyeMeasurements>,
  faceHeight: number | null,
): number | null {
  if (left.width === null || right.width === null || left.openness === null || right.openness === null || !left.center || !right.center) {
    return null;
  }

  const widthBalance = 1 - Math.abs(left.width - right.width) / Math.max(left.width, right.width, 1e-8);
  const opennessBalance = 1 - Math.abs(left.openness - right.openness) / Math.max(left.openness, right.openness, 1e-8);
  const verticalBalance = faceHeight ? 1 - Math.abs(left.center.y - right.center.y) / Math.max(faceHeight * 0.12, 1e-8) : 0.7;
  return averageClamped([widthBalance, opennessBalance, verticalBalance]);
}

function mouthSymmetryScore(
  left: NormalizedPoint | null,
  right: NormalizedPoint | null,
  midlineX: number | null,
  faceWidth: number | null,
): number | null {
  if (!left || !right || midlineX === null || faceWidth === null) {
    return null;
  }

  const heightBalance = 1 - Math.abs(left.y - right.y) / Math.max(faceWidth * 0.08, 1e-8);
  const distanceBalance = 1 - Math.abs(Math.abs(midlineX - left.x) - Math.abs(right.x - midlineX)) / Math.max(faceWidth / 2, 1e-8);
  return averageClamped([heightBalance, distanceBalance]);
}

function jawWidthRatio(landmarks: NormalizedPoint[]): number | null {
  const leftJaw = getLandmark(landmarks, LANDMARKS.jaw.leftJaw);
  const rightJaw = getLandmark(landmarks, LANDMARKS.jaw.rightJaw);
  const leftCheek = getLandmark(landmarks, LANDMARKS.face.leftCheek);
  const rightCheek = getLandmark(landmarks, LANDMARKS.face.rightCheek);
  return leftJaw && rightJaw && leftCheek && rightCheek
    ? safeDivide(distance2D(leftJaw, rightJaw), distance2D(leftCheek, rightCheek))
    : null;
}

function chinHeightRatio(landmarks: NormalizedPoint[]): number | null {
  const upperLip = getLandmark(landmarks, LANDMARKS.mouth.upperOuterLip);
  const lowerLip = getLandmark(landmarks, LANDMARKS.mouth.lowerOuterLip);
  const chin = getLandmark(landmarks, LANDMARKS.face.chin);
  const nose = getLandmark(landmarks, LANDMARKS.nose.tip);
  if (!upperLip || !lowerLip || !chin || !nose) {
    return null;
  }

  // Use the midpoint between outer lip anchors so mouth opening does not drive the score.
  const mouthCenter = midpoint2D(upperLip, lowerLip);
  return safeDivide(Math.abs(chin.y - mouthCenter.y), Math.abs(chin.y - nose.y));
}

function jawSymmetryScore(landmarks: NormalizedPoint[], midlineX: number | null, faceWidth: number | null): number | null {
  const left = getLandmark(landmarks, LANDMARKS.jaw.leftJaw);
  const right = getLandmark(landmarks, LANDMARKS.jaw.rightJaw);
  if (!left || !right || midlineX === null || faceWidth === null) {
    return null;
  }

  return clamp01(1 - Math.abs(Math.abs(midlineX - left.x) - Math.abs(right.x - midlineX)) / Math.max(faceWidth / 2, 1e-8));
}

function browEyeDistance(landmarks: NormalizedPoint[], faceHeight: number | null): number | null {
  const leftBrow = getLandmark(landmarks, LANDMARKS.eyebrows.leftMid);
  const rightBrow = getLandmark(landmarks, LANDMARKS.eyebrows.rightMid);
  const leftEye = getLandmark(landmarks, LANDMARKS.eyes.leftUpper);
  const rightEye = getLandmark(landmarks, LANDMARKS.eyes.rightUpper);
  if (!leftBrow || !rightBrow || !leftEye || !rightEye || faceHeight === null) {
    return null;
  }

  return safeDivide((Math.abs(leftEye.y - leftBrow.y) + Math.abs(rightEye.y - rightBrow.y)) / 2, faceHeight);
}

function noseSymmetryScore(landmarks: NormalizedPoint[], midlineX: number | null, faceWidth: number | null): number | null {
  const left = getLandmark(landmarks, LANDMARKS.nose.leftWing);
  const right = getLandmark(landmarks, LANDMARKS.nose.rightWing);
  if (!left || !right || midlineX === null || faceWidth === null) {
    return null;
  }

  const widthBalance = 1 - Math.abs(Math.abs(midlineX - left.x) - Math.abs(right.x - midlineX)) / Math.max(faceWidth / 2, 1e-8);
  const heightBalance = 1 - Math.abs(left.y - right.y) / Math.max(faceWidth * 0.06, 1e-8);
  return averageClamped([widthBalance, heightBalance]);
}

function lipFullnessProxy(landmarks: NormalizedPoint[], mouthWidth: number | null): number | null {
  const upper = getLandmark(landmarks, LANDMARKS.mouth.upperOuterLip);
  const lower = getLandmark(landmarks, LANDMARKS.mouth.lowerOuterLip);
  return upper && lower && mouthWidth !== null ? safeDivide(distance2D(upper, lower), mouthWidth) : null;
}

function averageClamped(values: number[]): number {
  const clamped = values.map(clamp01);
  return clamped.reduce((sum, value) => sum + value, 0) / clamped.length;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
