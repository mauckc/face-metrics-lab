# Privacy

Face Metrics Lab is designed as a local browser-only MVP.

## What stays local

- Camera frames stay in the browser.
- MediaPipe Face Landmarker runs in the browser.
- Dense face landmarks, blendshapes, transformation matrices, and derived metrics are not uploaded.
- The MVP has no backend, accounts, auth, server database, or cloud storage.

## What exists in memory

While the app is running, the browser may hold:

- The active camera stream.
- The current video frame used by the video element and canvas.
- MediaPipe face landmarks for the current frame.
- Face blendshape and transformation matrix outputs, if returned by MediaPipe.
- Derived metric values shown in the UI.
- Smoothed metric values used to reduce visual jitter.
- Neutral calibration samples and baseline values recorded by the **Calibrate neutral face** control.

These values are intended to be short-lived runtime data.

Calibration data is held in React state only. It is not written to local storage, IndexedDB, cookies, files, a backend, or any cloud service.

## No uploads

The app does not upload images, video, landmarks, or biometric data. The MediaPipe WebAssembly runtime may be loaded from the configured package asset URL, but camera data is not sent there by this application.

## Future risks

If future versions add saving, exporting, screenshots, logs, analytics, or server features, those changes must be reviewed carefully. Any feature that stores or transmits camera-derived data should be opt-in, documented, and designed around data minimization.
