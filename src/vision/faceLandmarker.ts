import { FaceLandmarker, FilesetResolver, type FaceLandmarkerResult } from "@mediapipe/tasks-vision";

export const FACE_LANDMARKER_MODEL_PATH = `${import.meta.env.BASE_URL}models/face_landmarker.task`;

const WASM_ASSET_PATH = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm";

let faceLandmarkerPromise: Promise<FaceLandmarker> | null = null;

export async function createFaceLandmarker(): Promise<FaceLandmarker> {
  if (!faceLandmarkerPromise) {
    faceLandmarkerPromise = loadFaceLandmarker();
  }

  return faceLandmarkerPromise;
}

async function loadFaceLandmarker(): Promise<FaceLandmarker> {
  const modelExists = await checkModelAvailable(FACE_LANDMARKER_MODEL_PATH);
  if (!modelExists) {
    throw new Error(
      `Missing MediaPipe model at ${FACE_LANDMARKER_MODEL_PATH}. Download the Face Landmarker task model and place it in public/models/face_landmarker.task.`,
    );
  }

  try {
    const vision = await FilesetResolver.forVisionTasks(WASM_ASSET_PATH);

    return await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: FACE_LANDMARKER_MODEL_PATH,
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numFaces: 1,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not initialize MediaPipe Face Landmarker. ${message}`);
  }
}

async function checkModelAvailable(modelPath: string): Promise<boolean> {
  try {
    const response = await fetch(modelPath, { method: "HEAD" });
    return response.ok;
  } catch {
    return false;
  }
}

export function detectFaceForVideo(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  timestampMs: number,
): FaceLandmarkerResult {
  return landmarker.detectForVideo(video, timestampMs);
}
