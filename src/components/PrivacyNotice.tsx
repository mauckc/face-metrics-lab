import type { ReactElement } from "react";

export function PrivacyNotice(): ReactElement {
  return (
    <section className="privacy-notice" aria-labelledby="privacy-heading">
      <div>
        <p className="eyebrow">Browser-only processing</p>
        <h2 id="privacy-heading">Your camera stream stays on this device.</h2>
        <p>
          Face Metrics Lab runs MediaPipe Face Landmarker locally in your browser. The MVP has no backend and does
          not upload images, video, landmarks, or biometric data.
        </p>
      </div>
    </section>
  );
}
