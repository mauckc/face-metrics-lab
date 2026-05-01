import type { ReactElement } from "react";
import { formatScore } from "../scoring/normalize";
import type { CompositeFeatureReport, FeatureScore } from "../scoring/types";

const SUMMARY_FEATURE_IDS = [
  "scan-quality-composite",
  "horizontal-symmetry-score",
  "eye-symmetry-score",
  "mouth-symmetry-score",
  "jaw-width-ratio",
  "face-aspect-ratio",
];

export function FeatureSummaryPanel({
  report,
  showDetails,
  onToggleDetails,
}: {
  report: CompositeFeatureReport;
  showDetails: boolean;
  onToggleDetails: () => void;
}): ReactElement {
  const summaryFeatures = SUMMARY_FEATURE_IDS.map((id) => report.features.find((feature) => feature.id === id)).filter(
    (feature): feature is FeatureScore => Boolean(feature),
  );

  return (
    <aside className="feature-summary-panel" aria-label="Feature summary">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Experimental</p>
          <h2>Feature summary</h2>
        </div>
        <span className="status-pill status-tracking">{Math.round(report.confidence * 100)}% confidence</span>
      </div>

      <section className="compact-score-grid" aria-label="Feature score summary">
        <div>
          <span>Overall</span>
          <strong>{formatScore(report.overallScore)}</strong>
        </div>
        <FeatureCallout label="Best" feature={report.bestFeature} />
        <FeatureCallout label="Weakest" feature={report.weakestFeature} />
      </section>

      {summaryFeatures.length === 0 ? (
        <p className="empty-state">Feature summary appears when one face is detected.</p>
      ) : (
        <dl className="compact-feature-list">
          {summaryFeatures.map((feature) => (
            <div className="compact-feature-row" key={feature.id}>
              <dt>
                <span>{feature.label}</span>
                <small>{feature.displayValue}</small>
              </dt>
              <dd>
                <strong>{formatScore(feature.score)}</strong>
                <span className="meter" aria-label={`${feature.label} confidence ${Math.round(feature.confidence * 100)}%`}>
                  <span style={{ width: `${Math.round(feature.confidence * 100)}%` }} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="summary-footer">
        <span>{report.qualityWarnings[0] ?? "Scores are experimental and camera-dependent."}</span>
        <button type="button" className="secondary-button" onClick={onToggleDetails}>
          {showDetails ? "Hide full report" : "Open full report"}
        </button>
      </div>
    </aside>
  );
}

function FeatureCallout({ label, feature }: { label: string; feature: FeatureScore | null }): ReactElement {
  return (
    <div>
      <span>{label}</span>
      <strong>{feature ? `${feature.label} ${formatScore(feature.score)}` : "n/a"}</strong>
    </div>
  );
}
