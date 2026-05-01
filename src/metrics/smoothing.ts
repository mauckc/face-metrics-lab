import type { FaceMetric } from "../vision/landmarkTypes";
import { clamp } from "./geometry";

export type SmoothingState = Record<
  string,
  {
    value: number | null;
    normalized: number | null;
  }
>;

const DEFAULT_ALPHA = 0.35;

export function smoothFaceMetrics(
  metrics: FaceMetric[],
  previous: SmoothingState,
  alpha = DEFAULT_ALPHA,
): { metrics: FaceMetric[]; state: SmoothingState } {
  const nextState: SmoothingState = {};

  const smoothedMetrics = metrics.map((metric) => {
    const prior = previous[metric.id];
    const value = smoothNumber(metric.value, prior?.value ?? null, alpha);
    const normalized = smoothNumber(metric.normalized ?? null, prior?.normalized ?? null, alpha);
    nextState[metric.id] = { value, normalized };

    return {
      ...metric,
      value,
      normalized,
      rawDisplayValue: formatMetricValue(metric.id, value, metric.displayValue),
      displayValue: formatMetricValue(metric.id, value, metric.displayValue),
    };
  });

  return { metrics: smoothedMetrics, state: nextState };
}

function smoothNumber(value: number | null, previous: number | null, alpha: number): number | null {
  if (value === null || !Number.isFinite(value)) {
    return null;
  }

  if (previous === null || !Number.isFinite(previous)) {
    return value;
  }

  return previous + clamp(alpha) * (value - previous);
}

export function formatMetricValue(metricId: string, value: number | null, fallback = "n/a"): string {
  if (value === null) {
    return "n/a";
  }

  switch (metricId) {
    case "blink-estimate":
      return value >= 0.5 ? "Likely blink" : "Open";
    case "horizontal-symmetry-score":
    case "face-centered-score":
    case "face-size-score":
      return `${Math.round(clamp(value) * 100)}%`;
    case "head-roll-estimate":
      return `${value.toFixed(1)} deg`;
    case "face-aspect-ratio":
      return value.toFixed(2);
    case "mouth-open-ratio":
    case "smile-width-ratio":
    case "left-eye-openness":
    case "right-eye-openness":
      return value.toFixed(2);
    default:
      return fallback;
  }
}
