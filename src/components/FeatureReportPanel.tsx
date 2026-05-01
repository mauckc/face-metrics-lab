import type { ReactElement } from "react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "../scoring/featureDefinitions";
import { formatScore } from "../scoring/normalize";
import type { CompositeFeatureReport, FeatureCategory, FeatureScore } from "../scoring/types";

export function FeatureReportPanel({ report }: { report: CompositeFeatureReport }): ReactElement {
  const hasFeatures = report.features.length > 0;

  return (
    <aside className="feature-report-panel" aria-label="Experimental feature report">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Experimental</p>
          <h2>Feature report</h2>
        </div>
        <span className="status-pill status-tracking">{Math.round(report.confidence * 100)}% confidence</span>
      </div>

      <p className="report-disclaimer">
        This report uses simple landmark geometry heuristics. Scores are experimental, camera-dependent, and not an
        objective measure of attractiveness or personal value.
      </p>

      {!hasFeatures ? (
        <p className="empty-state">Feature report appears when one face is detected.</p>
      ) : (
        <>
          <section className="score-summary" aria-label="Feature score summary">
            <div>
              <span>Overall Experimental Feature Score</span>
              <strong>{formatScore(report.overallScore)}</strong>
            </div>
            <FeatureCallout label="Best feature" feature={report.bestFeature} />
            <FeatureCallout label="Weakest feature" feature={report.weakestFeature} />
          </section>

          <section className="quality-warnings" aria-label="Feature report quality warnings">
            <h3>Quality warnings</h3>
            <ul>
              {report.qualityWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </section>

          <div className="feature-groups">
            {CATEGORY_ORDER.map((category) => (
              <FeatureGroup key={category} category={category} features={report.features} />
            ))}
          </div>
        </>
      )}
    </aside>
  );
}

function FeatureCallout({ label, feature }: { label: string; feature: FeatureScore | null }): ReactElement {
  return (
    <div>
      <span>{label}</span>
      <strong>{feature ? `${feature.label} ${formatScore(feature.score)}` : "Not enough reliable data"}</strong>
    </div>
  );
}

function FeatureGroup({ category, features }: { category: FeatureCategory; features: FeatureScore[] }): ReactElement | null {
  const grouped = features.filter((feature) => feature.category === category);
  if (grouped.length === 0) {
    return null;
  }

  return (
    <section className="feature-group" aria-label={`${CATEGORY_LABELS[category]} features`}>
      <h3>{CATEGORY_LABELS[category]}</h3>
      <dl>
        {grouped.map((feature) => (
          <div className="feature-row" key={feature.id}>
            <dt>
              <span>{feature.label}</span>
              <small>{feature.explanation}</small>
              <small className="feature-caveat">{feature.caveat}</small>
            </dt>
            <dd>
              <strong>{formatScore(feature.score)}</strong>
              <span>{feature.displayValue}</span>
              <span className="meter" aria-label={`${feature.label} confidence ${Math.round(feature.confidence * 100)}%`}>
                <span style={{ width: `${Math.round(feature.confidence * 100)}%` }} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
