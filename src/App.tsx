import { useRef, useState } from "react";
import type { ReactElement } from "react";
import { CameraPanel } from "./components/CameraPanel";
import { MetricsPanel } from "./components/MetricsPanel";
import { PrivacyNotice } from "./components/PrivacyNotice";
import {
  addCalibrationSample,
  applyCalibration,
  calculateQualityChecks,
  EMPTY_CALIBRATION,
  getCalibrationProgress,
  startCalibration,
  type CalibrationState,
} from "./metrics/calibration";
import { smoothFaceMetrics, type SmoothingState } from "./metrics/smoothing";
import type { FaceMetric, OverlayOptions, QualityChecks, TrackingState } from "./vision/landmarkTypes";

const DEFAULT_OPTIONS: OverlayOptions = {
  showSparsePoints: true,
  showFaceMesh: true,
  showMetricLabels: true,
  showLandmarkIds: false,
};

export default function App(): ReactElement {
  const [metrics, setMetrics] = useState<FaceMetric[]>([]);
  const [trackingState, setTrackingState] = useState<TrackingState>("no-face");
  const [qualityChecks, setQualityChecks] = useState<QualityChecks>({
    faceDetected: false,
    faceCentered: false,
    faceSizeAdequate: false,
    headRollAcceptable: false,
    metricsCalibrated: false,
  });
  const [calibration, setCalibration] = useState<CalibrationState>(EMPTY_CALIBRATION);
  const [options, setOptions] = useState<OverlayOptions>(DEFAULT_OPTIONS);
  const [blinkThreshold, setBlinkThreshold] = useState(0.16);
  const [error, setError] = useState<string | null>(null);
  const smoothingRef = useRef<SmoothingState>({});
  const calibrationRef = useRef<CalibrationState>(EMPTY_CALIBRATION);
  const trackingStateRef = useRef<TrackingState>("no-face");

  function updateOption(key: keyof OverlayOptions): void {
    setOptions((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }

  function handleTrackingChange(state: TrackingState): void {
    trackingStateRef.current = state;
    setTrackingState(state);
  }

  function handleMetricsChange(rawMetrics: FaceMetric[]): void {
    const { metrics: smoothedMetrics, state } = smoothFaceMetrics(rawMetrics, smoothingRef.current);
    smoothingRef.current = state;

    const now = performance.now();
    const nextCalibration = addCalibrationSample(calibrationRef.current, smoothedMetrics, now);
    if (nextCalibration !== calibrationRef.current) {
      calibrationRef.current = nextCalibration;
      setCalibration(nextCalibration);
    }

    const calibratedMetrics = applyCalibration(smoothedMetrics, nextCalibration.baseline);
    setMetrics(calibratedMetrics);
    setQualityChecks(calculateQualityChecks(calibratedMetrics, trackingStateRef.current, nextCalibration.status === "calibrated"));
  }

  function handleStartCalibration(): void {
    const nextCalibration = startCalibration(performance.now());
    calibrationRef.current = nextCalibration;
    setCalibration(nextCalibration);
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">Face Metrics Lab</p>
          <h1>Local face landmark metrics playground</h1>
          <p>
            Explore simple geometric face metrics from MediaPipe landmarks without identity recognition, rating, or
            server uploads.
          </p>
        </div>
      </header>

      <PrivacyNotice />

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="controls" aria-label="Overlay controls">
        <label>
          <input
            type="checkbox"
            checked={options.showSparsePoints}
            onChange={() => updateOption("showSparsePoints")}
          />
          Sparse points
        </label>
        <label>
          <input type="checkbox" checked={options.showFaceMesh} onChange={() => updateOption("showFaceMesh")} />
          Face mesh
        </label>
        <label>
          <input
            type="checkbox"
            checked={options.showMetricLabels}
            onChange={() => updateOption("showMetricLabels")}
          />
          Metric labels
        </label>
        <label>
          <input
            type="checkbox"
            checked={options.showLandmarkIds}
            onChange={() => updateOption("showLandmarkIds")}
          />
          Show landmark IDs
        </label>
        <label className="threshold-control">
          Blink threshold
          <input
            type="range"
            min="0.08"
            max="0.28"
            step="0.01"
            value={blinkThreshold}
            onChange={(event) => setBlinkThreshold(Number(event.target.value))}
          />
          <span>{blinkThreshold.toFixed(2)}</span>
        </label>
      </section>

      <div className="workspace">
        <CameraPanel
          options={options}
          blinkThreshold={blinkThreshold}
          onMetricsChange={handleMetricsChange}
          onTrackingChange={handleTrackingChange}
          onError={setError}
        />
        <MetricsPanel
          metrics={metrics}
          trackingState={trackingState}
          qualityChecks={qualityChecks}
          calibrationStatus={calibration.status}
          calibrationProgress={getCalibrationProgress(calibration, performance.now())}
          onStartCalibration={handleStartCalibration}
        />
      </div>
    </main>
  );
}
