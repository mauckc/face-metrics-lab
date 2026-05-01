import type { ReactElement } from "react";
import type { CalibrationState } from "../metrics/calibration";
import type { FaceMetric, QualityChecks, TrackingState } from "../vision/landmarkTypes";

const TRACKING_LABELS: Record<TrackingState, string> = {
  "no-face": "No face",
  tracking: "Tracking",
  "multiple-uncertain": "Multiple/uncertain",
};

export function MetricsPanel({
  metrics,
  trackingState,
  qualityChecks,
  calibrationStatus,
  calibrationProgress,
  onStartCalibration,
}: {
  metrics: FaceMetric[];
  trackingState: TrackingState;
  qualityChecks: QualityChecks;
  calibrationStatus: CalibrationState["status"];
  calibrationProgress: number;
  onStartCalibration: () => void;
}): ReactElement {
  return (
    <aside className="metrics-panel" aria-label="Face metrics">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Live metrics</p>
          <h2>Measurements</h2>
        </div>
        <span className={`status-pill status-${trackingState}`}>{TRACKING_LABELS[trackingState]}</span>
      </div>

      <div className="calibration-card">
        <div>
          <strong>Neutral baseline</strong>
          <span>
            {calibrationStatus === "collecting"
              ? `Recording ${Math.round(calibrationProgress * 100)}%`
              : calibrationStatus === "calibrated"
                ? "Calibrated"
                : "Not calibrated"}
          </span>
        </div>
        <button type="button" className="secondary-button" onClick={onStartCalibration}>
          Calibrate neutral face
        </button>
        {calibrationStatus === "collecting" ? (
          <span className="meter calibration-meter" aria-hidden="true">
            <span style={{ width: `${Math.round(calibrationProgress * 100)}%` }} />
          </span>
        ) : null}
      </div>

      <section className="quality-section" aria-label="Quality checks">
        <h3>Quality checks</h3>
        <ul>
          <QualityItem label="Face detected" passed={qualityChecks.faceDetected} />
          <QualityItem label="Face centered" passed={qualityChecks.faceCentered} />
          <QualityItem label="Face size adequate" passed={qualityChecks.faceSizeAdequate} />
          <QualityItem label="Head roll acceptable" passed={qualityChecks.headRollAcceptable} />
          <QualityItem label="Metrics calibrated" passed={qualityChecks.metricsCalibrated} />
        </ul>
      </section>

      {metrics.length === 0 ? (
        <p className="empty-state">Metrics appear when one face is detected.</p>
      ) : (
        <dl className="metric-list">
          {metrics.map((metric) => (
            <div className="metric-row" key={metric.id}>
              <dt>
                <span>{metric.label}</span>
                <small>{metric.description}</small>
              </dt>
              <dd>
                <strong>{metric.displayValue}</strong>
                {metric.baselineDisplayValue ? <small>{metric.baselineDisplayValue}</small> : null}
                {metric.normalized !== undefined && metric.normalized !== null ? (
                  <span className="meter" aria-hidden="true">
                    <span style={{ width: `${Math.round(metric.normalized * 100)}%` }} />
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}

function QualityItem({ label, passed }: { label: string; passed: boolean }): ReactElement {
  return (
    <li className={passed ? "quality-pass" : "quality-warn"}>
      <span aria-hidden="true" />
      {label}
    </li>
  );
}
