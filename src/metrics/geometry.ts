import type { FaceBounds, NormalizedPoint } from "../vision/landmarkTypes";

export function distance2D(a: NormalizedPoint, b: NormalizedPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function midpoint2D(a: NormalizedPoint, b: NormalizedPoint): NormalizedPoint {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: a.z !== undefined && b.z !== undefined ? (a.z + b.z) / 2 : undefined,
  };
}

export function angleDegrees(a: NormalizedPoint, b: NormalizedPoint): number {
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}

export function safeDivide(numerator: number, denominator: number): number | null {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || Math.abs(denominator) < 1e-8) {
    return null;
  }

  return numerator / denominator;
}

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizePoint(point: NormalizedPoint, width: number, height: number): NormalizedPoint {
  return {
    x: point.x / width,
    y: point.y / height,
    z: point.z,
    visibility: point.visibility,
  };
}

export function estimateFaceBounds(landmarks: NormalizedPoint[]): FaceBounds | null {
  if (landmarks.length === 0) {
    return null;
  }

  const xs = landmarks.map((point) => point.x);
  const ys = landmarks.map((point) => point.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function estimateFaceCenter(landmarks: NormalizedPoint[]): NormalizedPoint | null {
  const bounds = estimateFaceBounds(landmarks);
  if (!bounds) {
    return null;
  }

  return {
    x: bounds.minX + bounds.width / 2,
    y: bounds.minY + bounds.height / 2,
  };
}

export function getLandmark(landmarks: NormalizedPoint[], index: number): NormalizedPoint | null {
  return landmarks[index] ?? null;
}

export function formatRatio(value: number | null, digits = 2): string {
  return value === null ? "n/a" : value.toFixed(digits);
}

export function formatPercent(value: number | null): string {
  return value === null ? "n/a" : `${Math.round(clamp(value) * 100)}%`;
}

export function formatDegrees(value: number | null): string {
  return value === null ? "n/a" : `${value.toFixed(1)} deg`;
}
