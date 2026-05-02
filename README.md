# Face Metrics Lab

Face Metrics Lab is a browser-first TypeScript playground for exploring simple face landmark geometry with MediaPipe Face Landmarker. It uses a webcam feed, an HTML video element, and a canvas overlay to show landmarks and real-time metrics.

This is not a face identity recognition system. It does not perform identity matching, demographic inference, attractiveness scoring, medical assessment, psychological assessment, ranking, or rating.

## Privacy-first design

- Camera processing runs locally in the browser.
- The MVP has no backend.
- Images, video frames, dense landmarks, and biometric data are not uploaded.
- Metrics are calculated in memory from the current camera frame.
- No accounts, auth, storage, leaderboards, or image upload flows are included.

## Install

```bash
npm install
```

## Add the MediaPipe model

The MediaPipe Face Landmarker task model is served as a public static asset. For local development and GitHub Pages deployment, keep it here:

```text
public/models/face_landmarker.task
```

At runtime, the app resolves the model relative to the Vite base path. In local dev, Vite serves it at:

```text
/models/face_landmarker.task
```

On GitHub Pages, the same file is served at:

```text
/face-metrics-lab/models/face_landmarker.task
```

The app checks for this path and shows a helpful message if the model file is missing.

Because GitHub Pages serves static assets publicly, the committed model file is publicly downloadable from the deployed site.

## Run

```bash
npm run dev
```

Then open the local Vite URL in a browser and click **Start Camera**. Camera permissions must be granted for the live preview and metrics to run.

## Build and check

```bash
npm run typecheck
npm run build
npm run lint
```

## Deploy to GitHub Pages

Pushes to `main` run the GitHub Pages workflow in `.github/workflows/deploy-pages.yml`. The workflow installs dependencies, typechecks, builds `dist`, and deploys the static artifact to:

```text
https://mauckc.github.io/face-metrics-lab/
```

The hosted app remains browser-only. It has no backend, accounts, auth, uploads, server storage, or cloud processing for camera frames, landmarks, metrics, blendshapes, or matrices.

## Metrics in the MVP

- Mouth open ratio
- Smile width ratio
- Left eye openness
- Right eye openness
- Blink estimate
- Face aspect ratio
- Experimental horizontal symmetry score
- Head roll estimate
- Face centered score
- Tracking quality state

See [docs/metrics.md](docs/metrics.md) for formulas, landmark IDs, and caveats.

## Experimental feature report

The app includes an optional local-only **Experimental Feature Score** report. It uses simple landmark geometry heuristics to show feature-level scores and a weighted composite score for entertainment and geometry exploration.

The report is experimental, camera-dependent, and not an objective measure of attractiveness or personal value. It does not upload images, video, landmarks, or metrics, and it does not perform identity recognition, face matching, demographic inference, medical claims, psychological claims, ranking, auth, storage, or leaderboards.

See [docs/scoring.md](docs/scoring.md) for feature formulas, target ranges, landmark choices, weights, confidence behavior, and caveats.

## Development roadmap

- Add calibration controls for blink threshold and face-centered scoring.
- Add optional local-only snapshots of metric values, if explicitly requested.
- Add more robust head pose using transformation matrices.
- Add charting for short-lived in-memory metric history.
- Add more tests around metric functions.

Any future export or save feature must keep the privacy model explicit and documented before implementation.
