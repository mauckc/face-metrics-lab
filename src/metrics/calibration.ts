import type { FaceMetric, QualityChecks, TrackingState } from "../vision/landmarkTypes";

export type MetricBaseline = Record<string, number>;

export type CalibrationState = {
  status: "idle" | "collecting" | "calibrated";
  startedAt: number | null;
  samples: MetricBaseline[];
  baseline: MetricBaseline | null;
};

export const CALIBRATION_DURATION_MS = 2000;

export const EMPTY_CALIBRATION: CalibrationState = {
  status: "idle",
  startedAt: null,
  samples: [],
  baseline: null,
};

export function startCalibration(now: number): CalibrationState {
  return {
    status: "collecting",
    startedAt: now,
    samples: [],
    baseline: null,
  };
}

export function addCalibrationSample(
  calibration: CalibrationState,
  metrics: FaceMetric[],
  now: number,
): CalibrationState {
  if (calibration.status !== "collecting" || calibration.startedAt === null) {
    return calibration;
  }

  const sample = metricsToBaselineSample(metrics);
  const samples = Object.keys(sample).length > 0 ? [...calibration.samples, sample] : calibration.samples;

  if (now - calibration.startedAt < CALIBRATION_DURATION_MS) {
    return {
      ...calibration,
      samples,
    };
  }

  if (samples.length === 0) {
    return EMPTY_CALIBRATION;
  }

  return {
    status: "calibrated",
    startedAt: null,
    samples: [],
    baseline: averageBaseline(samples),
  };
}

export function getCalibrationProgress(calibration: CalibrationState, now: number): number {
  if (calibration.status !== "collecting" || calibration.startedAt === null) {
    return calibration.status === "calibrated" ? 1 : 0;
  }

  return Math.min(1, Math.max(0, (now - calibration.startedAt) / CALIBRATION_DURATION_MS));
}

export function applyCalibration(metrics: FaceMetric[], baseline: MetricBaseline | null): FaceMetric[] {
  if (!baseline) {
    return metrics;
  }

  return metrics.map((metric) => {
    if (metric.baselineMode !== "percent-change" || metric.value === null) {
      return {
        ...metric,
        baselinePercentChange: null,
        baselineDisplayValue: undefined,
      };
    }

    const baselineValue = baseline[metric.id];
    if (!Number.isFinite(baselineValue) || Math.abs(baselineValue) < 1e-6) {
      return {
        ...metric,
        baselinePercentChange: null,
        baselineDisplayValue: "baseline near zero",
      };
    }

    const percentChange = ((metric.value - baselineValue) / Math.abs(baselineValue)) * 100;

    return {
      ...metric,
      baselinePercentChange: percentChange,
      baselineDisplayValue: `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(0)}% vs neutral`,
    };
  });
}

export function calculateQualityChecks(
  metrics: FaceMetric[],
  trackingState: TrackingState,
  calibrated: boolean,
): QualityChecks {
  const faceCentered = findMetricValue(metrics, "face-centered-score");
  const faceSize = findMetricValue(metrics, "face-size-score");
  const headRoll = findMetricValue(metrics, "head-roll-estimate");

  return {
    faceDetected: trackingState === "tracking",
    faceCentered: faceCentered !== null && faceCentered >= 0.72,
    faceSizeAdequate: faceSize !== null && faceSize >= 0.45,
    headRollAcceptable: headRoll !== null && Math.abs(headRoll) <= 12,
    metricsCalibrated: calibrated,
  };
}

function metricsToBaselineSample(metrics: FaceMetric[]): MetricBaseline {
  return metrics.reduce<MetricBaseline>((sample, metric) => {
    if (metric.value !== null && Number.isFinite(metric.value)) {
      sample[metric.id] = metric.value;
    }

    return sample;
  }, {});
}

function averageBaseline(samples: MetricBaseline[]): MetricBaseline {
  const totals = new Map<string, { sum: number; count: number }>();

  samples.forEach((sample) => {
    Object.entries(sample).forEach(([metricId, value]) => {
      const current = totals.get(metricId) ?? { sum: 0, count: 0 };
      totals.set(metricId, {
        sum: current.sum + value,
        count: current.count + 1,
      });
    });
  });

  return Object.fromEntries(
    Array.from(totals.entries()).map(([metricId, total]) => [metricId, total.sum / Math.max(total.count, 1)]),
  );
}

function findMetricValue(metrics: FaceMetric[], metricId: string): number | null {
  return metrics.find((metric) => metric.id === metricId)?.value ?? null;
}
