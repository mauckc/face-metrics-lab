# Experimental Feature Report

The experimental feature report is a local-only heuristic layer built on top of MediaPipe face landmarks and the existing raw metrics. It turns simple 2D geometric measurements into feature-level scores from `0` to `100`, then computes a weighted composite labeled **Experimental Feature Score** in the UI.

This is for entertainment and geometry exploration only. It is camera-dependent, landmark-dependent, and not an objective measure of attractiveness, worth, status, health, personality, or social value. It does not perform identity recognition, face matching, demographic inference, race or ethnicity inference, age prediction, gender prediction, medical assessment, psychological assessment, ranking, or leaderboard scoring.

## How scoring works

- `higher_is_better`: maps a low/high raw range to `0` through `100`.
- `lower_is_better`: maps a small raw value to a higher score.
- `target_range`: returns `100` inside an ideal range, then falls linearly toward `0` at hard minimum and maximum bounds.
- `experimental`: marks rough proxy formulas that may be useful to inspect but should be treated cautiously.

Feature scores with missing data or low confidence are excluded from the weighted composite. Quality features mainly adjust report confidence and warnings; they do not dominate the composite feature score.

Before roll-sensitive feature measurements are calculated, the scoring layer builds a temporary face-local landmark set by rotating the current landmarks around the detected face center until the eye line is level. This aligned copy is used for vertical-distance and left/right symmetry features. The original landmarks remain local to the browser and are not uploaded or stored.

## Feature list

### Eyes

Canthal tilt, left/right/average:

- Formula: side-invariant angle between inner and outer eye corners, with positive values meaning the outer corner is higher after image-coordinate correction. The left and right items use opposite head-roll correction signs; the average is computed from the corrected left/right values.
- Landmarks: left eye `33`, `133`; right eye `362`, `263`.
- Direction: experimental target range.
- Caveat: head roll, yaw, lens distortion, and camera angle can strongly affect the reading.

Eye spacing ratio:

- Formula: distance between inner eye corners divided by average eye width.
- Landmarks: `133`, `362`, plus eye width landmarks `33`, `133`, `263`, `362`.
- Direction: target range.
- Caveat: camera lens and face yaw affect this ratio.

Eye openness balance:

- Formula: compares left and right eye openness ratios.
- Landmarks: left eye `33`, `133`, `159`, `145`; right eye `263`, `362`, `386`, `374`.
- Direction: higher is better.
- Caveat: blinking, squinting, glasses, and expression affect this more than stable geometry.

### Brows

Brow-eye distance:

- Formula: average vertical distance from brow midpoint landmarks to upper-eye landmarks, normalized by detected face height.
- Landmarks: brow points `65`, `295`; eye points `159`, `386`.
- Direction: experimental target range.
- Caveat: brow landmarks are approximate and can be affected by hair, glasses, and expression.

### Face Shape

Face aspect ratio:

- Formula: forehead-to-chin landmark distance divided by cheek-to-cheek landmark distance, falling back to detected bounds if needed.
- Landmarks: face bounds from detected landmarks, with reference points `10`, `152`, `234`, `454`.
- Direction: target range.
- Caveat: hairline is not measured, so this is based on detected facial landmarks only.

Facial width-to-height proxy:

- Formula: cheekbone width divided by an upper/mid-face height proxy.
- Landmarks: `234`, `454`, `9`, `13`.
- Direction: experimental target range.
- Caveat: this is a rough 2D proxy and is sensitive to yaw, lens distortion, and landmark placement.

Facial thirds balance:

- Formula: compares brow-to-nose, nose-to-mouth, and mouth-to-chin vertical segments in the roll-aligned face-local coordinate space.
- Landmarks: `9`, `1`, `13`, `152`.
- Direction: experimental higher is better.
- Caveat: MediaPipe does not provide a reliable hairline, so the upper third is approximate and lower confidence.

### Jawline

Jaw width ratio:

- Formula: estimated jaw width divided by estimated cheekbone width.
- Landmarks: `172`, `397`, `234`, `454`.
- Direction: target range.
- Caveat: jaw landmarks are approximate and can shift with beard, hair, pose, and occlusion.

Chin height ratio:

- Formula: outer-lip midpoint to chin distance divided by lower-face height.
- Landmarks: `0`, `17`, `1`, `152`.
- Direction: target range.
- Caveat: facial hair, mouth expression, and chin landmark jitter can affect the estimate.

Jaw symmetry:

- Formula: compares left and right jaw distances from the estimated face midline in the roll-aligned face-local coordinate space.
- Landmarks: `172`, `397`.
- Direction: higher is better.
- Caveat: yaw and uneven lighting at the face edge can distort the score.

### Symmetry

Horizontal symmetry score:

- Formula: compares left/right landmark distances from the estimated vertical midline in the roll-aligned face-local coordinate space.
- Landmarks: pairs `33/263`, `61/291`, `234/454`, `93/323`, `132/361`.
- Direction: higher is better.
- Caveat: this is a rough geometric balance score, not a biological or aesthetic judgment.

Eye symmetry score:

- Formula: compares eye width, eye openness, and vertical eye position in the roll-aligned face-local coordinate space.
- Landmarks: eye groups `33`, `133`, `159`, `145`, `263`, `362`, `386`, `374`.
- Direction: higher is better.
- Caveat: blinking, squinting, glasses, and yaw affect this strongly.

Mouth symmetry score:

- Formula: compares mouth corner height and distance from the estimated face midline in the roll-aligned face-local coordinate space.
- Landmarks: `61`, `291`.
- Direction: higher is better.
- Caveat: speech and expression can change this frame to frame.

### Nose

Nose width ratio:

- Formula: estimated nose wing width divided by detected face width.
- Landmarks: `129`, `358`, with face bounds.
- Direction: experimental target range.
- Caveat: this is a simple 2D ratio and changes with yaw, lens distortion, and lighting.

Nose symmetry score:

- Formula: compares left and right nose wing points around the estimated face midline in the roll-aligned face-local coordinate space.
- Landmarks: `129`, `358`.
- Direction: higher is better.
- Caveat: small head turns can look like nose asymmetry in 2D.

### Lips

Mouth width ratio:

- Formula: mouth corner distance divided by detected face width.
- Landmarks: `61`, `291`, with face bounds.
- Direction: target range.
- Caveat: expression changes this ratio, so a neutral face gives more stable readings.

Lip fullness proxy:

- Formula: vertical outer-lip thickness divided by mouth width.
- Landmarks: `0`, `17`, `61`, `291`.
- Direction: target range.
- Caveat: expression and mouth opening affect this proxy strongly.

### Quality

Face centered quality:

- Formula: existing face centered score.
- Direction: higher is better.
- Role: affects confidence and warnings more than composite score.

Head roll quality:

- Formula: absolute head roll in degrees.
- Direction: lower is better.
- Role: affects confidence and warnings more than composite score.

Scan quality composite:

- Formula: weighted blend of face centered score, head roll quality, face size score, and tracking state.
- Direction: higher is better.
- Role: modifies report confidence and quality warnings, but has zero composite feature-score weight.

## Implementation notes

Named landmark constants live in `src/vision/landmarkTypes.ts`. Feature scoring weights live in `src/scoring/featureDefinitions.ts`, measurement extraction in `src/scoring/featureMeasurements.ts`, normalization helpers in `src/scoring/normalize.ts`, and report assembly in `src/scoring/report.ts`.

Every new feature score should include:

- An explanation.
- A caveat.
- A confidence value.
- Landmarks used.
- A docs update in this file.
