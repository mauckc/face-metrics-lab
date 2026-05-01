export function scoreHigherIsBetter(value: number | null, min: number, max: number): number | null {
  if (!isValid(value) || !isValid(min) || !isValid(max) || max <= min) {
    return null;
  }

  return clampScore(((value - min) / (max - min)) * 100);
}

export function scoreLowerIsBetter(value: number | null, min: number, max: number): number | null {
  if (!isValid(value) || !isValid(min) || !isValid(max) || max <= min) {
    return null;
  }

  return clampScore((1 - (value - min) / (max - min)) * 100);
}

export function scoreTargetRange(
  value: number | null,
  idealMin: number,
  idealMax: number,
  hardMin: number,
  hardMax: number,
): number | null {
  if (
    !isValid(value) ||
    !isValid(idealMin) ||
    !isValid(idealMax) ||
    !isValid(hardMin) ||
    !isValid(hardMax) ||
    hardMin >= idealMin ||
    idealMin > idealMax ||
    idealMax >= hardMax
  ) {
    return null;
  }

  if (value >= idealMin && value <= idealMax) {
    return 100;
  }

  if (value < idealMin) {
    return clampScore(((value - hardMin) / (idealMin - hardMin)) * 100);
  }

  return clampScore(((hardMax - value) / (hardMax - idealMax)) * 100);
}

export function weightedAverage(scores: Array<{ score: number | null; weight: number; confidence?: number }>): number | null {
  const usable = scores.filter(
    (item) => item.score !== null && isValid(item.score) && isValid(item.weight) && item.weight > 0,
  );
  const totalWeight = usable.reduce((sum, item) => sum + item.weight * (item.confidence ?? 1), 0);
  if (totalWeight <= 0) {
    return null;
  }

  const total = usable.reduce((sum, item) => sum + item.score! * item.weight * (item.confidence ?? 1), 0);
  return clampScore(total / totalWeight);
}

export function formatScore(value: number | null): string {
  return value === null ? "n/a" : `${Math.round(value)}`;
}

export function formatRatio(value: number | null): string {
  return value === null ? "n/a" : value.toFixed(2);
}

export function formatDegrees(value: number | null): string {
  return value === null ? "n/a" : `${value.toFixed(1)} deg`;
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, value));
}

function isValid(value: number | null): value is number {
  return value !== null && Number.isFinite(value);
}
