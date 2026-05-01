# Agent Guidance

This is a browser-only local MediaPipe Face Landmarker project.

- Do not add a backend unless explicitly asked.
- Do not add face recognition, identity matching, demographic inference, attractiveness rating, ranking, or sensitive trait inference.
- Keep camera frames, video, landmarks, blendshapes, matrices, and metrics local to the browser by default.
- Prefer small, understandable TypeScript modules.
- Add or update docs whenever new metrics are added.
- Run `npm run typecheck` and `npm run build` before completing tasks.
- Avoid overengineering.

The MVP model path is `/models/face_landmarker.task`, backed by `public/models/face_landmarker.task`.
