# Metrics

All metrics are simple geometric estimates calculated from MediaPipe normalized face landmarks. They are intended for local experimentation, not identity recognition, attractiveness scoring, diagnosis, or psychological assessment.

## Reliability layer

Numeric metric values are passed through exponential smoothing before display. Smoothing reduces frame-to-frame jitter, but it also adds a small lag when the face moves or expression changes quickly.

The **Calibrate neutral face** control records roughly 2 seconds of in-memory measurements while the user holds a neutral expression. After calibration, metrics that are direct ratios or frame-size measurements show the current raw smoothed value plus percent change from the neutral baseline. Calibration is not saved to disk or browser storage.

Metric categories:

- Raw geometry: direct distances, ratios, angles, or frame-position measurements.
- Interpreted states: UI states derived from raw geometry, such as blink estimate.
- Experimental: rough geometric probes with wider caveats.

Raw metrics are direct geometric readings from the current camera frame. Feature scores are a separate heuristic layer that maps selected metrics and landmark measurements onto `0` to `100` ranges. See [scoring.md](scoring.md) for the experimental feature report formulas, weights, confidence behavior, and caveats.

## Mouth open ratio

- Formula: vertical inner-lip distance divided by mouth width.
- Landmarks: upper inner lip `13`, lower inner lip `14`, left mouth corner `61`, right mouth corner `291`.
- Caveats: sensitive to head pose and camera angle.
- Stability: reasonably stable when the face is frontal.
- Category: raw geometry.
- Calibration display: percent change from neutral baseline.

## Smile width ratio

- Formula: mouth width divided by estimated face width.
- Landmarks: mouth corners `61` and `291`; face width estimated from all visible landmarks.
- Caveats: not a smile detector by itself. A wide mouth shape can happen for many expressions.
- Stability: moderate.
- Category: raw geometry.
- Calibration display: percent change from neutral baseline.

## Left eye openness

- Formula: left eye vertical distance divided by left eye width.
- Landmarks: `33`, `133`, `159`, `145`.
- Caveats: affected by glasses, eyelids, squinting, and landmark jitter.
- Stability: moderate.
- Category: raw geometry.
- Calibration display: percent change from neutral baseline.

## Right eye openness

- Formula: right eye vertical distance divided by right eye width.
- Landmarks: `263`, `362`, `386`, `374`.
- Caveats: affected by glasses, eyelids, squinting, and landmark jitter.
- Stability: moderate.
- Category: raw geometry.
- Calibration display: percent change from neutral baseline.

## Blink estimate

- Formula: likely blink when both eye openness values are below the configured threshold.
- Landmarks: both eye openness landmark sets.
- Caveats: threshold varies by person, camera, lighting, and head pose.
- Stability: experimental until calibrated.
- Category: interpreted state.
- Calibration display: no percent change; it remains a threshold-derived state.

## Face aspect ratio

- Formula: estimated face height divided by estimated face width.
- Landmarks: face bounds estimated from all detected landmarks; representative points include forehead `10`, chin `152`, cheeks `234` and `454`.
- Caveats: bounds are affected by pose and partial occlusion.
- Stability: moderate for frontal faces.
- Category: raw geometry.
- Calibration display: percent change from neutral baseline.

## Face size score

- Formula: largest estimated face-bound dimension divided by the expected adequate framing size, clamped to 0 to 1.
- Landmarks: face bounds estimated from all detected landmarks; representative points include forehead `10`, chin `152`, cheeks `234` and `454`.
- Caveats: depends on camera distance, crop, and detector bounds.
- Stability: moderate for frontal faces.
- Category: raw geometry.
- Calibration display: percent change from neutral baseline.

## Basic horizontal symmetry score

- Formula: compare left/right landmark distances from an estimated vertical midline and normalize into a 0 to 1 score.
- Landmarks: pairs `33/263`, `61/291`, `234/454`, `93/323`, `132/361`.
- Caveats: this is a rough geometric balance score, not a biological or aesthetic judgment.
- Stability: experimental.
- Category: experimental.
- Calibration display: no percent change.

## Head roll estimate

- Formula: angle of the line between estimated left and right eye centers.
- Landmarks: `33`, `133`, `362`, `263`.
- Caveats: estimates roll only, not full 3D head pose.
- Stability: stable enough for basic UI feedback.
- Category: raw geometry.
- Calibration display: no percent change; absolute degrees are more useful than relative change.

## Face centered score

- Formula: compare estimated face center against the video center, then normalize into a 0 to 1 score.
- Landmarks: face center estimated from all detected landmarks.
- Caveats: does not account for intended off-center framing.
- Stability: moderate.
- Category: raw geometry.
- Calibration display: no percent change; the score is used for quality checks.

## Tracking quality state

- Formula: report `no face`, `tracking`, or `multiple/uncertain` from the number of returned faces.
- Landmarks: none directly.
- Caveats: the MVP config uses `numFaces: 1`, so multiple-face reporting is limited by the detector configuration.
- Stability: stable for basic state display.

## Quality checks

The quality section summarizes whether the current frame is suitable for reading metrics:

- Face detected: exactly one face is being tracked.
- Face centered: face centered score is at least `72%`.
- Face size adequate: face size score is at least `45%`.
- Head roll acceptable: head roll estimate is within `12 deg`.
- Metrics calibrated: a neutral baseline has been recorded in memory.
